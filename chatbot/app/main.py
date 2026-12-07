import uuid
from typing import Optional, List
from datetime import datetime
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.core.config import settings
from app.db import init_db, get_db_session, CuocHoiThoai, TinNhan
from app.chat_service import (
    ChatRequest,
    ChatResponse,
    ProductCard,
    execute_chat_use_case
)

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

class NewChatRequest(BaseModel):
    userId: Optional[int] = None

@app.post("/api/chat/new")
async def create_new_chat(
    userId: Optional[int] = Query(None),
    body: Optional[NewChatRequest] = Body(None)
):
    """
    Tạo một cuộc hội thoại mới sạch sẽ cho khách hàng trong MySQL.
    Hỗ trợ cả JSON body { userId } (từ ChatWidget) lẫn query param ?userId=.
    Nếu là khách vãng lai, cấp sessionId tạm thời dạng UUID, không ghi CSDL.
    """
    resolved_user_id = userId if userId is not None else (body.userId if body else None)
    if not resolved_user_id:
        return {"success": True, "sessionId": str(uuid.uuid4()), "conversationId": None}

    with get_db_session() as session:
        if not session:
            return {"success": True, "sessionId": str(uuid.uuid4())}

        conv = CuocHoiThoai(
            maKH=resolved_user_id,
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
    """
    Tiếp nhận tin nhắn tư vấn và chuyển tiếp sang ChatService xử lý.
    """
    return await execute_chat_use_case(req)
