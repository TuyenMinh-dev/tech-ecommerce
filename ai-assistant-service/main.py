from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from app.api.chat import router as chat_router

app = FastAPI(
    title="Tech Ecommerce - AI Assistant Service (Hybrid RAG)",
    description="Microservice tư vấn cấu hình PC thông minh kết hợp Logic tương thích phần cứng và RAG.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Gắn router nghiệp vụ AI (/api/ai/health, /api/ai/chat)
app.include_router(chat_router)


@app.get("/")
def home():
    return {
        "message": "Xin chào! Tôi là AI Assistant của bạn! Tôi có thể giúp gì cho bạn?"
    }


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8085)
