import os
import uuid
from typing import List, Optional
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from app.core.config import settings

app = FastAPI(title="Laptop88 Chatbot AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    sessionId: Optional[str] = None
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
    reply: str
    products: List[ProductCard] = []

# Đọc tài liệu chính sách bảo hành, đổi trả, sửa chữa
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
                    if any(k in query_lower for k in ["bảo hành", "bảo dưỡng", "sửa chữa", "đổi trả", "hoàn tiền", "giao hàng"]):
                        return content[:1500]
            except Exception:
                pass
    return None

async def query_backend_products(q: Optional[str] = None, brand: Optional[str] = None, max_price: Optional[int] = None) -> List[dict]:
    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            params = {}
            if q:
                params["q"] = q
            if brand:
                params["brand"] = brand
            if max_price:
                params["maxPrice"] = max_price
            
            resp = await client.get(f"{settings.BACKEND_BASE_URL}/api/products", params=params)
            if resp.status_code == 200:
                data = resp.json()
                items = data.get("data", {}).get("items", [])
                return items
    except Exception:
        pass
    return []

def call_gemini_ai(prompt: str, context: str, products_info: str) -> Optional[str]:
    if not settings.GEMINI_API_KEY:
        return None
    try:
        import google.generativeai as gai
        gai.configure(api_key=settings.GEMINI_API_KEY)
        model = gai.GenerativeModel("gemini-1.5-flash")
        
        system_instructions = (
            "Bạn là chuyên viên tư vấn bán hàng AI của hệ thống Laptop88 (hệ thống bán lẻ laptop uy tín tại Việt Nam).\n"
            "Quy tắc ứng xử:\n"
            "- Xưng hô 'em' và 'quý khách', giọng điệu chuyên nghiệp, am hiểu kỹ thuật và thân thiện.\n"
            "- Trả lời ngắn gọn, đi thẳng vào trọng tâm cấu hình (CPU, RAM, card đồ họa, màn hình) và giá bán.\n"
            "- Không bịa đặt thông tin không có trong tài liệu chính sách hoặc danh sách sản phẩm.\n"
        )
        
        user_content = f"{system_instructions}\n\nTài liệu chính sách (nếu có):\n{context}\n\nSản phẩm hiện có tại Laptop88:\n{products_info}\n\nKhách hàng hỏi: {prompt}"
        response = model.generate_content(user_content)
        if response and response.text:
            return response.text.strip()
    except Exception:
        pass
    return None

@app.get("/api/chat/health")
async def health():
    return {"status": "ok", "service": "laptop88-chatbot", "has_gemini": bool(settings.GEMINI_API_KEY)}

@app.post("/api/chat/messages", response_model=ChatResponse)
async def chat_message(req: ChatRequest):
    sess_id = req.sessionId or str(uuid.uuid4())
    msg = req.message.strip()
    if not msg:
        raise HTTPException(status_code=400, detail="Nội dung tin nhắn không được để trống")

    # 1. Tra cứu chính sách cửa hàng
    policy_doc = search_policy_in_files(msg)
    
    # 2. Nhận diện thương hiệu & phân khúc giá
    brand = None
    for b in ["Dell", "HP", "Lenovo", "MSI", "Asus", "Acer"]:
        if b.lower() in msg.lower():
            brand = b
            break

    max_p = None
    if "15 triệu" in msg.lower() or "dưới 15" in msg.lower():
        max_p = 15000000
    elif "20 triệu" in msg.lower() or "dưới 20" in msg.lower():
        max_p = 20000000
    elif "25 triệu" in msg.lower() or "dưới 25" in msg.lower():
        max_p = 25000000

    items = await query_backend_products(q=msg if not brand else None, brand=brand, max_price=max_p)

    # 3. Tạo danh sách thẻ sản phẩm
    products_cards: List[ProductCard] = []
    if items:
        for p in items[:3]:
            specs_summary = ""
            if isinstance(p.get("specs"), dict):
                cpu = p["specs"].get("CPU", "")
                ram = p["specs"].get("RAM", "")
                specs_summary = f"{cpu} | {ram}".strip(" |")
            products_cards.append(
                ProductCard(
                    id=p["id"],
                    name=p["name"],
                    slug=p["slug"],
                    price=int(p["price"]),
                    specs=specs_summary,
                    imageUrl=p["images"][0] if p.get("images") else None
                )
            )

    # 4. Gọi Gemini AI nếu có cấu hình API Key
    gemini_reply = None
    if settings.GEMINI_API_KEY:
        prod_text = "\n".join([f"- {p.name}: {p.price:,} VNĐ ({p.specs})" for p in products_cards])
        gemini_reply = call_gemini_ai(msg, policy_doc or "", prod_text)

    if gemini_reply:
        reply = gemini_reply
    elif policy_doc and any(w in msg.lower() for w in ["bảo hành", "đổi trả", "sửa chữa", "vệ sinh"]):
        reply = (
            "Dạ, về chính sách của hệ thống Laptop88:\n"
            "• Bảo hành chính hãng từ 12 - 24 tháng theo tiêu chuẩn nhà sản xuất.\n"
            "• Đổi mới 100% trong 15 ngày đầu nếu máy phát sinh lỗi phần cứng do nhà sản xuất.\n"
            "• Miễn phí vệ sinh máy, tra keo tản nhiệt và cài đặt phần mềm trọn đời máy tại hệ thống Bệnh Viện Công Nghệ 88.\n"
            "Quý khách có thể mang máy qua bất kỳ cơ sở nào của Laptop88 hoặc liên hệ hotline 024.7106.9999 để được hỗ trợ ạ!"
        )
    elif products_cards:
        reply = f"Dạ, theo nhu cầu của quý khách, Laptop88 xin gợi ý {len(products_cards)} mẫu máy cấu hình chuẩn, giá tốt nhất hiện tại:"
    else:
        if "gaming" in msg.lower():
            reply = "Dạ, với nhu cầu chơi game, Laptop88 gợi ý dòng Lenovo LOQ hoặc Acer Nitro V trang bị card đồ họa RTX rời, màn hình 144Hz tản nhiệt mát mẻ:"
            products_cards = [
                ProductCard(
                    id=4,
                    name="Lenovo LOQ 15IRH11E (Core i5 205H | RAM 8GB | RTX 3050)",
                    slug="lenovo-loq-15irh11e",
                    price=25990000,
                    specs="RTX 3050 | 144Hz"
                )
            ]
        elif "sinh viên" in msg.lower() or "văn phòng" in msg.lower():
            reply = "Dạ, với nhu cầu học tập và văn phòng mỏng nhẹ, quý khách tham khảo 2 mẫu bán chạy nhất phân khúc dưới đây ạ:"
            products_cards = [
                ProductCard(
                    id=1,
                    name="Dell 15 DC15250 53158LK (Core i5-1334U | RAM 8GB | SSD 512GB)",
                    slug="dell-15-dc15250-53158lk",
                    price=16990000,
                    specs="Intel Core i5 | 15.6 inch FHD"
                ),
                ProductCard(
                    id=2,
                    name="HP 15-FD2050WM (Ultra 5 225U | RAM 8GB | SSD 512GB)",
                    slug="hp-15-fd2050wm",
                    price=16990000,
                    specs="Intel Ultra 5 | 15.6 inch FHD"
                )
            ]
        else:
            reply = "Dạ Laptop88 có đầy đủ các dòng máy chính hãng từ Dell, HP, Lenovo, Asus, MSI với chế độ bảo hành 12-24 tháng. Quý khách dự định chi ngân sách khoảng bao nhiêu triệu để em lọc cấu hình chuẩn nhất ạ?"

    return ChatResponse(
        success=True,
        sessionId=sess_id,
        reply=reply,
        products=products_cards
    )
