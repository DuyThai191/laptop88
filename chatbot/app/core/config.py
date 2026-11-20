import os
from dotenv import load_dotenv

load_dotenv()

try:
    from pydantic_settings import BaseSettings
    class Settings(BaseSettings):
        BACKEND_BASE_URL: str = os.getenv("BACKEND_BASE_URL", "http://localhost:8080")
        GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
        
        # MySQL Configuration (Shared DB with Spring Boot)
        MYSQL_HOST: str = os.getenv("MYSQL_HOST", "localhost")
        MYSQL_PORT: int = int(os.getenv("MYSQL_PORT", "3307"))
        MYSQL_DATABASE: str = os.getenv("MYSQL_DATABASE", "laptop88_db")
        MYSQL_USER: str = os.getenv("MYSQL_USER", "laptop88_user")
        MYSQL_PASSWORD: str = os.getenv("MYSQL_PASSWORD", "laptop88_db_pass")

        @property
        def database_url(self) -> str:
            return (
                f"mysql+mysqlconnector://{self.MYSQL_USER}:{self.MYSQL_PASSWORD}"
                f"@{self.MYSQL_HOST}:{self.MYSQL_PORT}/{self.MYSQL_DATABASE}?charset=utf8mb4"
            )

        class Config:
            env_file = ".env"
            extra = "allow"
except ImportError:
    from pydantic import BaseModel
    class Settings(BaseModel):
        BACKEND_BASE_URL: str = os.getenv("BACKEND_BASE_URL", "http://localhost:8080")
        GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
        
        # MySQL Configuration
        MYSQL_HOST: str = os.getenv("MYSQL_HOST", "localhost")
        MYSQL_PORT: int = int(os.getenv("MYSQL_PORT", "3307"))
        MYSQL_DATABASE: str = os.getenv("MYSQL_DATABASE", "laptop88_db")
        MYSQL_USER: str = os.getenv("MYSQL_USER", "laptop88_user")
        MYSQL_PASSWORD: str = os.getenv("MYSQL_PASSWORD", "laptop88_db_pass")

        @property
        def database_url(self) -> str:
            return (
                f"mysql+mysqlconnector://{self.MYSQL_USER}:{self.MYSQL_PASSWORD}"
                f"@{self.MYSQL_HOST}:{self.MYSQL_PORT}/{self.MYSQL_DATABASE}?charset=utf8mb4"
            )

settings = Settings()
