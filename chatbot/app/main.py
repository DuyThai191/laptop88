import os
import re
import json
import uuid
from typing import List, Optional
from datetime import datetime
from contextlib import asynccontextmanager
import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.core.config import settings
from app.db import init_db, get_db_session, CuocHoiThoai, TinNhan

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Khởi tạo bảng CSDL CuocHoiThoai và TinNhan trong MySQL nếu chưa có
    init_db()
    yield

app = FastAPI(title="Laptop88 Chatbot AI", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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

KNOWLEDGE_DIR = os.path.join(os.path.dirname(__file__), "knowledge")

def search_policy_in_files(query: str) -> Optional[str]:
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
    Kiểm tra luồng rẽ nhánh theo báo cáo:
    Nếu khách hàng hỏi câu hỏi không liên quan đến laptop/máy tính hoặc chính sách cửa hàng.
    """
    q = query.lower().strip()
    laptop_keywords = [
        "laptop", "máy tính", "may tinh", "pc", "màn hình", "man hinh", "bàn phím", "chuột",
        "cpu", "ram", "gpu", "card", "vga", "ssd", "ổ cứng", "o cung", "intel", "amd", "ryzen",
        "core i3", "core i5", "core i7", "core i9", "rtx", "gtx", "radeon", "oled", "144hz", "fps",
        "dell", "hp", "lenovo", "asus", "msi", "acer", "macbook", "thinkpad", "loq", "nitro", "tuf", "rog", "victus",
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
    
    if len(q.split()) > 3 and not has_laptop_intent:
        return True

    return False

def is_order_or_account_request(query: str) -> bool:
    """
    Theo đặc tả use case: Chatbot chỉ tư vấn sản phẩm, không thực hiện đặt hàng,
    thanh toán, tra cứu đơn hàng hay tra cứu giao hàng.
    """
    q = query.lower()
    order_keywords = ["tra cứu đơn", "tra cuu don", "đơn hàng của tôi", "tình trạng đơn", "giao hàng tới đâu", "hủy đơn", "thanh toán đơn"]
    return any(k in q for k in order_keywords)

def needs_product_cards(message: str) -> bool:
    """
    Chỉ hiển thị các thẻ gợi ý sản phẩm khi khách hàng có lời yêu cầu xem hoặc gợi ý máy.
    Nếu khách chỉ hỏi kỹ thuật, trao đổi, so sánh thông thường hoặc hỏi chính sách: chỉ trò chuyện bình thường.
    """
    q = message.lower().strip()
    intent_keywords = [
        "gợi ý", "goi y", "cho xem", "cho toi xem", "cho tôi xem", "cho em xem", "xem máy", "xem may", "xem laptop",
        "tìm giúp", "tim giup", "tìm máy", "tim may", "tìm laptop", "tim laptop", "tìm cho", "tim cho",
        "tư vấn máy", "tu van may", "tư vấn laptop", "tu van laptop", "tư vấn cho", "tu van cho", "tư vấn em", "tu van em",
        "mua máy", "mua may", "mua laptop", "mua con", "nên mua con nào", "nen mua con nao", "nên mua máy nào", "nen mua may nao",
        "có con nào", "co con nao", "có mẫu nào", "co mau nao", "có dòng nào", "co dong nao",
        "có máy nào", "co may nao", "có laptop nào", "co laptop nao", "đề xuất", "de xuat", "giới thiệu máy", "gioi thieu may"
    ]
    if any(k in q for k in intent_keywords):
        return True

    # Khách đề cập tầm giá hoặc mức giá muốn mua (ví dụ: "dưới 15tr", "tầm 20 triệu", "25 củ")
    price_pattern = re.compile(r"\b\d+\s*(tr|triệu|trieu|củ|cu)\b|\b(dưới|khoảng|khoang|tầm|tam)\s*(\d+|<)")
    if price_pattern.search(q):
        return True

    return False

async def query_backend_products(
    q: Optional[str] = None,
    brand: Optional[str] = None,
    category: Optional[int] = None,
    min_price: Optional[int] = None,
    max_price: Optional[int] = None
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
            if min_price:
                params["minPrice"] = min_price
            if max_price:
                params["maxPrice"] = max_price
            
            resp = await client.get(f"{settings.BACKEND_BASE_URL}/api/products", params=params)
            if resp.status_code == 200:
                data = resp.json()
                items = data.get("data", {}).get("items", [])
                return items
    except Exception as e:
        print(f"[Chatbot] Error querying backend products: {e}")
    return []

def call_gemini_ai(prompt: str, context: str, products_info: str, history_text: str = "") -> Optional[str]:
    if not settings.GEMINI_API_KEY:
        return None
    try:
        import google.generativeai as gai
        gai.configure(api_key=settings.GEMINI_API_KEY)
        model = gai.GenerativeModel("gemini-1.5-flash")
        
        system_instructions = (
            "Bạn là chuyên viên tư vấn bán hàng AI của hệ thống Laptop88 (hệ thống bán lẻ laptop uy tín tại Việt Nam).\n"
            "Tuân thủ nghiêm ngặt các quy tắc sau:\n"
            "1. Xưng hô 'em' và 'quý khách', giữ thái độ chuyên nghiệp, thân thiện, am hiểu kỹ thuật phần cứng.\n"
            "2. CHỈ tư vấn và cung cấp thông tin các sản phẩm laptop và chính sách có trong dữ liệu được cung cấp dưới đây. KHÔNG tự tạo thông tin hoặc bịa đặt giá cả/cấu hình.\n"
            "3. Nếu khách hỏi laptop Gaming: Ưu tiên phân tích card đồ họa RTX/GTX, màn hình 144Hz, tản nhiệt và FPS.\n"
            "4. Nếu khách hỏi laptop Văn phòng/Sinh viên: Ưu tiên phân tích độ mỏng nhẹ, pin, CPU tiết kiệm điện và độ bền bỉ.\n"
            "5. Định dạng câu trả lời gọn gàng, rõ ràng, có gạch đầu dòng dễ đọc trên màn hình điện thoại/máy tính.\n"
        )
        
        user_content = (
            f"{system_instructions}\n\n"
            f"--- LỊCH SỬ HỘI THOẠI TRƯỚC ĐÓ ---\n{history_text or 'Chưa có'}\n\n"
            f"--- TÀI LIỆU CHÍNH SÁCH LAPTOP88 ---\n{context or 'Chưa có'}\n\n"
            f"--- SẢN PHẨM LAPTOP THỰC TẾ TRONG HỆ THỐNG ---\n{products_info or 'Không tìm thấy'}\n\n"
            f"--- CÂU HỎI MỚI CỦA KHÁCH HÀNG ---\n{prompt}"
        )
        response = model.generate_content(user_content)
        if response and response.text:
            return response.text.strip()
    except Exception as e:
        print(f"[Chatbot] Gemini call error: {e}")
    return None

def get_or_create_conversation(session, user_id: Optional[int], session_id_str: Optional[str]) -> Optional[CuocHoiThoai]:
    """
    Quản lý cuộc hội thoại trong MySQL:
    - Nếu khách vãng lai (user_id is None): KHÔNG lưu vào CSDL, trả về None.
    - Nếu đã đăng nhập: Phải tìm đúng cuộc hội thoại thuộc về chính user_id đó.
    """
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

def _save_bot_message(conv_id: Optional[int], reply: str, products: List[ProductCard] = []):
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
                
                # Cập nhật thời gian cuộc hội thoại
                conv = session.query(CuocHoiThoai).filter(CuocHoiThoai.maCuocHoiThoai == conv_id).first()
                if conv:
                    conv.thoiGianCapNhat = datetime.now()

                session.commit()
            except Exception as e:
                print(f"[Chatbot] DB write bot reply warning: {e}")

@app.get("/api/chat/health")
async def health():
    return {
        "status": "ok",
        "service": "laptop88-chatbot",
        "has_gemini": bool(settings.GEMINI_API_KEY),
        "mysql_host": settings.MYSQL_HOST,
        "mysql_database": settings.MYSQL_DATABASE
    }

@app.get("/api/chat/history")
async def get_chat_history(sessionId: Optional[str] = Query(None), userId: Optional[int] = Query(None)):
    """
    Lấy toàn bộ lịch sử tin nhắn của cuộc trò chuyện trong MySQL để hiển thị lại trên giao diện.
    Chỉ trả về lịch sử khi người dùng đã đăng nhập (userId có giá trị).
    Khách vãng lai không lưu DB nên không có lịch sử trong CSDL.
    """
    if not userId:
        return {"success": True, "sessionId": None, "messages": []}

    with get_db_session() as session:
        if not session:
            return {"success": True, "messages": []}

        conv = None
        if sessionId:
            try:
                cid = int(sessionId)
                conv = session.query(CuocHoiThoai).filter(
                    CuocHoiThoai.maCuocHoiThoai == cid,
                    CuocHoiThoai.maKH == userId
                ).first()
            except ValueError:
                pass

        if not conv:
            conv = (
                session.query(CuocHoiThoai)
                .filter(CuocHoiThoai.maKH == userId, CuocHoiThoai.trangThai == "ACTIVE")
                .order_by(CuocHoiThoai.thoiGianCapNhat.desc())
                .first()
            )

        if not conv:
            return {"success": True, "sessionId": None, "messages": []}

        msgs = (
            session.query(TinNhan)
            .filter(TinNhan.maCuocHoiThoai == conv.maCuocHoiThoai)
            .order_by(TinNhan.thoiGianGui.asc())
            .all()
        )

        message_list = []
        for m in msgs:
            message_list.append({
                "id": str(m.maTinNhan),
                "role": "assistant" if m.vaiTro in ["bot", "assistant"] else "user",
                "content": m.noiDung,
                "products": [],
                "createdAt": m.thoiGianGui.isoformat() if m.thoiGianGui else None
            })

        return {
            "success": True,
            "sessionId": str(conv.maCuocHoiThoai),
            "conversationId": conv.maCuocHoiThoai,
            "title": conv.tieuDe,
            "messages": message_list
        }

@app.post("/api/chat/new")
async def create_new_chat(userId: Optional[int] = None):
    """
    Tạo một cuộc hội thoại mới sạch sẽ cho khách hàng trong MySQL.
    Nếu là khách vãng lai, cấp sessionId tạm thời dạng UUID, không ghi CSDL.
    """
    if not userId:
        return {"success": True, "sessionId": str(uuid.uuid4()), "conversationId": None}

    with get_db_session() as session:
        if not session:
            return {"success": True, "sessionId": str(uuid.uuid4())}

        conv = CuocHoiThoai(
            maKH=userId,
            tieuDe="Tư vấn laptop " + datetime.now().strftime("%d/%m %H:%M"),
            trangThai="ACTIVE",
            thoiGianTao=datetime.now(),
            thoiGianCapNhat=datetime.now()
        )
        session.add(conv)
        session.commit()
        return {
            "success": True,
            "sessionId": str(conv.maCuocHoiThoai),
            "conversationId": conv.maCuocHoiThoai
        }

@app.get("/api/chat/conversations")
async def get_user_conversations(userId: int):
    """
    Lấy danh sách các cuộc trò chuyện của khách hàng đã đăng nhập.
    """
    with get_db_session() as session:
        if not session:
            return {"success": True, "conversations": []}

        convs = (
            session.query(CuocHoiThoai)
            .filter(CuocHoiThoai.maKH == userId)
            .order_by(CuocHoiThoai.thoiGianCapNhat.desc())
            .limit(20)
            .all()
        )

        return {
            "success": True,
            "conversations": [
                {
                    "id": c.maCuocHoiThoai,
                    "title": c.tieuDe,
                    "status": c.trangThai,
                    "createdAt": c.thoiGianTao.isoformat() if c.thoiGianTao else None,
                    "updatedAt": c.thoiGianCapNhat.isoformat() if c.thoiGianCapNhat else None
                }
                for c in convs
            ]
        }

@app.post("/api/chat/messages", response_model=ChatResponse)
async def chat_message(req: ChatRequest):
    msg = req.message.strip()
    if not msg:
        raise HTTPException(status_code=400, detail="Vui lòng nhập câu hỏi hợp lệ")
    if len(msg) > 1000:
        raise HTTPException(status_code=400, detail="Câu hỏi vượt quá độ dài cho phép")

    # 1. Quản lý hội thoại và lưu tin nhắn người dùng trong MySQL
    # Chỉ lưu trữ vào CSDL khi người dùng ĐÃ ĐĂNG NHẬP (req.userId có giá trị).
    # Khách vãng lai (chưa đăng nhập) sẽ không lưu vào CSDL để giữ CSDL sạch sẽ.
    conv_id = None
    history_text = ""
    if req.userId:
        with get_db_session() as session:
            if session:
                try:
                    conv = get_or_create_conversation(session, req.userId, req.sessionId)
                    if conv:
                        conv_id = conv.maCuocHoiThoai
                        
                        # Lưu tin nhắn của khách hàng
                        user_msg = TinNhan(
                            maCuocHoiThoai=conv.maCuocHoiThoai,
                            vaiTro="user",
                            noiDung=msg,
                            thoiGianGui=datetime.now()
                        )
                        session.add(user_msg)
                        
                        # Lấy 5 tin nhắn gần nhất làm lịch sử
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
                    print(f"[Chatbot] DB write user message warning: {e}")

    returned_session_id = str(conv_id) if conv_id else (req.sessionId or str(uuid.uuid4()))

    # 2. Kiểm tra nghiệp vụ theo Báo cáo:
    # 2.1 Luồng rẽ nhánh: Câu hỏi liên quan đến tra cứu đơn hàng / thanh toán
    if is_order_or_account_request(msg):
        reply = (
            "Dạ trợ lý Chatbot hiện tại chỉ hỗ trợ tư vấn thông tin và cấu hình sản phẩm laptop. "
            "Để tra cứu đơn hàng hoặc hỗ trợ giao dịch thanh toán, quý khách vui lòng vào mục "
            "'Đơn hàng của tôi' trên thanh menu hoặc liên hệ hotline 024.7106.9999 để được hỗ trợ nhanh nhất ạ!"
        )
        _save_bot_message(conv_id, reply)
        return ChatResponse(success=True, sessionId=returned_session_id, conversationId=conv_id, reply=reply, products=[])

    # 2.2 Luồng rẽ nhánh: Câu hỏi không liên quan đến laptop (theo đặc tả báo cáo)
    if is_irrelevant_question(msg):
        reply = (
            "Vui lòng hỏi các câu hỏi liên quan đến thông tin laptop! "
            "Em là trợ lý AI của Laptop88, chỉ hỗ trợ tư vấn các thông tin về sản phẩm, "
            "cấu hình kỹ thuật (CPU, RAM, GPU, màn hình), giá bán laptop và chính sách của cửa hàng ạ."
        )
        _save_bot_message(conv_id, reply)
        return ChatResponse(success=True, sessionId=returned_session_id, conversationId=conv_id, reply=reply, products=[])

    # 3. Tra cứu chính sách cửa hàng (nếu có hỏi về bảo hành, đổi trả, sửa chữa)
    policy_doc = search_policy_in_files(msg)

    # 4. Phân tích ngữ nghĩa tìm kiếm laptop:
    msg_lower = msg.lower()

    category_id = None
    intent = "general"

    if any(k in msg_lower for k in ["gaming", "game", "chơi game", "choi game", "rtx", "gtx", "nitro", "loq", "tuf", "rog", "victus", "fps", "144hz"]):
        category_id = 102
        intent = "gaming"
    elif any(k in msg_lower for k in ["văn phòng", "van phong", "sinh viên", "sinh vien", "học sinh", "hoc sinh", "học tập", "hoc tap", "word", "excel", "kế toán"]):
        category_id = 103
        intent = "office"
    elif any(k in msg_lower for k in ["đồ họa", "do hoa", "thiết kế", "thiet ke", "photoshop", "premiere", "autocad", "render"]):
        category_id = 102
        intent = "graphic"
    elif any(k in msg_lower for k in ["mỏng nhẹ", "mong nhe", "di chuyển", "nhe", "nhẹ", "pin trâu", "pin trau", "sang trọng", "doanh nhân"]):
        category_id = 105
        intent = "lightweight"

    brand = None
    for b in ["Dell", "HP", "Lenovo", "MSI", "Asus", "Acer", "Macbook", "ThinkPad", "Apple", "Logitech", "Razer", "Corsair", "DareU", "Akko"]:
        if b.lower() in msg_lower:
            brand = b
            break

    min_p = None
    max_p = None
    if re.search(r"(dưới|tam|khoang|<)?\s*(15|mười lăm)\s*(triệu|tr|củ)", msg_lower):
        max_p = 15500000
    elif re.search(r"(dưới|tam|khoang|<)?\s*(17|mười bảy)\s*(triệu|tr|củ)", msg_lower):
        max_p = 17500000
    elif re.search(r"(dưới|tam|khoang|<)?\s*(20|hai mươi)\s*(triệu|tr|củ)", msg_lower):
        max_p = 20500000
    elif re.search(r"(dưới|tam|khoang|<)?\s*(25|hai lăm|hai mươi lăm)\s*(triệu|tr|củ)", msg_lower):
        min_p = 19000000
        max_p = 26500000
    elif re.search(r"(dưới|tam|khoang|<)?\s*(30|ba mươi)\s*(triệu|tr|củ)", msg_lower):
        max_p = 31000000

    # 4.1. Phân loại theo yêu cầu hiển thị sản phẩm:
    # Chỉ khi nào khách hàng có lời yêu cầu xem hoặc gợi ý máy mới đính kèm Card sản phẩm.
    # Ngược lại, nếu khách chỉ trò chuyện, hỏi thông số kỹ thuật, trao đổi hay hỏi chính sách: chỉ trò chuyện bình thường.
    policy_keywords = [
        "bảo hành", "bao hanh", "đổi trả", "doi tra", "sửa chữa", "sua chua",
        "vệ sinh", "ve sinh", "chính sách", "chinh sach", "hoàn tiền", "hoan tien", "bảo dưỡng", "bao duong"
    ]
    is_policy_query = bool(policy_doc) or any(k in msg_lower for k in policy_keywords)

    if not needs_product_cards(msg):
        gemini_reply = call_gemini_ai(msg, policy_doc or "", "", history_text)
        if gemini_reply:
            reply = gemini_reply
        elif is_policy_query:
            reply = (
                "Dạ, về chính sách của hệ thống Laptop88:\n"
                "• Bảo hành chính hãng từ 12 - 24 tháng theo tiêu chuẩn nhà sản xuất.\n"
                "• Đổi mới 100% trong 15 ngày đầu nếu máy phát sinh lỗi phần cứng do nhà sản xuất.\n"
                "• Miễn phí vệ sinh máy, tra keo tản nhiệt và cài đặt phần mềm trọn đời máy tại hệ thống Bệnh Viện Công Nghệ 88.\n"
                "Quý khách có thể mang máy qua bất kỳ cơ sở nào của Laptop88 hoặc liên hệ hotline 024.7106.9999 để được hỗ trợ ạ!"
            )
        elif intent == "gaming":
            reply = (
                "Dạ đối với laptop gaming, điều quan trọng nhất là card đồ họa rời (NVIDIA GeForce RTX), "
                "hệ thống tản nhiệt kép và màn hình tần số quét 144Hz giúp chơi mượt mọi tựa game. "
                "Quý khách có muốn em gợi ý các mẫu máy gaming nổi bật theo tầm ngân sách cụ thể không ạ?"
            )
        elif intent in ["office", "student"]:
            reply = (
                "Dạ đối với nhu cầu học tập và văn phòng, quý khách nên ưu tiên thiết kế mỏng nhẹ, bàn phím gõ êm, "
                "RAM tối thiểu 8GB - 16GB và thời lượng pin bền bỉ để thuận tiện mang theo. "
                "Quý khách có muốn em gợi ý một số mẫu máy văn phòng giá tốt để tham khảo không ạ?"
            )
        elif intent == "graphic":
            reply = (
                "Dạ đối với nhu cầu thiết kế đồ họa và dựng video, máy cần màn hình chuẩn màu sắc nét, "
                "vi xử lý mạnh mẽ và card đồ họa chuyên dụng để render mượt mà. "
                "Quý khách có muốn em gợi ý các mẫu laptop đồ họa phù hợp ngân sách không ạ?"
            )
        elif intent == "lightweight":
            reply = (
                "Dạ đối với tiêu chí mỏng nhẹ, sang trọng và hay di chuyển, quý khách nên chọn các dòng máy trọng lượng "
                "dưới 1.5kg, viền siêu mỏng và pin bền bỉ. Quý khách có muốn em gợi ý các mẫu máy mỏng nhẹ đang được ưa chuộng không ạ?"
            )
        elif brand:
            reply = (
                f"Dạ thương hiệu {brand} tại Laptop88 luôn có sẵn nhiều dòng máy chính hãng với độ bền cao và bảo hành uy tín. "
                f"Quý khách có muốn em gợi ý một số mẫu {brand} bán chạy nhất hiện nay không ạ?"
            )
        else:
            reply = (
                "Dạ em là trợ lý tư vấn công nghệ của Laptop88. Quý khách có thể trao đổi về kinh nghiệm chọn máy, "
                "giải đáp thông số kỹ thuật (CPU, RAM, GPU), chính sách bảo hành hoặc yêu cầu em gợi ý máy theo ngân sách nhé ạ!"
            )

        _save_bot_message(conv_id, reply, [])
        return ChatResponse(
            success=True,
            sessionId=returned_session_id,
            conversationId=conv_id,
            reply=reply,
            products=[]
        )

    # 5. Truy vấn sản phẩm từ Backend
    items = []
    if category_id:
        items = await query_backend_products(category=category_id, brand=brand, min_price=min_p, max_price=max_p)
        if not items:
            items = await query_backend_products(category=category_id, brand=brand)
        if not items:
            items = await query_backend_products(category=category_id)
    else:
        items = await query_backend_products(brand=brand, min_price=min_p, max_price=max_p)
        if not items and brand:
            items = await query_backend_products(brand=brand)

    if not items:
        items = await query_backend_products()

    # 6. Định dạng thẻ sản phẩm gợi ý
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

    # 7. Tạo câu trả lời thông minh
    prod_text = "\n".join([f"- {p.name}: {p.price:,} VNĐ ({p.specs})" for p in products_cards])
    gemini_reply = call_gemini_ai(msg, policy_doc or "", prod_text, history_text)

    if gemini_reply:
        reply = gemini_reply
    elif policy_doc and any(w in msg_lower for w in ["bảo hành", "đổi trả", "sửa chữa", "vệ sinh"]):
        reply = (
            "Dạ, về chính sách của hệ thống Laptop88:\n"
            "• Bảo hành chính hãng từ 12 - 24 tháng theo tiêu chuẩn nhà sản xuất.\n"
            "• Đổi mới 100% trong 15 ngày đầu nếu máy phát sinh lỗi phần cứng do nhà sản xuất.\n"
            "• Miễn phí vệ sinh máy, tra keo tản nhiệt và cài đặt phần mềm trọn đời máy tại hệ thống Bệnh Viện Công Nghệ 88.\n"
            "Quý khách có thể mang máy qua bất kỳ cơ sở nào của Laptop88 hoặc liên hệ hotline 024.7106.9999 để được hỗ trợ ạ!"
        )
    elif intent == "gaming":
        reply = (
            "Dạ, với nhu cầu chơi game mượt mà và làm đồ họa, Laptop88 xin tư vấn các dòng laptop Gaming chuyên dụng "
            "được trang bị card đồ họa rời NVIDIA GeForce RTX, màn hình tần số quét cao 144Hz và hệ thống tản nhiệt kép tối ưu chiến tốt mọi tựa game hiện nay:"
        )
    elif intent in ["office", "student"]:
        reply = (
            "Dạ, với nhu cầu học tập và làm việc văn phòng, Laptop88 xin giới thiệu các mẫu máy thiết kế thanh lịch, "
            "mỏng nhẹ, pin bền bỉ, bàn phím gõ êm và vi xử lý thế hệ mới tiết kiệm điện năng:"
        )
    elif intent == "graphic":
        reply = (
            "Dạ, với nhu cầu thiết kế đồ họa, dựng video và render hình ảnh, Laptop88 gợi ý cho quý khách các dòng máy "
            "sở hữu cấu hình mạnh mẽ, màn hình sắc nét và card đồ họa chuyên dụng dưới đây:"
        )
    elif intent == "lightweight":
        reply = (
            "Dạ, với tiêu chí mỏng nhẹ, sang trọng và thuận tiện mang theo khi di chuyển, Laptop88 gợi ý cho quý khách các dòng máy "
            "có trọng lượng nhẹ, viền màn hình siêu mỏng và thời lượng pin ấn tượng:"
        )
    elif brand:
        reply = f"Dạ Laptop88 xin giới thiệu các dòng laptop {brand} chính hãng bán chạy nhất hiện nay với cấu hình tối ưu và bảo hành uy tín:"
    else:
        reply = f"Dạ, theo nhu cầu của quý khách, Laptop88 xin gợi ý {len(products_cards)} mẫu máy cấu hình chuẩn, giá tốt nhất hiện tại:"

    # 8. Lưu câu trả lời của Bot vào MySQL (kèm JSON sản phẩm gợi ý)
    _save_bot_message(conv_id, reply, products_cards)

    return ChatResponse(
        success=True,
        sessionId=returned_session_id,
        conversationId=conv_id,
        reply=reply,
        products=products_cards
    )
