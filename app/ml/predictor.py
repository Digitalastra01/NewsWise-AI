import os
from typing import List, Dict
from transformers import pipeline
from app.core.config import settings

class NewsClassifier:
    def __init__(self):
        self.model_name = settings.MODEL_NAME
        self.classifier = None
        # self.load_model() # Removed as per instruction

        try:
            # check if model exists locally in 'models/current_model'
            local_model_path = os.path.join("models", "current_model")
            if os.path.exists(local_model_path):
                print(f"Loading local model from {local_model_path}")
                self.classifier = pipeline("text-classification", model=local_model_path, tokenizer=local_model_path, top_k=None)
                self.is_zero_shot = False
            else:
                print("Loading default zero-shot model for initial capability")
                self.classifier = pipeline("zero-shot-classification", model="valhalla/distilbart-mnli-12-3")
                self.is_zero_shot = True
        except Exception as e:
            print(f"Error loading model: {e}")
            self.classifier = None
            self.is_zero_shot = False

    def reload_model(self):
        self.__init__()


    # load_model method removed as its logic is now in __init__

    def predict(self, text: str):
        if not self.classifier:
            return None # Changed from []
        
        candidate_labels = ["politics", "sports", "business", "technology", "entertainment", "health", "world"]
        
        if self.is_zero_shot:
            result = self.classifier(text, candidate_labels)
            # result is {'sequence': ..., 'labels': [...], 'scores': [...]}
            # Normalize to list of dicts
            labels = result['labels']
            scores = result['scores']
            return [{"label": l, "score": s} for l, s in zip(labels, scores)]
        else:
            # Standard classification
            # Output is [{'label': 'LABEL_0', 'score': 0.9}, ...]
            # We need to map labels if they are generic LABEL_0 etc.
            # Assuming the trained model will have config.id2label set correctly.
            return self.classifier(text)[0]


news_classifier = NewsClassifier()
