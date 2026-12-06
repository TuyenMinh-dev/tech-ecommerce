import os
from fastapi import APIRouter

from app.schemas.chat import ChatRequest, ChatResponse, ProductRecommendation, RagCitation
from app.services.catalog_client import lay_danh_sach_linh_kien
from app.services.knowledge_rag import KnowledgeBaseRAG
from app.services.llm_advisor import generate_advice
from app.services.pc_builder import (
    build_compatible_pc,
    detect_purpose,
    find_relevant_products,
    is_build_pc_intent,
    parse_budget,
)

router = APIRouter(prefix="/api/ai", tags=["AI Assistant"])

# Khởi tạo Vector Knowledge Base một lần khi service bật lên
knowledge_rag = KnowledgeBaseRAG()


@router.get("/health")
def health_check():
    """Kiểm tra trạng thái dịch vụ AI và số lượng đoạn kiến thức RAG đã nạp."""
    llm_mode = "gemini" if os.getenv("GEMINI_API_KEY", "").strip() else "local-grounded-rag"
    return {
        "status": "UP",
        "service": "ai-assistant-service",
        "knowledge_chunks": len(knowledge_rag.chunks),
        "llm_mode": llm_mode,
    }


@router.post("/reload-knowledge")
def reload_knowledge():
    """Nạp lại Cẩm nang kiến thức RAG khi file tài liệu được cập nhật."""
    total_chunks = knowledge_rag.reload()
    return {
        "status": "RELOADED",
        "knowledge_chunks": total_chunks,
    }


@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    """Endpoint chính: tiếp nhận câu hỏi, chạy Hybrid RAG và tư vấn cấu hình PC tương thích."""
    # 1. Phân tích ý định, ngân sách và mục đích sử dụng từ câu hỏi tự nhiên
    parsed_budget = parse_budget(request.message, request.budget)
    purpose = detect_purpose(request.message, request.purpose)
    build_intent = is_build_pc_intent(request.message, parsed_budget)

    # 2. Chữ R (Structured Retrieval): Lấy danh sách linh kiện từ catalog-service (hoặc fallback)
    products, is_fallback = lay_danh_sach_linh_kien()

    # 3. Chữ R (Semantic Vector RAG): Truy xuất ngữ cảnh từ Cẩm nang kiến thức bằng Cosine Similarity
    rag_hits = knowledge_rag.retrieve(request.message, top_k=3)

    # 4. Logic nghiệp vụ DDD: Ghép cấu hình PC tương thích vật lý hoặc tìm linh kiện liên quan
    if build_intent:
        build_result = build_compatible_pc(products, parsed_budget, purpose)
        recommended_raw = build_result["selected"]
        total_price = build_result["total_price"]
        compatibility_checks = build_result["compatibility_checks"]
        matched_products: list[dict] = []
    else:
        build_result = {"selected": [], "total_price": 0, "compatibility_checks": [], "over_budget": False}
        matched_products = find_relevant_products(products, request.message, limit=4)
        recommended_raw = matched_products
        total_price = sum(p["price"] for p in matched_products)
        compatibility_checks = []

    # 5. Chữ G (Generation): Tổng hợp câu trả lời tư vấn bám sát ngữ cảnh + trích dẫn nguồn
    reply, llm_provider = generate_advice(
        user_message=request.message,
        purpose=purpose,
        budget=parsed_budget,
        build_result=build_result,
        rag_hits=rag_hits,
        matched_products=matched_products,
        is_build_request=build_intent,
    )

    citations = [
        RagCitation(
            source=chunk.source,
            section=chunk.section,
            score=score,
            excerpt=chunk.body[:180],
        )
        for chunk, score in rag_hits
    ]

    remaining = (parsed_budget - total_price) if (parsed_budget and build_intent) else None

    return ChatResponse(
        reply=reply,
        parsed_budget=parsed_budget,
        detected_purpose=purpose,
        total_price=total_price,
        remaining_budget=remaining,
        compatibility_checks=compatibility_checks,
        recommended_products=[ProductRecommendation(**item) for item in recommended_raw],
        rag_citations=citations,
        is_fallback=is_fallback,
        llm_provider=llm_provider,
    )
