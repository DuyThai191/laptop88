import os
import re
import json
import uuid
import httpx
from typing import List, Optional, Tuple
from datetime import datetime
from pydantic import BaseModel
from fastapi import HTTPException

from app.core.config import settings
from app.db import get_db_session, CuocHoiThoai, TinNhan

# ==============================================================================
# 1. DATA SCHEMAS
# ==============================================================================

class ChatRequest(BaseModel):
    sessionId: Optional[str] = None
    userId: Optional[int] = None
    message: str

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
# 2. INTENT & KEYWORD RECOGNITION (NLP LOGIC)
# ==============================================================================

KNOWLEDGE_DIR = os.path.join(os.path.dirname(__file__), "knowledge")

def search_policy_in_files(query: str) -> Optional[str]:
    """
    Đọc tài liệu chính sách tại knowledge/ nếu câu hỏi có liên quan đến bảo hành, đổi trả, sửa chữa.
    """
    query_lower = query.lower()
    if not os.path.exists(KNOWLEDGE_DIR):
        return None
    for filename in os.listdir(KNOWLEDGE_DIR):
        if filename.endswith(".md"):
            filepath = os.path.join(KNOWLEDGE_DIR, filename)
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    content = f.read()
                    if any(k in query_lower for k in ["bảo hành", "bảo dưỡng", "sửa chữa", "đổi trả", "hoàn tiền", "giao hàng", "vệ sinh"]):
                        return content[:1500]
            except Exception:
                pass
    return None

def is_irrelevant_question(query: str) -> bool:
    """
    Kiểm tra xem câu hỏi có thuộc phạm vi sản phẩm máy tính / linh kiện / dịch vụ hay không.
    """
    q = query.lower().strip()
    laptop_keywords = [
        "laptop", "máy tính", "may tinh", "pc", "màn hình", "man hinh", "bàn phím", "chuột",
        "cpu", "ram", "gpu", "card", "vga", "ssd", "ổ cứng", "o cung", "intel", "amd", "ryzen",
        "core i3", "core i5", "core i7", "core i9", "rtx", "gtx", "radeon", "oled", "144hz", "fps",
        "dell", "hp", "lenovo", "asus", "msi", "acer", "macbook", "apple", "thinkpad", "loq", "nitro", "tuf", "rog", "victus",
        "gaming", "văn phòng", "van phong", "sinh viên", "học sinh", "đồ họa", "do hoa", "lập trình", "lap trinh",
        "giá", "gia", "tiền", "tien", "triệu", "trieu", "mua", "tư vấn", "tu van", "khuyên", "gợi ý", "goi y", "nào tốt",
        "bảo hành", "bao hanh", "đổi trả", "doi tra", "sửa chữa", "sua chua", "vệ sinh", "ve sinh", "laptop88", "cửa hàng"
    ]
    has_laptop_intent = any(k in q for k in laptop_keywords)
    
    irrelevant_keywords = [
        "thời tiết", "thoi tiet", "nấu ăn", "nau an", "món ăn", "mon an", "bóng đá", "bong da",
        "chính trị", "chinh tri", "bài thơ", "bai tho", "tập làm văn", "tình yêu", "tinh yeu",
        "chiêm tinh", "tử vi", "xổ số", "xo so", "bói", "quần áo", "giày dép", "du lịch"
    ]
    has_irrelevant_intent = any(k in q for k in irrelevant_keywords)
    
    if has_irrelevant_intent and not has_laptop_intent:
        return True
    
    # Câu dài trên 3 từ nhưng không có bất kỳ từ khóa nào về công nghệ/laptop/cửa hàng
    if len(q.split()) > 3 and not has_laptop_intent:
        return True

    return False

def is_order_or_account_request(query: str) -> bool:
    """
    Nhận diện các yêu cầu thao tác đơn hàng, giao vận hoặc thanh toán để điều hướng hỗ trợ.
    """
    q = query.lower()
    order_keywords = [
        "tra cứu đơn", "tra cuu don", "đơn hàng của tôi", "tình trạng đơn",
        "giao hàng tới đâu", "hủy đơn", "thanh toán đơn", "mua hàng hộ", "đặt hàng giúp"
    ]
    return any(k in q for k in order_keywords)

def needs_product_cards(message: str) -> bool:
    """
    Xác định xem có đính kèm thẻ sản phẩm (ProductCard) hay không:
    - KHÔNG đính kèm: Chào hỏi đơn thuần, câu hỏi chính sách thuần túy, câu hỏi lý thuyết linh kiện.
    - ĐÍNH KÈM: Hỏi mua/tìm/tư vấn/giá, hoặc hỏi theo tên danh mục (macbook, bàn phím, chuột...).
    """
    q = message.lower().strip()

    # 1. Chào hỏi đơn thuần
    greetings = ["chào", "chao", "hello", "hi", "alo", "hey", "ad ơi", "ad oi", "shop ơi", "shop oi", "cho em hỏi", "cho toi hoi"]
    if q in greetings or any(q == f"{g} shop" or q == f"{g} ad" for g in greetings):
        return False

    # 2. Câu hỏi chính sách thuần túy
    policy_pure = ["bảo hành thế nào", "chính sách bảo hành", "đổi trả thế nào", "địa chỉ ở đâu", "giờ mở cửa", "hotline", "số điện thoại"]
    if any(p in q for p in policy_pure):
        return False

    # 3. Câu hỏi lý thuyết thuần túy
    compare_theory = ["khác gì", "khac gi", "là gì", "la gi", "có nên", "co nen", "ý nghĩa", "y nghia", "tại sao", "tai sao"]
    if any(c in q for c in compare_theory) and not any(w in q for w in ["mua", "gợi ý", "cho xem", "xem máy", "xem sản phẩm", "giá"]):
        return False

    # 4. Có từ khóa ý định mua sắm / báo giá / tư vấn
    action_keywords = [
        "mua", "tìm", "tim", "xem", "tư vấn", "tu van", "gợi ý", "goi y", "đề xuất", "de xuat",
        "giới thiệu", "gioi thieu", "báo giá", "bao gia", "giá", "gia", "bao nhiêu", "bao nhieu",
        "cần", "muốn", "cho tôi", "cho em", "lấy tôi", "lấy em", "tham khảo", "nen mua", "nên mua"
    ]
    if any(k in q for k in action_keywords):
        return True

    # 5. Có khoảng giá ngân sách
    price_pattern = re.compile(r"\b\d+\s*(tr|triệu|trieu|củ|cu|k)\b|\b(dưới|khoảng|khoang|tầm|tam|trên|tren|hơn|hon)\s*(\d+|<|>)")
    if price_pattern.search(q):
        return True

    # 6. Có nhắc đến danh mục, phần cứng, thương hiệu hoặc tiêu chí máy
    product_keywords = [
        "bàn phím", "ban phim", "chuột", "chuot", "keyboard", "mouse", "tai nghe",
        "macbook", "laptop", "máy tính", "may tinh", "pc", "gaming", "văn phòng", "van phong",
        "đồ họa", "do hoa", "mỏng nhẹ", "mong nhe", "pin trâu", "pin trau", "ram", "ssd", "ổ cứng", "o cung", "cpu", "chip",
        "dell", "hp", "lenovo", "asus", "msi", "acer", "apple", "thinkpad", "loq", "nitro", "tuf", "rog", "victus", "vivobook", "zenbook"
    ]
    if any(pk in q for pk in product_keywords):
        return True

    return False

def normalize_text_numbers(text: str) -> str:
    word_map = {
        "mười lăm": "15", "mười sáu": "16", "mười bảy": "17", "mười bay": "17", "mười tám": "18", "mười tam": "18", "mười chín": "19",
        "hai mươi lăm": "25", "hai mươi": "20", "hai lăm": "25", "hai lam": "25",
        "ba mươi lăm": "35", "ba mươi": "30", "ba lăm": "35", "ba lam": "35",
        "bốn mươi lăm": "45", "bốn mươi": "40", "bốn lăm": "45", "năm mươi": "50"
    }
    t = text.lower()
    for w, num in word_map.items():
        t = t.replace(w, num)
    return t

def parse_price_filters(raw_text: str) -> Tuple[Optional[int], Optional[int]]:
    t = normalize_text_numbers(raw_text)

    range_match = re.search(r"(?:từ\s*)?(\d+(?:\.\d+)?)\s*(?:tr|triệu|trieu|củ|cu)?\s*(?:đến|-|tới)\s*(\d+(?:\.\d+)?)\s*(?:tr|triệu|trieu|củ|cu)", t)
    if range_match:
        try:
            v1 = float(range_match.group(1)) * 1_000_000
            v2 = float(range_match.group(2)) * 1_000_000
            return int(min(v1, v2)), int(max(v1, v2))
        except ValueError:
            pass

    above_match = re.search(r"(?:trên|tren|hơn|hon|tối thiểu|toi thieu|>)\s*(\d+(?:\.\d+)?)\s*(?:tr|triệu|trieu|củ|cu|m\b)", t)
    if not above_match:
        above_match = re.search(r"(\d+(?:\.\d+)?)\s*(?:tr|triệu|trieu|củ|cu)\s*(?:trở lên|tro len)", t)
    if above_match:
        try:
            v = float(above_match.group(1)) * 1_000_000
            return int(v), None
        except ValueError:
            pass

    below_match = re.search(r"(?:dưới|duoi|<|tối đa|toi da|không quá|khong qua)\s*(\d+(?:\.\d+)?)\s*(?:tr|triệu|trieu|củ|cu|m\b)", t)
    if below_match:
        try:
            v = float(below_match.group(1)) * 1_000_000
            return None, int(v)
        except ValueError:
            pass

    approx_match = re.search(r"(?:tầm|tam|khoảng|khoang|quanh)?\s*(\d+(?:\.\d+)?)\s*(?:tr|triệu|trieu|củ|cu)", t)
    if approx_match:
        try:
            v = float(approx_match.group(1)) * 1_000_000
            return int(v * 0.85), int(v * 1.15)
        except ValueError:
            pass

    return None, None

def resolve_product_intent(raw_text: str) -> dict:
    t = raw_text.lower()
    
    parent_category = 1 # Mặc định tư vấn Máy tính xách tay (Laptop)
    category_id = None
    brand = None
    q = None
    intent = "general"

    # Phụ kiện & linh kiện
    if any(k in t for k in ["bàn phím", "ban phim", "keyboard", "phím cơ", "phim co"]):
        parent_category = 6
        category_id = 602
        intent = "accessory"
    elif any(k in t for k in ["chuột", "chuot", "mouse"]):
        parent_category = 6
        category_id = 601
        intent = "accessory"
    elif any(k in t for k in ["ram ", "ram máy", "ram ddr", "thanh ram"]):
        parent_category = 2
        category_id = 202
        intent = "component"
    elif any(k in t for k in ["ssd", "ổ cứng", "o cung", "nvme"]):
        parent_category = 2
        category_id = 203
        intent = "component"
    elif any(k in t for k in ["mua cpu", "mua chip", "cpu rời"]):
        parent_category = 2
        category_id = 201
        intent = "component"

    if parent_category in [2, 6]:
        acc_brands = ["Logitech", "Razer", "Akko", "DareU", "AULA", "Keychron", "Corsair", "Kingston", "Samsung", "Crucial"]
        for b in acc_brands:
            if b.lower() in t:
                brand = b
                break

    # Tư vấn Laptop
    if parent_category == 1:
        if any(k in t for k in ["macbook", "mac book", "macbook air", "macbook pro", "mac m1", "mac m2", "mac m3", "mac m4", "apple"]):
            category_id = 603
            brand = "Apple"
            q = "macbook"
            intent = "macbook"
        elif any(k in t for k in ["gaming", "game", "chơi game", "choi game", "rtx", "gtx", "fps", "144hz"]):
            category_id = 102
            intent = "gaming"
        elif any(k in t for k in ["mỏng nhẹ", "mong nhe", "di chuyển", "pin trâu", "pin trau", "sang trọng", "doanh nhân", "ultrabook"]):
            category_id = 105
            intent = "lightweight"
        elif any(k in t for k in ["văn phòng", "van phong", "sinh viên", "sinh vien", "học sinh", "hoc sinh", "học tập", "hoc tap", "word", "excel", "kế toán"]):
            category_id = 103
            intent = "office"
        elif any(k in t for k in ["đồ họa", "do hoa", "thiết kế", "thiet ke", "photoshop", "premiere", "autocad", "render"]):
            category_id = 104
            intent = "graphic"

        if not brand:
            brand_map = {
                "dell": "Dell", "hp": "HP", "asus": "Asus", "lenovo": "Lenovo",
                "acer": "Acer", "msi": "MSI", "lg": "LG", "thinkpad": "Lenovo"
            }
            for k, v in brand_map.items():
                if re.search(r"\b" + k + r"\b", t):
                    brand = v
                    break

        sub_models = [
            ("nitro", "Acer", "Nitro", 102), ("predator", "Acer", "Predator", 102), ("aspire", "Acer", "Aspire", 103),
            ("loq", "Lenovo", "LOQ", 102), ("legion", "Lenovo", "Legion", 102), ("ideapad", "Lenovo", "IdeaPad", 103),
            ("thinkpad", "Lenovo", "ThinkPad", 103), ("thinkbook", "Lenovo", "ThinkBook", 103), ("yoga", "Lenovo", "Yoga", 105),
            ("tuf", "Asus", "TUF", 102), ("rog", "Asus", "ROG", 102), ("vivobook", "Asus", "Vivobook", 103),
            ("zenbook", "Asus", "Zenbook", 105), ("expertbook", "Asus", "ExpertBook", 103),
            ("victus", "HP", "Victus", 102), ("pavilion", "HP", "Pavilion", 103), ("probook", "HP", "ProBook", 103),
            ("zbook", "HP", "ZBook", 104), ("inspiron", "Dell", "Inspiron", 103), ("vostro", "Dell", "Vostro", 103),
            ("latitude", "Dell", "Latitude", 103), ("xps", "Dell", "XPS", 105), ("precision", "Dell", "Precision", 104),
            ("katana", "MSI", "Katana", 102), ("modern", "MSI", "Modern", 103), ("creator", "MSI", "Creator", 104),
            ("gram", "LG", "Gram", 105),
        ]
        for keyword, b_name, q_val, cat_val in sub_models:
            if re.search(r"\b" + keyword + r"\b", t):
                brand = b_name
                q = q_val
                if not category_id:
                    category_id = cat_val
                break

    return {
        "parent_category": parent_category,
        "category_id": category_id,
        "brand": brand,
        "q": q,
        "intent": intent
    }

# ==============================================================================
# 3. BACKEND PRODUCTS API CALL
# ==============================================================================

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
        async with httpx.AsyncClient(timeout=4.0) as client:
            params = {}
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
            params["size"] = size
            
            resp = await client.get(f"{settings.BACKEND_BASE_URL}/api/products", params=params)
            if resp.status_code == 200:
                data = resp.json()
                return data.get("data", {}).get("items", [])
    except Exception as e:
        print(f"[ChatService] Error querying backend products: {e}")
    return []

# ==============================================================================
# 4. AI SERVICE CALL (GOOGLE GEMINI)
# ==============================================================================

def call_gemini_ai(prompt: str, context: str, products_info: str, history_text: str = "") -> Optional[str]:
    """
    Tạo prompt kết hợp lịch sử, tài liệu chính sách và dữ liệu sản phẩm gửi sang Gemini AI.
    """
    if not settings.GEMINI_API_KEY:
        return None
    try:
        import google.generativeai as gai
        gai.configure(api_key=settings.GEMINI_API_KEY)
        
        system_instructions = (
            "Bạn là chuyên viên tư vấn bán hàng AI của hệ thống Laptop88 (hệ thống bán lẻ máy tính xách tay, linh kiện và phụ kiện công nghệ hàng đầu Việt Nam).\n"
            "Tuân thủ nghiêm ngặt các quy tắc sau:\n"
            "1. Xưng hô 'em' và 'quý khách', giữ thái độ chuyên nghiệp, thân thiện, am hiểu kỹ thuật phần cứng.\n"
            "2. CHỈ tư vấn và cung cấp thông tin các sản phẩm (laptop, bàn phím, chuột, linh kiện) và chính sách có trong dữ liệu được cung cấp dưới đây. KHÔNG tự tạo thông tin hoặc bịa đặt giá cả/cấu hình.\n"
            "3. Nếu khách hỏi laptop Gaming: Ưu tiên phân tích card đồ họa RTX/GTX, màn hình 144Hz, tản nhiệt và FPS.\n"
            "4. Nếu khách hỏi laptop Văn phòng/Sinh viên: Ưu tiên phân tích độ mỏng nhẹ, pin, CPU tiết kiệm điện và độ bền bỉ.\n"
            "5. Nếu khách hỏi bàn phím cơ: Phân tích switch gõ êm, layout phím (TKL, 75%), độ bền và kết nối 3 mode.\n"
            "6. Nếu khách hỏi chuột máy tính: Phân tích độ nhạy mắt đọc DPI, form cầm công thái học, không dây và độ êm click.\n"
            "7. Định dạng câu trả lời gọn gàng, rõ ràng, có gạch đầu dòng dễ đọc trên màn hình điện thoại/máy tính.\n"
        )
        
        user_content = (
            f"{system_instructions}\n\n"
            f"--- LỊCH SỬ HỘI THOẠI TRƯỚC ĐÓ ---\n{history_text or 'Chưa có'}\n\n"
            f"--- TÀI LIỆU CHÍNH SÁCH LAPTOP88 ---\n{context or 'Chưa có'}\n\n"
            f"--- SẢN PHẨM THỰC TẾ TRONG HỆ THỐNG ---\n{products_info or 'Không tìm thấy'}\n\n"
            f"--- CÂU HỎI MỚI CỦA KHÁCH HÀNG ---\n{prompt}"
        )
        
        for model_name in ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-1.5-flash"]:
            try:
                model = gai.GenerativeModel(model_name)
                response = model.generate_content(user_content)
                if response and response.text:
                    return response.text.strip()
            except Exception as model_err:
                print(f"[ChatService] Model {model_name} warning: {model_err}")
                continue
    except Exception as e:
        print(f"[ChatService] Gemini AI service error: {e}")
    return None

# ==============================================================================
# 5. DATABASE OPERATIONS (MySQL)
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
# 6. CORE USE CASE IMPLEMENTATION 
# ==============================================================================

async def execute_chat_use_case(req: ChatRequest) -> ChatResponse:
    """
    Xử lý tin nhắn tư vấn và phản hồi khách hàng.
    """
    msg = req.message.strip()

    # 1. Kiểm tra tính hợp lệ của câu hỏi
    if not msg or len(msg) > 1000:
        return ChatResponse(
            success=False,
            sessionId=req.sessionId or str(uuid.uuid4()),
            conversationId=None,
            reply="Vui lòng nhập câu hỏi hợp lệ",
            products=[]
        )

    # 2. Khởi tạo / cập nhật phiên hội thoại và lưu tin nhắn người dùng
    conv_id = None
    history_text = ""
    if req.userId:
        with get_db_session() as session:
            if session:
                try:
                    conv = get_or_create_conversation(session, req.userId, req.sessionId)
                    if conv:
                        conv_id = conv.maCuocHoiThoai
                        
                        user_msg = TinNhan(
                            maCuocHoiThoai=conv.maCuocHoiThoai,
                            vaiTro="user",
                            noiDung=msg,
                            thoiGianGui=datetime.now()
                        )
                        session.add(user_msg)
                        
                        recent_msgs = (
                            session.query(TinNhan)
                            .filter(TinNhan.maCuocHoiThoai == conv.maCuocHoiThoai)
                            .order_by(TinNhan.thoiGianGui.desc())
                            .limit(5)
                            .all()
                        )
                        history_text = "\n".join([f"{m.vaiTro}: {m.noiDung}" for m in reversed(recent_msgs)])
                        session.commit()
                except Exception as e:
                    print(f"[ChatService] DB write user message warning: {e}")

    returned_session_id = str(conv_id) if conv_id else (req.sessionId or str(uuid.uuid4()))

    # 3. Điều hướng yêu cầu tra cứu đơn hàng hoặc thanh toán
    if is_order_or_account_request(msg):
        reply = (
            "Dạ trợ lý Chatbot hiện tại chỉ hỗ trợ tư vấn thông tin và cấu hình sản phẩm laptop. "
            "Để tra cứu đơn hàng hoặc hỗ trợ giao dịch thanh toán, quý khách vui lòng vào mục "
            "'Đơn hàng của tôi' trên thanh menu hoặc liên hệ hotline 024.7106.9999 để được hỗ trợ nhanh nhất ạ!"
        )
        save_bot_message(conv_id, reply)
        return ChatResponse(success=True, sessionId=returned_session_id, conversationId=conv_id, reply=reply, products=[])

    # 4. Kiểm tra câu hỏi ngoài phạm vi tư vấn công nghệ
    if is_irrelevant_question(msg):
        reply = "Vui lòng hỏi các câu hỏi liên quan đến thông tin laptop"
        save_bot_message(conv_id, reply)
        return ChatResponse(success=True, sessionId=returned_session_id, conversationId=conv_id, reply=reply, products=[])

    # 5. Tra cứu chính sách và tìm kiếm sản phẩm phù hợp trong CSDL
    policy_doc = search_policy_in_files(msg)
    parsed_info = resolve_product_intent(msg)
    parent_cat = parsed_info["parent_category"]
    category_id = parsed_info["category_id"]
    brand = parsed_info["brand"]
    search_q = parsed_info["q"]
    intent = parsed_info["intent"]
    min_p, max_p = parse_price_filters(msg)

    items = []
    if needs_product_cards(msg):
        items = await query_backend_products(
            q=search_q, brand=brand, category=category_id, parent_category=parent_cat,
            min_price=min_p, max_price=max_p
        )
        if not items and search_q:
            items = await query_backend_products(
                q=search_q, category=category_id, parent_category=parent_cat,
                min_price=min_p, max_price=max_p
            )
        if not items and search_q:
            items = await query_backend_products(
                brand=brand, category=category_id, parent_category=parent_cat,
                min_price=min_p, max_price=max_p
            )
        if not items and (min_p is not None or max_p is not None):
            sort_direction = "sellingPrice,desc" if min_p is not None else "sellingPrice,asc"
            items = await query_backend_products(
                q=search_q, brand=brand, category=category_id, parent_category=parent_cat,
                sort=sort_direction
            )
        if not items and parent_cat == 1:
            sort_direction = "sellingPrice,desc" if min_p is not None else "id,desc"
            items = await query_backend_products(
                parent_category=1,
                category=category_id if category_id and category_id in [101, 102, 103, 104, 105, 603] else None,
                sort=sort_direction,
                size=6
            )

    # Đóng gói thẻ sản phẩm gợi ý
    products_cards: List[ProductCard] = []
    if items:
        for p in items[:3]:
            specs_summary = ""
            if isinstance(p.get("specs"), dict):
                cpu = p["specs"].get("CPU", "")
                ram = p["specs"].get("RAM", "")
                gpu = p["specs"].get("GPU", "")
                screen = p["specs"].get("Screen", "")
                specs_parts = [part for part in [cpu, ram, gpu, screen] if part]
                specs_summary = " | ".join(specs_parts)

            img_url = None
            if p.get("images") and len(p["images"]) > 0:
                img_url = p["images"][0]

            products_cards.append(
                ProductCard(
                    id=p["id"],
                    name=p["name"],
                    slug=p["slug"],
                    price=int(p.get("price", 0)),
                    specs=specs_summary or "Cấu hình chuẩn chính hãng",
                    imageUrl=img_url
                )
            )

    # 6. Gửi prompt sang Gemini AI để sinh câu trả lời
    prod_text = "\n".join([f"- {p.name}: {p.price:,} VNĐ ({p.specs})" for p in products_cards])
    ai_reply = call_gemini_ai(msg, policy_doc or "", prod_text, history_text)

    # 7. Phản hồi khi dịch vụ AI gặp sự cố hoặc timeout
    if not ai_reply:
        reply = "Chatbot đang bận, vui lòng thử lại sau"
        save_bot_message(conv_id, reply)
        return ChatResponse(
            success=True,
            sessionId=returned_session_id,
            conversationId=conv_id,
            reply=reply,
            products=[]
        )

    # 8. Lưu phản hồi của bot vào CSDL và trả về kết quả
    save_bot_message(conv_id, ai_reply)

    return ChatResponse(
        success=True,
        sessionId=returned_session_id,
        conversationId=conv_id,
        reply=ai_reply,
        products=products_cards
    )
