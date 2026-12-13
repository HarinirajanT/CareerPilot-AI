from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "CareerPilot AI"
    APP_VERSION: str = "0.2.0"
    API_PREFIX: str = "/api/v1"
    DEBUG: bool = False

    DATABASE_URL: str = "sqlite:///careerpilot.db"
    SECRET_KEY: str = Field(min_length=32)
    TOKEN_HOURS: int = 24 * 7
    SIGNUP_CODE: str = ""  # empty = anyone can register
    FRONTEND_ORIGINS: str = "http://localhost:3000"

    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "openai/gpt-oss-120b"
    DAILY_AI_LIMIT: int = 20  # AI actions per user per day
    MAX_FILE_SIZE: int = 5 * 1024 * 1024

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
