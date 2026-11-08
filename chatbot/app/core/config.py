import os
from dotenv import load_dotenv

load_dotenv()

try:
    from pydantic_settings import BaseSettings
    class Settings(BaseSettings):
        BACKEND_BASE_URL: str = os.getenv("BACKEND_BASE_URL", "http://localhost:8080")
        GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
        POSTGRES_HOST: str = os.getenv("POSTGRES_HOST", "localhost")
        POSTGRES_PORT: int = int(os.getenv("POSTGRES_PORT", "5432"))
        POSTGRES_DB: str = os.getenv("POSTGRES_DB", "chatbot_db")
        POSTGRES_USER: str = os.getenv("POSTGRES_USER", "laptop88_user")
        POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "laptop88_pg_pass")

        class Config:
            env_file = ".env"
            extra = "allow"
except ImportError:
    from pydantic import BaseModel
    class Settings(BaseModel):
        BACKEND_BASE_URL: str = os.getenv("BACKEND_BASE_URL", "http://localhost:8080")
        GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
        POSTGRES_HOST: str = os.getenv("POSTGRES_HOST", "localhost")
        POSTGRES_PORT: int = int(os.getenv("POSTGRES_PORT", "5432"))
        POSTGRES_DB: str = os.getenv("POSTGRES_DB", "chatbot_db")
        POSTGRES_USER: str = os.getenv("POSTGRES_USER", "laptop88_user")
        POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "laptop88_pg_pass")

settings = Settings()
