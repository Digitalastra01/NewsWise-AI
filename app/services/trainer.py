import os
import torch
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession
from transformers import DistilBertTokenizerFast, DistilBertForSequenceClassification, Trainer, TrainingArguments
from torch.utils.data import Dataset
from app.database.session import engine
from app.models.classification import Classification
from app.models.feedback import Feedback
from app.core.config import settings

class NewsDataset(Dataset):
    def __init__(self, encodings, labels):
        self.encodings = encodings
        self.labels = labels

    def __getitem__(self, idx):
        item = {key: torch.tensor(val[idx]) for key, val in self.encodings.items()}
        item['labels'] = torch.tensor(self.labels[idx])
        return item

    def __len__(self):
        return len(self.labels)

async def train_model():
    print("Starting model retraining...")
    
    # 1. Fetch data from DB
    async with AsyncSession(engine) as session:
        # Get all feedback (corrected labels)
        result = await session.execute(select(Feedback, Classification).join(Classification))
        feedbacks = result.all()
        
        # Also get high-confidence predictions if needed, but for now let's stick to feedback + initial data if we had any.
        # Since we don't have initial data loaded in DB, we rely on feedback or we should load a dataset.
        # For this implementation, we will assume we learn from feedback.
        
        texts = []
        labels = []
        
        label_map = {
            "politics": 0, "sports": 1, "business": 2, "technology": 3, 
            "entertainment": 4, "health": 5, "world": 6
        }
        
        for fb, cls in feedbacks:
            if fb.true_label in label_map:
                texts.append(cls.text)
                labels.append(label_map[fb.true_label])
                
    if len(texts) < 10:
        print("Not enough data to retrain (need at least 10 samples).")
        return

    print(f"Training on {len(texts)} samples.")

    # 2. Prepare Model and Tokenizer
    model_name = "distilbert-base-uncased" # Base model to fine-tune
    # Or load current model if we want incremental learning (careful with catastrophic forgetting)
    # Let's load the base model to ensure clean retraining on the accumulated dataset.
    
    tokenizer = DistilBertTokenizerFast.from_pretrained(model_name)
    model = DistilBertForSequenceClassification.from_pretrained(model_name, num_labels=len(label_map))

    train_encodings = tokenizer(texts, truncation=True, padding=True, max_length=512)
    train_dataset = NewsDataset(train_encodings, labels)

    # 3. Train
    training_args = TrainingArguments(
        output_dir='./results',          # output directory
        num_train_epochs=3,              # total number of training epochs
        per_device_train_batch_size=8,  # batch size per device during training
        warmup_steps=10,                 # number of warmup steps for learning rate scheduler
        weight_decay=0.01,               # strength of weight decay
        logging_dir='./logs',            # directory for storing logs
        logging_steps=10,
        save_total_limit=1,
    )

    trainer = Trainer(
        model=model,                         # the instantiated 🤗 Transformers model to be trained
        args=training_args,                  # training arguments, defined above
        train_dataset=train_dataset,         # training dataset
    )

    trainer.train()

    # 4. Save Model
    save_path = os.path.join("models", "current_model")
    model.save_pretrained(save_path)
    tokenizer.save_pretrained(save_path)
    
    print(f"Model saved to {save_path}")
