from typing import List, Optional, Dict
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from pydantic import BaseModel, HttpUrl
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select
import requests
from bs4 import BeautifulSoup

from app.database.session import get_session
from app.models.user import User
from app.models.classification import Classification
from app.models.feedback import Feedback
from app.core.deps import get_current_user
from app.ml.predictor import news_classifier
from app.services.trainer import train_model
import asyncio

router = APIRouter()

class ClassifyRequest(BaseModel):
    text: Optional[str] = None
    url: Optional[HttpUrl] = None

class LabelScore(BaseModel):
    label: str
    score: float

class ClassifyResponse(BaseModel):
    id: int
    top_label: str
    top_score: float
    all_labels: List[LabelScore]
    preview: str

class FeedbackRequest(BaseModel):
    classification_id: int
    true_label: str

@router.get("/labels", response_model=List[str])
async def get_labels(current_user: User = Depends(get_current_user)):
    # Return the labels supported by the model
    # For zero-shot, these are fixed.
    return ["politics", "sports", "business", "technology", "entertainment", "health", "world"]

@router.post("/classify", response_model=ClassifyResponse)
async def classify(
    request: ClassifyRequest, 
    session: AsyncSession = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    if not request.text and not request.url:
        raise HTTPException(status_code=400, detail="Either text or url must be provided")
    
    input_text = request.text
    source = "text"
    
    if request.url:
        source = "url"
        try:
            # Simple fetching logic
            resp = requests.get(str(request.url), timeout=10)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.content, "html.parser")
            # Extract text from paragraphs
            paragraphs = soup.find_all('p')
            input_text = " ".join([p.get_text() for p in paragraphs])
            # Limit text length for classification if needed, but let's keep it reasonable
            if not input_text:
                raise HTTPException(status_code=400, detail="Could not extract text from URL")
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error fetching URL: {str(e)}")

    # Truncate for model if too long (DistilBERT limit is 512 tokens, usually ~2000 chars)
    # Pipeline handles truncation usually, but good to be safe.
    # We'll let the pipeline handle it or truncate to first 2000 chars for speed.
    text_to_classify = input_text[:2000]
    
    # Predict
    results = news_classifier.predict(text_to_classify)
    if not results:
        raise HTTPException(status_code=500, detail="Model failed to predict")
    
    # Results is a list of dicts: [{'label': 'politics', 'score': 0.9}, ...]
    # Sort by score desc
    sorted_results = sorted(results, key=lambda x: x['score'], reverse=True)
    top_result = sorted_results[0]
    
    # Save to DB
    classification = Classification(
        text=input_text, # Store full text or truncated? Let's store full text but maybe limit it for DB size? Postgres TEXT is fine.
        source=source,
        predicted_label=top_result['label'],
        scores=sorted_results,
        user_id=current_user.id
    )
    session.add(classification)
    await session.commit()
    await session.refresh(classification)
    
    return ClassifyResponse(
        id=classification.id,
        top_label=top_result['label'],
        top_score=top_result['score'],
        all_labels=[LabelScore(**r) for r in sorted_results],
        preview=input_text[:300]
    )

@router.post("/feedback")
async def submit_feedback(
    feedback_in: FeedbackRequest,
    session: AsyncSession = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    # Check if classification exists
    result = await session.execute(select(Classification).where(Classification.id == feedback_in.classification_id))
    classification = result.scalars().first()
    if not classification:
        raise HTTPException(status_code=404, detail="Classification not found")
        
    feedback = Feedback(
        classification_id=feedback_in.classification_id,
        true_label=feedback_in.true_label,
        user_id=current_user.id
    )
    session.add(feedback)
    await session.commit()
    return {"status": "feedback saved"}

@router.post("/retrain")
async def retrain_model(
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user)
):
    # Trigger retraining in background
    background_tasks.add_task(run_retraining_task)
    return {"status": "retraining started in background"}

async def run_retraining_task():
    await train_model()
    news_classifier.reload_model()
