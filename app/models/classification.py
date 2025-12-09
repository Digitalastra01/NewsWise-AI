from typing import Optional, List, Dict
from datetime import datetime
from sqlmodel import Field, SQLModel, JSON

class Classification(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    text: str
    source: str  # "text" or "url"
    predicted_label: str
    scores: List[Dict[str, float]] = Field(sa_type=JSON)
    user_id: Optional[int] = Field(default=None, foreign_key="user.id")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
