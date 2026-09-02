from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.database import Base, engine
from backend.api import router


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Phoenix AI",
    version="0.1.0",
    description=(
        "Phoenix AI is an e-commerce economic intelligence assistant. "
        "It analyzes business and market data and provides recommendations. "
        "All purchases and sales remain under human control."
    ),
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://phoenix-ai-or3b.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(router, prefix="/api")


@app.get("/")
def root():
    return {
        "name": "Phoenix AI",
        "version": "0.1.0",
        "status": "online",
        "mode": "READ_ONLY",
        "message": "Phoenix observes, analyzes and recommends. You decide.",
    }
