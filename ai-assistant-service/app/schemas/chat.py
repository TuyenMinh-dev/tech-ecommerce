from typing import Any
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    """Dữ liệu đầu vào khi người dùng gửi câu hỏi tới Chatbot."""

    message: str = Field(..., min_length=1, description="Câu hỏi tư vấn của khách hàng")
    budget: int | None = Field(
        default=None,
        description="Ngân sách tùy chọn (VNĐ). Nếu bỏ trống, AI sẽ tự bóc tách từ câu hỏi.",
    )
    purpose: str | None = Field(
        default=None,
        description="Mục đích sử dụng tùy chọn (gaming, design_ai, office).",
    )


class ProductRecommendation(BaseModel):
    """Thông tin một linh kiện được AI lựa chọn trong cấu hình đề xuất."""

    sku: str | None = None
    name: str
    category: str
    brand: str | None = None
    price: int
    reason: str
    specs: dict[str, Any] = Field(default_factory=dict)


class RagCitation(BaseModel):
    """Nguồn trích dẫn kiến thức được truy xuất từ Vector Knowledge Base."""

    source: str
    section: str
    score: float
    excerpt: str


class ChatResponse(BaseModel):
    """Phản hồi có cấu trúc đầy đủ từ dịch vụ AI Assistant."""

    reply: str
    parsed_budget: int | None = None
    detected_purpose: str
    total_price: int
    remaining_budget: int | None = None
    compatibility_checks: list[str] = Field(default_factory=list)
    recommended_products: list[ProductRecommendation] = Field(default_factory=list)
    rag_citations: list[RagCitation] = Field(default_factory=list)
    is_fallback: bool
    llm_provider: str
