import os
import re
import uuid
import httpx
import asyncio
import time
import traceback
from typing import List, Optional, Any, Dict
from datetime import datetime
from pydantic import BaseModel

from app.core.config import settings
from app.db import get_db_session, CuocHoiThoai, TinNhan

# ==============================================================================
# 1. DATA SCHEMAS
# ==============================================================================

class HistoryMessage(BaseModel):
    role: Optional[str] = "user"
    content: Optional[str] = ""

class ChatRequest(BaseModel):
    sessionId: Optional[str] = None
    userId: Optional[int] = None
    message: str
    history: Optional[List[Any]] = None

class ProductCard(BaseModel):
    id: int
    name: str
    slug: str
    price: int
    imageUrl: Optional[str] = None
    specs: Optional[str] = None

class ChatResponse(BaseModel):
    success: bool
    sessionId: str
    conversationId: Optional[int] = None
    reply: str
    products: List[ProductCard] = []

# ==============================================================================
# 2. GUARDRAILS & KNOWLEDGE BASE HELPERS
# ==============================================================================

KNOWLEDGE_DIR = os.path.join(os.path.dirname(__file__), "knowledge")

POLICY_FILE_MAP = {
    "doi_tra": os.path.join(KNOWLEDGE_DIR, "doi_tra.md"),
    "bao_hanh": os.path.join(KNOWLEDGE_DIR, "bao_hanh.md"),
    "sua_chua": os.path.join(KNOWLEDGE_DIR, "sua_chua.md"),
}

def read_policy_doc(topic: str = "all") -> str:
    """Đọc nội dung tài liệu chính sách từ thư mục knowledge/ theo chủ đề."""
    if not os.path.exists(KNOWLEDGE_DIR):
        return "Không tìm thấy tài liệu chính sách."

    t = (topic or "all").strip().lower()
    if t in POLICY_FILE_MAP:
        targets = [POLICY_FILE_MAP[t]]
    elif any(k in t for k in ["doi", "đổi", "tra", "trả", "hoan", "hoàn"]):
        targets = [POLICY_FILE_MAP["doi_tra"]]
    elif any(k in t for k in ["sua", "sửa", "ve sinh", "vệ sinh", "bao duong", "bảo dưỡng"]):
        targets = [POLICY_FILE_MAP["sua_chua"]]
    elif any(k in t for k in ["bao hanh", "bảo hành", "tem"]):
        targets = [POLICY_FILE_MAP["bao_hanh"]]
    else:
        targets = list(POLICY_FILE_MAP.values())

    contents = []
    for fpath in targets:
        if os.path.exists(fpath):
            try:
                with open(fpath, "r", encoding="utf-8") as f:
                    contents.append(f.read().strip())
            except Exception:
                pass
    return "\n\n---\n\n".join(contents) if contents else "Chưa có tài liệu cho chủ đề này."

def is_order_or_account_request(query: str) -> bool:
    """Nhận diện các yêu cầu thao tác đơn hàng, giao vận hoặc thanh toán để điều hướng hỗ trợ."""
    q = query.lower()
    order_keywords = [
        "tra cứu đơn", "tra cuu don", "đơn hàng của tôi", "tình trạng đơn",
        "giao hàng tới đâu", "hủy đơn", "thanh toán đơn", "mua hàng hộ", "đặt hàng giúp"
    ]
    return any(k in q for k in order_keywords)

def is_irrelevant_question(query: str, has_history: bool = False) -> bool:
    """
    Chặn nhanh các câu hỏi hoàn toàn ngoài phạm vi công nghệ/mua sắm (tiết kiệm quota AI).
    Nếu đang có lịch sử hội thoại, không chặn các câu hỏi nối tiếp ngắn.
    """
    q = query.lower().strip()
    tech_cues = [
        "laptop", "máy tính", "may tinh", "pc", "màn hình", "man hinh", "bàn phím", "ban phim",
        "chuột", "chuot", "cpu", "ram", "gpu", "card", "vga", "ssd", "ổ cứng", "o cung",
        "intel", "amd", "ryzen", "core", "rtx", "gtx", "oled", "144hz", "fps", "pin", "kg",
        "dell", "hp", "lenovo", "asus", "msi", "acer", "macbook", "apple", "thinkpad", "loq",
        "nitro", "tuf", "rog", "victus", "vivobook", "zenbook", "gaming", "văn phòng", "sinh viên",
        "đồ họa", "mỏng nhẹ", "giá", "triệu", "trieu", "củ", "mua", "tư vấn", "gợi ý",
        "bảo hành", "bao hanh", "đổi trả", "doi tra", "đổi tar", "sửa chữa", "vệ sinh",
        "laptop88", "cửa hàng", "chính sách", "đèn", "nặng", "cổng", "sạc", "máy", "con",
        "màu", "mau", "tồn kho", "ton kho", "còn hàng", "con hang", "hết hàng"
    ]
    has_tech_intent = any(k in q for k in tech_cues)

    irrelevant_keywords = [
        "thời tiết", "thoi tiet", "nấu ăn", "nau an", "món ăn", "mon an", "bóng đá", "bong da",
        "chính trị", "chinh tri", "bài thơ", "bai tho", "tập làm văn", "tình yêu", "tinh yeu",
        "chiêm tinh", "tử vi", "xổ số", "xo so", "bói", "quần áo", "giày dép", "du lịch"
    ]
    if any(k in q for k in irrelevant_keywords) and not has_tech_intent:
        return True

    if not has_history and len(q.split()) > 4 and not has_tech_intent:
        return True

    return False

# ==============================================================================
# 3. BACKEND PRODUCTS API CALLS
# ==============================================================================

class BackendUnavailableError(Exception):
    """Ném ra khi Backend Spring Boot / CSDL MySQL mất kết nối hoặc trả lỗi 5xx."""

def _backend_base_url() -> str:
    """Ưu tiên 127.0.0.1 thay cho localhost trên Windows để tránh trễ ~2s do thử IPv6 ::1 trước."""
    url = (settings.BACKEND_BASE_URL or "http://127.0.0.1:8080").rstrip("/")
    return url.replace("://localhost:", "://127.0.0.1:").replace("://localhost/", "://127.0.0.1/")

async def query_backend_products(
    q: Optional[str] = None,
    brand: Optional[str] = None,
    category: Optional[int] = None,
    parent_category: Optional[int] = None,
    min_price: Optional[int] = None,
    max_price: Optional[int] = None,
    sort: Optional[str] = None,
    size: int = 12
) -> List[dict]:
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            params: Dict[str, Any] = {"size": size}
            if q:
                params["q"] = q
            if brand:
                params["brand"] = brand
            if category:
                params["category"] = category
            if parent_category:
                params["parentCategory"] = parent_category
            if min_price is not None:
                params["minPrice"] = min_price
            if max_price is not None:
                params["maxPrice"] = max_price
            if sort:
                params["sort"] = sort

            resp = await client.get(f"{_backend_base_url()}/api/products", params=params)
            if resp.status_code == 200:
                data = resp.json()
                return data.get("data", {}).get("items", [])
            if resp.status_code >= 500:
                raise BackendUnavailableError(f"Backend HTTP {resp.status_code}")
    except BackendUnavailableError:
        raise
    except httpx.RequestError as e:
        print(f"[ChatService] Backend/DB connection error: {e}")
        raise BackendUnavailableError(str(e))
    except Exception as e:
        print(f"[ChatService] Error querying backend products: {e}")
    return []

def serialize_product_for_llm(p: dict, desc_limit: int = 200) -> dict:
    """Chuyển đổi dữ liệu sản phẩm thành dict gọn, đầy đủ specs để gửi cho Gemini."""
    raw_price = p.get("price") or 0
    try:
        price_num = int(raw_price)
    except (ValueError, TypeError):
        price_num = 0

    specs = p.get("specs") if isinstance(p.get("specs"), dict) else {}
    desc = p.get("description") or ""
    if isinstance(desc, str) and len(desc) > desc_limit:
        desc = desc[:desc_limit] + "..."

    color_variants = p.get("colorVariants")
    colors_info = []
    if isinstance(color_variants, list) and color_variants:
        for cv in color_variants:
            if isinstance(cv, dict) and cv.get("name"):
                colors_info.append({
                    "name": cv.get("name"),
                    "stock": int(cv.get("stock") or 0),
                })
    elif isinstance(p.get("colors"), list):
        for cname in p.get("colors"):
            if cname:
                colors_info.append({"name": str(cname), "stock": None})

    return {
        "id": p.get("id"),
        "name": p.get("name"),
        "brand": p.get("brand"),
        "category": p.get("categoryName"),
        "price_vnd": price_num,
        "stock": p.get("stock"),
        "colors": colors_info,
        "specs": specs,
        "description": desc,
    }

def build_product_cards(items: List[dict], limit: int = 3) -> List[ProductCard]:
    cards: List[ProductCard] = []
    for p in items[:limit]:
        if not isinstance(p, dict):
            continue
        specs_summary = ""
        if isinstance(p.get("specs"), dict):
            cpu = p["specs"].get("CPU") or p["specs"].get("cpu", "")
            ram = p["specs"].get("RAM") or p["specs"].get("ram", "")
            gpu = p["specs"].get("GPU") or p["specs"].get("gpu", "")
            screen = p["specs"].get("Screen") or p["specs"].get("screen") or p["specs"].get("Màn hình", "")
            specs_parts = [part for part in [cpu, ram, gpu, screen] if part]
            specs_summary = " | ".join(specs_parts)

        img_url = None
        if p.get("images") and isinstance(p["images"], list) and len(p["images"]) > 0:
            img_url = p["images"][0]

        raw_price = p.get("price") or 0
        try:
            price_val = int(raw_price)
        except (ValueError, TypeError):
            price_val = 0

        cards.append(
            ProductCard(
                id=int(p.get("id") or 0),
                name=p.get("name") or "Sản phẩm",
                slug=p.get("slug") or "",
                price=price_val,
                specs=specs_summary or "Cấu hình chuẩn chính hãng",
                imageUrl=img_url
            )
        )
    return cards

# ==============================================================================
# 4. GEMINI TOOL DECLARATIONS & EXECUTOR (FUNCTION CALLING)
# ==============================================================================

def search_products(
    q: str = "",
    brand: str = "",
    parent_category: int = 1,
    category_id: int = 0,
    min_price: int = 0,
    max_price: int = 0,
    sort: str = ""
) -> dict:
    """Tìm kiếm danh sách sản phẩm (laptop, linh kiện PC, phụ kiện) trong kho Laptop88.

    Chỉ dùng khi khách muốn tìm, xem, gợi ý, tư vấn, so sánh hoặc hỏi giá sản phẩm.
    KHÔNG gọi hàm này nếu khách chỉ hỏi chi tiết 1 mẫu máy đã nêu ở tin nhắn trước (hãy dùng get_product_detail).

    Args:
        q: Từ khóa ngắn gọn (tên dòng máy như 'Zenbook', 'LOQ', 'MacBook', hoặc thông số như '16GB', 'RTX 4050', 'OLED'). KHÔNG điền chữ chung chung như 'laptop', 'gaming', 'văn phòng' vào q nếu đã chọn category_id.
        brand: Tên hãng viết chuẩn như 'Asus', 'Dell', 'HP', 'Lenovo', 'Acer', 'MSI', 'LG', 'Apple', 'Logitech', 'Razer', 'Keychron', 'Corsair', 'Kingston'. Để trống nếu không lọc theo hãng.
        parent_category: 1 = Máy tính xách tay/Laptop (mặc định), 2 = Linh kiện PC rời (RAM rời, SSD rời, CPU rời), 6 = Phụ kiện máy tính (Chuột, Bàn phím cơ).
        category_id: ID danh mục con. Laptop: 101=Laptop Mới, 102=Laptop Gaming, 103=Laptop Văn phòng, 104=Laptop Đồ họa, 105=Laptop Mỏng nhẹ, 603=Macbook. Linh kiện rời: 201=CPU, 202=RAM rời, 203=SSD rời. Phụ kiện: 601=Chuột, 602=Bàn phím cơ. Để 0 nếu không giới hạn danh mục con (vd khi lọc laptop RAM 16GB nói chung).
        min_price: Giá tối thiểu bằng VNĐ (ví dụ 20000000 cho 20 triệu). Để 0 nếu không giới hạn.
        max_price: Giá tối đa bằng VNĐ (ví dụ 25000000 cho 25 triệu). Để 0 nếu không giới hạn.
        sort: Sắp xếp kết quả ('price,asc' giá tăng dần, 'price,desc' giá giảm dần, 'id,desc' mới nhất).
    """
    return {}

def get_product_detail(name_query: str = "", product_id: int = 0) -> dict:
    """Lấy thông số kỹ thuật đầy đủ (bàn phím, đèn phím, pin, cân nặng, cổng kết nối, mô tả) của 1-3 sản phẩm cụ thể.

    Dùng hàm này khi khách hỏi sâu về chi tiết của một sản phẩm đã nhắc tới trong hội thoại (ví dụ: 'máy này có đèn bàn phím không', 'pin con Zenbook này mấy tiếng', 'nặng bao nhiêu kg').

    Args:
        name_query: Tên hoặc mã dòng máy cần tra cứu chi tiết (ví dụ 'Asus Zenbook 14 OLED', 'ExpertBook B1', 'LOQ').
        product_id: ID sản phẩm nếu đã biết, nếu chưa biết để 0.
    """
    return {}

def get_policy(topic: str = "all") -> dict:
    """Tra cứu tài liệu chính sách chính thức của Laptop88 (bảo hành, đổi trả/hoàn tiền, sửa chữa/vệ sinh máy).

    Args:
        topic: Chủ đề cần tra cứu: 'doi_tra' (đổi trả 15 ngày, hoàn tiền), 'bao_hanh' (bảo hành 12-24 tháng), 'sua_chua' (vệ sinh máy, tra keo, bảo dưỡng), hoặc 'all' nếu hỏi nhiều chính sách cùng lúc.
    """
    return {}

GENERIC_Q_NOISE = {"laptop", "máy tính", "may tinh", "gaming", "văn phòng", "van phong", "mỏng nhẹ", "mong nhe", "đồ họa", "do hoa", "sinh viên", "sinh vien"}

async def _run_search_products_tool(args: dict, collected_cards_items: List[dict]) -> dict:
    raw_q = str(args.get("q") or "").strip()
    brand = str(args.get("brand") or "").strip() or None
    parent_cat = int(float(args.get("parent_category") or 1))
    cat_id = int(float(args.get("category_id") or 0)) or None
    min_p = int(float(args.get("min_price") or 0)) or None
    max_p = int(float(args.get("max_price") or 0)) or None
    sort = str(args.get("sort") or "").strip() or None

    # Loại bỏ từ khóa chung chung khỏi q nếu đã có category_id hoặc đó là chữ "laptop"
    q_clean = raw_q if raw_q.lower() not in GENERIC_Q_NOISE else None
    if cat_id and cat_id in (603,):
        parent_cat = 1

    items = await query_backend_products(
        q=q_clean, brand=brand, category=cat_id, parent_category=parent_cat,
        min_price=min_p, max_price=max_p, sort=sort, size=8
    )

    # Tự nới lỏng thông minh nếu kết hợp nhiều bộ lọc ra rỗng
    if not items and q_clean and cat_id:
        items = await query_backend_products(
            brand=brand, category=cat_id, parent_category=parent_cat,
            min_price=min_p, max_price=max_p, sort=sort, size=8
        )
    if not items and brand and cat_id:
        items = await query_backend_products(
            q=q_clean, category=cat_id, parent_category=parent_cat,
            min_price=min_p, max_price=max_p, sort=sort, size=8
        )
    if not items and (brand or cat_id) and (min_p or max_p):
        items = await query_backend_products(
            q=q_clean, brand=brand, parent_category=parent_cat,
            min_price=min_p, max_price=max_p, sort=sort, size=8
        )

    existing_ids = {p.get("id") for p in collected_cards_items}
    for p in items:
        if isinstance(p, dict) and p.get("id") not in existing_ids:
            collected_cards_items.append(p)
            existing_ids.add(p.get("id"))

    return {
        "total_found": len(items),
        "products": [serialize_product_for_llm(p) for p in items[:4]]
    }

async def _run_get_product_detail_tool(args: dict) -> dict:
    pid = int(float(args.get("product_id") or 0))
    name_query = str(args.get("name_query") or "").strip()
    items = []
    if pid > 0:
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                r = await client.get(f"{_backend_base_url()}/api/products/{pid}")
                if r.status_code == 200:
                    data = r.json().get("data")
                    if isinstance(data, dict):
                        items = [data]
                elif r.status_code >= 500:
                    raise BackendUnavailableError(f"Backend HTTP {r.status_code}")
        except BackendUnavailableError:
            raise
        except httpx.RequestError as e:
            raise BackendUnavailableError(str(e))
        except Exception:
            pass
    if not items and name_query:
        items = await query_backend_products(q=name_query, parent_category=1, size=3)
        if not items:
            items = await query_backend_products(q=name_query, size=3)

    return {
        "total_found": len(items),
        "products": [serialize_product_for_llm(p, desc_limit=800) for p in items[:3]]
    }

async def execute_tool_call(name: str, args: dict, collected_cards_items: List[dict]) -> dict:
    if name == "search_products":
        return await _run_search_products_tool(args, collected_cards_items)
    if name == "get_product_detail":
        return await _run_get_product_detail_tool(args)
    if name == "get_policy":
        topic = str(args.get("topic") or "all")
        return {"policy_document": read_policy_doc(topic)}
    return {"error": f"Unknown tool: {name}"}

# ==============================================================================
# 5. AI SERVICE CALL WITH FUNCTION CALLING (GOOGLE GEMINI)
# ==============================================================================

SYSTEM_INSTRUCTIONS = (
    "Bạn là chuyên viên tư vấn bán hàng AI của hệ thống Laptop88 (bán lẻ laptop, linh kiện PC và phụ kiện công nghệ tại Việt Nam).\n"
    "Quy tắc bắt buộc:\n"
    "1. Xưng hô 'em' và 'quý khách', thái độ thân thiện, chuyên nghiệp, am hiểu kỹ thuật phần cứng.\n"
    "2. CHỈ tư vấn sản phẩm, giá bán, thông số và chính sách từ kết quả do các công cụ (tools) trả về. TUYỆT ĐỐI KHÔNG tự nêu tên máy, cấu hình hay giá bán từ trí nhớ nếu chưa gọi tool trong lượt này.\n"
    "3. Cách dùng tools (nguyên tắc Gợi ý trước, hỏi lọc sau):\n"
    "   - Hễ khách đã nêu ít nhất 1 tiêu chí sản phẩm (hãng như Dell/Asus/HP/Lenovo/Acer/MSI/Apple, tầm giá, nhu cầu gaming/văn phòng/đồ họa/mỏng nhẹ, hoặc cấu hình RAM/SSD/CPU/GPU): BẮT BUỘC gọi `search_products` ngay ở lượt đầu để lấy sản phẩm thật trong kho rồi mới giới thiệu, sau đó cuối câu có thể hỏi thêm 1 câu ngắn để lọc sát hơn.\n"
    "   - CHỈ hỏi ngược lại không gọi tool khi khách mới chào hỏi chung chung ('chào shop', 'tư vấn giúp mình') hoặc hỏi mơ hồ sau khi vừa xem nhiều máy.\n"
    "   - Phân biệt rõ: hỏi 'laptop có ram 16gb' / 'máy tính ram 16gb' là tìm Laptop (`parent_category=1, q='16GB', category_id=0`), KHÔNG phải linh kiện thanh RAM rời (`parent_category=2, category_id=202`).\n"
    "   - Khi khách hỏi tiếp chi tiết của máy đã nhắc trong lịch sử (màu sắc, tồn kho từng màu, đèn bàn phím, trọng lượng, pin, cổng kết nối...): gọi `get_product_detail` và dùng đúng trường `colors` (tên màu và tồn kho từng màu) cùng `stock` (tổng tồn kho).\n"
    "   - Khi khách hỏi bảo hành, đổi trả, hoàn tiền, sửa chữa, vệ sinh máy: gọi `get_policy`. Nếu hỏi gộp cả tìm máy lẫn chính sách: gọi đồng thời cả `search_products` và `get_policy`.\n"
    "4. Nguyên tắc phễu lọc cộng dồn (rất quan trọng):\n"
    "   - Khi lượt trước khách đã chọn một hãng (ví dụ Dell) và lượt sau khách chỉ bổ sung thêm điều kiện lọc (như 'giá tầm 20 - 25 triệu', 'ram 16gb', 'màn hình lớn hơn') mà KHÔNG nói đổi hãng: BẮT BUỘC giữ nguyên `brand` của lượt trước khi gọi `search_products` (ví dụ `brand='Dell', min_price=20000000, max_price=25000000`).\n"
    "   - Nếu đúng hãng + tầm giá đó chỉ có 1-2 mẫu trong kho: chỉ giới thiệu đúng các mẫu đó và cuối câu hỏi thêm xem quý khách có muốn tham khảo thêm hãng khác cùng tầm giá không — KHÔNG tự ý bỏ hãng khách đã chọn để đưa hãng khác khi khách chưa đồng ý.\n"
    "   - Chỉ bỏ/đổi hãng cũ khi khách nói rõ đổi hãng hoặc chuyển hẳn sang dòng khác (vd 'xem Asus đi', 'thôi chuyển sang laptop gaming', 'hãng khác thì sao').\n"
    "5. Nếu tư vấn Laptop Gaming: phân tích GPU RTX/GTX, 144Hz, tản nhiệt, FPS. Nếu Văn phòng/Sinh viên: phân tích độ mỏng nhẹ, pin, CPU tiết kiệm điện, độ bền.\n"
    "6. CHỐNG BỊA THÔNG TIN: Nếu một thông số (trọng lượng, đèn bàn phím, pin, cổng kết nối...) KHÔNG có trong `specs` hoặc `description` do tool trả về, phải nói rõ 'hệ thống hiện chưa có thông tin này' và gợi ý gọi hotline 024.7106.9999. TUYỆT ĐỐI không ước lượng kiểu 'khoảng 1.7kg', 'thường có đèn phím'.\n"
    "7. Mỗi câu trả lời chỉ giới thiệu TỐI ĐA 3 sản phẩm, ghi đúng TÊN ĐẦY ĐỦ như trong dữ liệu tool (để hệ thống hiển thị thẻ sản phẩm và đường dẫn khớp 100%). Không dùng emoji. Trình bày ngắn gọn bằng gạch đầu dòng."
)

def build_gemini_chat_history(raw_history: List[dict]) -> List[dict]:
    """Chuẩn hóa lịch sử hội thoại sang định dạng xen kẽ user -> model hợp lệ cho Gemini."""
    normalized: List[dict] = []
    for item in raw_history[-6:]:
        role_raw = str(item.get("role", "user")).lower()
        content = str(item.get("content", "")).strip()
        if not content:
            continue
        gem_role = "user" if role_raw == "user" else "model"
        # Rút gọn câu trả lời dài của bot trong lịch sử để giảm token và tăng tốc phản hồi
        if gem_role == "model" and len(content) > 700:
            content = content[:700] + "..."
        if not normalized and gem_role == "model":
            continue
        if normalized and normalized[-1]["role"] == gem_role:
            normalized[-1]["parts"][0] += "\n" + content
        else:
            normalized.append({"role": gem_role, "parts": [content]})
    if normalized and normalized[-1]["role"] == "user":
        normalized.pop()
    return normalized

# Lưu ý: "gemini-flash-lite-latest" là alias trỏ tới "gemini-3.5-flash-lite" (dùng CHUNG bucket quota),
# nên KHÔNG thử lại 2 tên này nối tiếp nhau (chỉ tốn thêm quota và thời gian).
PRIMARY_MODEL = "gemini-flash-lite-latest"
TOTAL_AI_BUDGET_SECONDS = 30.0   # Tổng thời gian tối đa cho toàn bộ vòng Function Calling
PER_CALL_TIMEOUT_SECONDS = 15.0  # Timeout cho từng lượt gọi Gemini (vòng sinh văn bản dài thường mất 6-10s)
MAX_TOOL_ROUNDS = 2              # Tối đa 2 vòng gọi tool (đủ cho: tìm -> nới lỏng tìm lại)

_gemini_configured = False
_gemini_cooldown_until = 0.0     # Khi bị 429, tạm ngưng gọi Gemini tới thời điểm này

def _parse_retry_delay_seconds(err: Exception) -> float:
    m = re.search(r"retry in ([\d.]+)s", str(err))
    if m:
        try:
            return min(float(m.group(1)), 60.0)
        except ValueError:
            pass
    return 30.0

def _needs_grounded_tool_retry(prompt: str, reply_text: str) -> bool:
    """
    Lớp khóa chống model 'lười' không gọi search_products:
    - Nếu model tự nêu tên máy/giá tiền trong reply mà chưa gọi tool nào -> cần ép gọi tool.
    - Hoặc khách đã nêu rõ hãng/tầm giá/nhu cầu/cấu hình cụ thể mà model không gọi tool nào -> cần ép gọi tool.
    """
    p_low = prompt.lower()
    r_low = reply_text.lower()
    has_ungrounded_price_or_model = bool(
        re.search(r"\b\d{1,2}[.,]\d{3}\s*(?:000|đ|vnđ|vnd)|\b(?:inspiron|latitude|xps|precision|vivobook|zenbook|expertbook|katana|victus|nitro|legion|ideapad|thinkpad|loq|macbook)\b", r_low)
    )
    if has_ungrounded_price_or_model:
        return True

    has_policy_only = any(k in p_low for k in ["bảo hành", "bao hanh", "đổi trả", "doi tra", "đổi tar", "sửa chữa", "vệ sinh"])
    has_concrete_criteria = bool(
        re.search(r"\b(dell|asus|hp|lenovo|acer|msi|lg|apple|macbook|gaming|văn phòng|van phong|đồ họa|do hoa|mỏng nhẹ|mong nhe|sinh viên|sinh vien|ram\s*\d+|ssd|\d+\s*(?:tr|triệu|trieu|củ))\b", p_low)
    )
    if has_concrete_criteria and not has_policy_only:
        return True
    return False

async def call_gemini_with_tools(
    prompt: str,
    raw_history: List[dict]
) -> Dict[str, Any]:
    """
    Chạy vòng lặp Gemini Function Calling.
    Trả về dict:
      - {"status": "ok", "reply": str, "card_items": List[dict]}
      - {"status": "rate_limited", "retry_after": int}
      - {"status": "error"}
    """
    global _gemini_configured, _gemini_cooldown_until

    if not settings.GEMINI_API_KEY:
        return {"status": "error"}

    # Đang trong thời gian bị Google giới hạn (429) -> báo rõ số giây cần chờ, không chờ vô ích
    now_mono = time.monotonic()
    if now_mono < _gemini_cooldown_until:
        remaining = max(1, int(_gemini_cooldown_until - now_mono) + 1)
        print(f"[ChatService] Gemini đang trong thời gian cooldown ({remaining}s).")
        return {"status": "rate_limited", "retry_after": remaining}

    try:
        import google.generativeai as gai
        if not _gemini_configured:
            gai.configure(api_key=settings.GEMINI_API_KEY)
            _gemini_configured = True

        deadline = time.monotonic() + TOTAL_AI_BUDGET_SECONDS

        def remaining_timeout() -> float:
            return max(1.0, min(PER_CALL_TIMEOUT_SECONDS, deadline - time.monotonic()))

        collected_cards_items: List[dict] = []
        called_any_tool = False
        model = gai.GenerativeModel(
            model_name=PRIMARY_MODEL,
            tools=[search_products, get_product_detail, get_policy],
            system_instruction=SYSTEM_INSTRUCTIONS
        )
        chat = model.start_chat(history=build_gemini_chat_history(raw_history))

        async def run_tool_rounds(resp_obj):
            nonlocal called_any_tool
            for _ in range(MAX_TOOL_ROUNDS):
                parts = resp_obj.candidates[0].content.parts if resp_obj.candidates else []
                fn_calls = [p.function_call for p in parts if getattr(p, "function_call", None) and p.function_call.name]
                if not fn_calls:
                    break
                called_any_tool = True
                if time.monotonic() >= deadline:
                    print("[ChatService] Hết ngân sách thời gian trước khi xử lý tool.")
                    return None

                tool_results = await asyncio.gather(*[
                    execute_tool_call(fc.name, dict(fc.args) if fc.args else {}, collected_cards_items)
                    for fc in fn_calls
                ])
                response_parts = [
                    gai.protos.Part(
                        function_response=gai.protos.FunctionResponse(name=fc.name, response={"result": res})
                    )
                    for fc, res in zip(fn_calls, tool_results)
                ]
                resp_obj = await asyncio.wait_for(
                    asyncio.to_thread(chat.send_message, gai.protos.Content(parts=response_parts)),
                    timeout=remaining_timeout()
                )
            return resp_obj

        response = await asyncio.wait_for(
            asyncio.to_thread(chat.send_message, prompt),
            timeout=remaining_timeout()
        )
        response = await run_tool_rounds(response)
        if response is None:
            return {"status": "error"}

        final_parts = response.candidates[0].content.parts if response.candidates else []
        final_text = "\n".join(getattr(p, "text", "") for p in final_parts if getattr(p, "text", "")).strip()

        # Lớp khóa 2: nếu model không gọi tool nào nhưng tự nêu tên máy/giá hoặc khách đã nêu rõ tiêu chí -> ép gọi search_products
        if not called_any_tool and final_text and _needs_grounded_tool_retry(prompt, final_text) and time.monotonic() < deadline - 2.0:
            print("[ChatService] Model chưa gọi tool cho câu hỏi có tiêu chí sản phẩm -> nhắc gọi search_products.")
            nudge = (
                "Yêu cầu hệ thống: Bạn CHƯA gọi công cụ `search_products`. "
                "Tuyệt đối không tự nêu tên máy từ trí nhớ. Hãy gọi `search_products` ngay với đúng tiêu chí của khách "
                "(nhớ giữ nguyên `brand` ở lịch sử nếu khách chỉ bổ sung tầm giá hoặc cấu hình) để lấy sản phẩm thật trong kho."
            )
            response = await asyncio.wait_for(
                asyncio.to_thread(chat.send_message, nudge),
                timeout=remaining_timeout()
            )
            response = await run_tool_rounds(response)
            if response is not None:
                final_parts = response.candidates[0].content.parts if response.candidates else []
                retry_text = "\n".join(getattr(p, "text", "") for p in final_parts if getattr(p, "text", "")).strip()
                if retry_text:
                    final_text = retry_text

        if final_text:
            return {"status": "ok", "reply": final_text, "card_items": collected_cards_items}
        print("[ChatService] Gemini không trả về nội dung văn bản.")
    except asyncio.TimeoutError:
        print(f"[ChatService] Gemini {PRIMARY_MODEL} timed out (vượt ngân sách {TOTAL_AI_BUDGET_SECONDS}s)")
    except Exception as e:
        err_name = type(e).__name__
        if err_name == "ResourceExhausted" or "429" in str(e):
            delay = _parse_retry_delay_seconds(e)
            _gemini_cooldown_until = time.monotonic() + delay
            retry_sec = max(1, int(delay) + 1)
            print(f"[ChatService] Gemini Rate Limit (429). Cooldown {retry_sec}s.")
            return {"status": "rate_limited", "retry_after": retry_sec}
        print(f"[ChatService] Gemini Function Calling error: {err_name} - {e}")
    return {"status": "error"}

def _normalize_for_match(text: str) -> str:
    t = (text or "").lower()
    t = re.sub(r"[\(\)\[\]\*\-–_,/|:]", " ", t)
    return re.sub(r"\s+", " ", t).strip()

def pick_cards_matching_reply(reply: str, items: List[dict], limit: int = 3) -> List[dict]:
    """
    Chỉ chọn những sản phẩm thực sự được nhắc tên trong câu trả lời của AI,
    sắp xếp theo thứ tự xuất hiện -> thẻ sản phẩm luôn khớp với nội dung tư vấn.
    """
    reply_n = _normalize_for_match(reply)
    best_by_pos: Dict[int, tuple] = {}
    for p in items:
        if not isinstance(p, dict) or not p.get("name"):
            continue
        words = _normalize_for_match(p["name"]).split()
        min_words = 2 if len(words) <= 3 else 3
        for n in range(len(words), min_words - 1, -1):
            pos = reply_n.find(" ".join(words[:n]))
            if pos >= 0:
                # Cùng vị trí xuất hiện thì giữ sản phẩm khớp tên dài hơn (tránh nhầm M2/M3)
                if pos not in best_by_pos or n > best_by_pos[pos][0]:
                    best_by_pos[pos] = (n, p)
                break
    ordered, seen = [], set()
    for pos in sorted(best_by_pos):
        p = best_by_pos[pos][1]
        if p.get("id") not in seen:
            seen.add(p.get("id"))
            ordered.append(p)
    if not ordered and items:
        no_stock_cues = ["không có sẵn", "chưa có sẵn", "không tìm thấy", "hết hàng"]
        if not any(cue in reply_n for cue in no_stock_cues):
            return items[:limit]
    return ordered[:limit]

# ==============================================================================
# 6. DATABASE OPERATIONS (MySQL)
# ==============================================================================

def get_or_create_conversation(session, user_id: Optional[int], session_id_str: Optional[str]) -> Optional[CuocHoiThoai]:
    if not user_id:
        return None

    conv = None
    if session_id_str:
        try:
            cid = int(session_id_str)
            conv = session.query(CuocHoiThoai).filter(
                CuocHoiThoai.maCuocHoiThoai == cid,
                CuocHoiThoai.maKH == user_id
            ).first()
        except ValueError:
            pass

    if not conv:
        conv = (
            session.query(CuocHoiThoai)
            .filter(CuocHoiThoai.maKH == user_id, CuocHoiThoai.trangThai == "ACTIVE")
            .order_by(CuocHoiThoai.thoiGianCapNhat.desc())
            .first()
        )

    if not conv:
        conv = CuocHoiThoai(
            maKH=user_id,
            tieuDe="Tư vấn laptop " + datetime.now().strftime("%d/%m %H:%M"),
            trangThai="ACTIVE",
            thoiGianTao=datetime.now(),
            thoiGianCapNhat=datetime.now()
        )
        session.add(conv)
        session.flush()
    else:
        conv.thoiGianCapNhat = datetime.now()

    return conv

def save_bot_message(conv_id: Optional[int], reply: str):
    if not conv_id:
        return
    with get_db_session() as session:
        if session:
            try:
                bot_msg = TinNhan(
                    maCuocHoiThoai=conv_id,
                    vaiTro="bot",
                    noiDung=reply,
                    thoiGianGui=datetime.now()
                )
                session.add(bot_msg)

                conv = session.query(CuocHoiThoai).filter(CuocHoiThoai.maCuocHoiThoai == conv_id).first()
                if conv:
                    conv.thoiGianCapNhat = datetime.now()

                session.commit()
            except Exception as e:
                print(f"[ChatService] DB write bot reply warning: {e}")

# ==============================================================================
# 7. CORE USE CASE IMPLEMENTATION
# ==============================================================================

async def execute_chat_use_case(req: ChatRequest) -> ChatResponse:
    msg = req.message.strip()

    if not msg or len(msg) > 1000:
        return ChatResponse(
            success=False,
            sessionId=req.sessionId or str(uuid.uuid4()),
            conversationId=None,
            reply="Vui lòng nhập câu hỏi hợp lệ",
            products=[]
        )

    conv_id = None
    raw_history: List[dict] = []
    returned_session_id = req.sessionId or str(uuid.uuid4())

    try:
        # 1. Thu thập lịch sử hội thoại (ưu tiên history từ client gửi kèm)
        if req.history:
            for h in req.history[-6:]:
                r = h.get("role") if isinstance(h, dict) else getattr(h, "role", "user")
                c = h.get("content") if isinstance(h, dict) else getattr(h, "content", "")
                if c:
                    raw_history.append({"role": str(r), "content": str(c).strip()})

        # Lưu & đọc MySQL nếu là khách hàng đã đăng nhập
        if req.userId:
            with get_db_session() as session:
                if session:
                    try:
                        conv = get_or_create_conversation(session, req.userId, req.sessionId)
                        if conv:
                            conv_id = conv.maCuocHoiThoai
                            returned_session_id = str(conv.maCuocHoiThoai)

                            if not raw_history:
                                recent_msgs = (
                                    session.query(TinNhan)
                                    .filter(TinNhan.maCuocHoiThoai == conv.maCuocHoiThoai)
                                    .order_by(TinNhan.thoiGianGui.desc())
                                    .limit(5)
                                    .all()
                                )
                                for m in reversed(recent_msgs):
                                    raw_history.append({"role": m.vaiTro, "content": m.noiDung})

                            user_msg = TinNhan(
                                maCuocHoiThoai=conv.maCuocHoiThoai,
                                vaiTro="user",
                                noiDung=msg,
                                thoiGianGui=datetime.now()
                            )
                            session.add(user_msg)
                            session.commit()
                    except Exception as e:
                        print(f"[ChatService] DB write user message warning: {e}")

        # 2. Điều hướng đơn hàng / ngoài phạm vi (tiết kiệm quota AI)
        if is_order_or_account_request(msg):
            reply = (
                "Dạ trợ lý Chatbot hiện tại chỉ hỗ trợ tư vấn thông tin và cấu hình sản phẩm laptop. "
                "Để tra cứu đơn hàng hoặc hỗ trợ giao dịch thanh toán, quý khách vui lòng vào mục "
                "'Đơn hàng của tôi' trên thanh menu hoặc liên hệ hotline 024.7106.9999 để được hỗ trợ nhanh nhất ạ!"
            )
            save_bot_message(conv_id, reply)
            return ChatResponse(success=True, sessionId=returned_session_id, conversationId=conv_id, reply=reply, products=[])

        if is_irrelevant_question(msg, has_history=bool(raw_history)):
            reply = "Vui lòng hỏi các câu hỏi liên quan đến thông tin laptop"
            save_bot_message(conv_id, reply)
            return ChatResponse(success=True, sessionId=returned_session_id, conversationId=conv_id, reply=reply, products=[])

        # 3. Gọi Gemini AI với Function Calling
        ai_result = await call_gemini_with_tools(msg, raw_history)
        if ai_result.get("status") == "ok":
            reply = ai_result["reply"]
            matched_items = pick_cards_matching_reply(reply, ai_result.get("card_items", []), limit=3)
            cards = build_product_cards(matched_items, limit=3)
            save_bot_message(conv_id, reply)
            return ChatResponse(
                success=True,
                sessionId=returned_session_id,
                conversationId=conv_id,
                reply=reply,
                products=cards
            )

        # 4. Xử lý rõ ràng khi đạt giới hạn Free Tier (429) hoặc dịch vụ AI lỗi/quá thời gian chờ
        if ai_result.get("status") == "rate_limited":
            retry_after = ai_result.get("retry_after", 30)
            limit_reply = (
                f"Trợ lý AI đang tạm đạt giới hạn lượt xử lý trong phút. "
                f"Quý khách vui lòng thử gửi lại sau khoảng {retry_after} giây, "
                f"hoặc liên hệ hotline 024.7106.9999 để được hỗ trợ ngay ạ!"
            )
            return ChatResponse(
                success=True,
                sessionId=returned_session_id,
                conversationId=conv_id,
                reply=limit_reply,
                products=[]
            )
            prod_lines.append(
                f"- {p['name']}: {price_text} | Tồn kho: {stock_text} | Cấu hình: {specs_summary or 'Cấu hình chuẩn chính hãng'}"
            )

        return ChatResponse(
            success=True,
            sessionId=returned_session_id,
            conversationId=conv_id,
            reply="Chatbot đang bận, vui lòng thử lại sau",
            products=[]
        )
    except Exception as e:
        print(f"[ChatService] Unexpected error: {e}")
        traceback.print_exc()
        return ChatResponse(
            success=True,
            sessionId=returned_session_id,
            conversationId=conv_id,
            reply="Chatbot đang bận, vui lòng thử lại sau",
            products=[]
        )
