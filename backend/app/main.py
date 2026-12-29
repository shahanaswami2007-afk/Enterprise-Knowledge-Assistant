from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.documents import router as documents_router
from app.routes.chat import router as chat_router
from app.database.connection import test_connection


app = FastAPI(
    title="Enterprise Knowledge Assistant",
    description="AI-powered enterprise knowledge and support system",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(
    documents_router,
    prefix="/api/documents",
    tags=["Documents"]
)

app.include_router(
    chat_router,
    prefix="/api/chat",
    tags=["Chat"]
)


@app.get("/")
def home():
    return {
        "message": "Enterprise Knowledge Assistant API is running"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "Enterprise Knowledge Assistant"
    }


@app.get("/api/database-test")
def database_test():
    try:
        test_connection()

        return {
            "status": "success",
            "message": "MongoDB connected successfully!"
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }