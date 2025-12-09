import asyncio
from app.services.trainer import train_model

if __name__ == "__main__":
    asyncio.run(train_model())
