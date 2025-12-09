import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    MODEL_NAME: str = "distilbert-base-uncased-finetuned-sst-2-english"

    class Config:
        env_file = ".env"

settings = Settings()
