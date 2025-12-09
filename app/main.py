from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import auth, classifier
from app.database.session import init_db

app = FastAPI(title="NewsWise AI", description="AI-powered News Article Topic Classifier")

# CORS
origins = [
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def on_startup():
    await init_db()

@app.get("/health")
def health_check():
    return {"status": "ok"}

app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(classifier.router, tags=["Classifier"])
