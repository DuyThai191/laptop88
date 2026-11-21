import os
from datetime import datetime
from contextlib import contextmanager
from sqlalchemy import create_engine, Column, BigInteger, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from app.core.config import settings

Base = declarative_base()

class CuocHoiThoai(Base):
    __tablename__ = "CuocHoiThoai"

    maCuocHoiThoai = Column(BigInteger, primary_key=True, autoincrement=True)
    maKH = Column(BigInteger, nullable=True, index=True)
    tieuDe = Column(String(255), default="Tư vấn sản phẩm laptop")
    trangThai = Column(String(50), default="ACTIVE")
    thoiGianTao = Column(DateTime, default=datetime.utcnow)
    thoiGianCapNhat = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    tinNhans = relationship("TinNhan", back_populates="cuocHoiThoai", cascade="all, delete-orphan", order_by="TinNhan.thoiGianGui")

class TinNhan(Base):
    __tablename__ = "TinNhan"

    maTinNhan = Column(BigInteger, primary_key=True, autoincrement=True)
    maCuocHoiThoai = Column(BigInteger, ForeignKey("CuocHoiThoai.maCuocHoiThoai", ondelete="CASCADE"), nullable=False, index=True)
    vaiTro = Column(String(20), nullable=False) # 'user' | 'bot'
    noiDung = Column(Text, nullable=False)
    thoiGianGui = Column(DateTime, default=datetime.utcnow)

    cuocHoiThoai = relationship("CuocHoiThoai", back_populates="tinNhans")

# Database Engine
engine = None
SessionLocal = None

def get_engine():
    global engine, SessionLocal
    if engine is None:
        try:
            engine = create_engine(
                settings.database_url,
                pool_pre_ping=True,
                pool_recycle=3600,
                echo=False
            )
            SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        except Exception as e:
            print(f"[Chatbot DB] Engine initialization warning: {e}")
    return engine

def init_db():
    try:
        eng = get_engine()
        if eng:
            Base.metadata.create_all(bind=eng)
            print("[Chatbot DB] Successfully initialized CuocHoiThoai and TinNhan tables in MySQL.")
    except Exception as e:
        print(f"[Chatbot DB] Database connection/init skipped: {e}")

@contextmanager
def get_db_session():
    get_engine()
    if SessionLocal is None:
        yield None
        return
    session = SessionLocal()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
