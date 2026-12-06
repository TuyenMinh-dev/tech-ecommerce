import os
import httpx


PURPOSE_LABELS = {
    "gaming": "Chơi game",
    "design_ai": "Đồ họa / Dựng phim / AI",
    "office": "Văn phòng / Học tập",
}


def _format_vnd(amount: int) -> str:
    return f"{amount:,}".replace(",", ".") + " VNĐ"


def build_rag_prompt(
    user_message: str,
    purpose: str,
    budget: int | None,
    build_result: dict,
    rag_hits: list[tuple],
) -> str:
    """Thiết kế Prompt Template chuẩn RAG với các quy tắc bám sát ngữ cảnh (Grounding)."""
    parts_lines = []
    for item in build_result.get("selected", []):
        parts_lines.append(f"- [{item['category']}] {item['name']} ({_format_vnd(item['price'])})")

    checks_lines = [f"- {c}" for c in build_result.get("compatibility_checks", [])]
    kb_lines = [
        f"- [Nguồn: {chunk.source} | Mục: {chunk.section} | Score: {score}]\n  {chunk.content}"
        for chunk, score in rag_hits
    ]

    budget_str = _format_vnd(budget) if budget else "Chưa chỉ định"
    parts_block = "\n".join(parts_lines) if parts_lines else "(Không có cấu hình nguyên bộ)"
    checks_block = "\n".join(checks_lines) if checks_lines else "(Không có)"
    kb_block = "\n".join(kb_lines) if kb_lines else "(Không tìm thấy đoạn kiến thức phù hợp)"

    return f"""Bạn là Trợ lý Kỹ sư Tư vấn Phần cứng PC chuyên nghiệp của sàn TMĐT Tech Ecommerce.

QUY TẮC BẮT BUỘC:
1. Chỉ sử dụng danh sách linh kiện trong KHO HÀNG và kiến thức trong NGỮ CẢNH RAG dưới đây để trả lời.
2. Tuyệt đối KHÔNG tự bịa thêm tên linh kiện, giá tiền hoặc thông số không có trong ngữ cảnh.
3. Nếu người dùng hỏi thông tin không có trong ngữ cảnh, hãy nói rõ giới hạn thông tin hiện có.
4. Trình bày ngắn gọn, rõ ràng bằng tiếng Việt, nêu rõ lý do chọn linh kiện và trích dẫn nguồn kiến thức nếu có.

YÊU CẦU KHÁCH HÀNG:
- Câu hỏi: {user_message}
- Mục đích nhận diện: {PURPOSE_LABELS.get(purpose, purpose)}
- Ngân sách mục tiêu: {budget_str}

CẤU HÌNH ĐÃ KIỂM TRA TƯƠNG THÍCH TỪ KHO HÀNG:
{parts_block}
Tổng chi phí cấu hình: {_format_vnd(build_result.get('total_price', 0))}

KIỂM TRA TƯƠNG THÍCH PHẦN CỨNG:
{checks_block}

NGỮ CẢNH KIẾN THỨC RAG:
{kb_block}
"""


def _synthesize_local_reply(
    user_message: str,
    purpose: str,
    budget: int | None,
    build_result: dict,
    rag_hits: list[tuple],
    matched_products: list[dict],
    is_build_request: bool,
) -> str:
    """Sinh câu trả lời tư vấn chuẩn xác hoàn toàn từ dữ liệu RAG + Logic tương thích (Offline Fallback)."""
    lines: list[str] = []

    if is_build_request and build_result.get("selected"):
        purpose_vn = PURPOSE_LABELS.get(purpose, "Đa dụng")
        total = build_result["total_price"]

        if budget and build_result.get("over_budget"):
            lines.append(
                f"Ngân sách bạn nêu là **{_format_vnd(budget)}**, hiện thấp hơn cấu hình tương thích "
                f"tối thiểu trong kho (**{_format_vnd(total)}**). Dưới đây là bộ PC hợp lệ tiết kiệm nhất "
                f"cho nhu cầu **{purpose_vn}** để bạn tham khảo:"
            )
        elif budget:
            diff = budget - total
            lines.append(
                f"Với ngân sách **{_format_vnd(budget)}** cho nhu cầu **{purpose_vn}**, "
                f"mình đã lọc từ kho và kiểm tra tương thích xong bộ PC tối ưu nhất "
                f"(tổng **{_format_vnd(total)}**, còn dư **{_format_vnd(diff)}**):"
            )
        else:
            lines.append(
                f"Dựa trên nhu cầu **{purpose_vn}**, mình đề xuất cấu hình PC đồng bộ từ kho hàng "
                f"(tổng **{_format_vnd(total)}**):"
            )

        lines.append("")
        for item in build_result["selected"]:
            lines.append(f"- **{item['category']}**: {item['name']} — **{_format_vnd(item['price'])}**")

        if build_result.get("compatibility_checks"):
            lines.append("")
            lines.append("**Kiểm tra tương thích phần cứng:**")
            for chk in build_result["compatibility_checks"]:
                lines.append(f"- {chk}")
    else:
        # Hỏi-đáp kiến thức hoặc tra cứu linh kiện cụ thể
        if rag_hits:
            lines.append("Dựa trên **Cẩm nang Kiến thức Phần cứng** của hệ thống, mình giải đáp cho bạn như sau:")
            lines.append("")
            for chunk, _ in rag_hits[:2]:
                lines.append(f"- **{chunk.section}**: {chunk.body}")
        else:
            lines.append(
                "Hiện tại trong cẩm nang và kho dữ liệu chưa có thông tin chi tiết cho câu hỏi này. "
                "Bạn có thể nêu rõ ngân sách (ví dụ: *'tư vấn PC 25 triệu chơi Wukong'*) để mình lên cấu hình chi tiết nhé!"
            )

        if matched_products:
            lines.append("")
            lines.append("**Linh kiện liên quan đang có sẵn trong kho:**")
            for item in matched_products:
                lines.append(f"- [{item['category']}] {item['name']} — **{_format_vnd(item['price'])}**")

    if rag_hits and is_build_request:
        lines.append("")
        top_chunk, top_score = rag_hits[0]
        excerpt = top_chunk.body
        if len(excerpt) > 220:
            excerpt = excerpt[:220].rstrip() + "..."
        lines.append(
            f"**Tham chiếu RAG ({top_chunk.section} - độ khớp {top_score:.2f}):** {excerpt}"
        )

    return "\n".join(lines)


def generate_advice(
    user_message: str,
    purpose: str,
    budget: int | None,
    build_result: dict,
    rag_hits: list[tuple],
    matched_products: list[dict],
    is_build_request: bool,
) -> tuple[str, str]:
    """Sinh câu trả lời cuối cùng: ưu tiên Gemini LLM nếu có GEMINI_API_KEY, ngược lại dùng Local Grounded RAG."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()

    if api_key:
        prompt_build = build_result if is_build_request else {"selected": matched_products, "total_price": 0}
        prompt = build_rag_prompt(user_message, purpose, budget, prompt_build, rag_hits)
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"gemini-2.0-flash:generateContent?key={api_key}"
        )
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.1},
        }
        try:
            res = httpx.post(url, json=payload, timeout=10.0)
            if res.status_code == 200:
                data = res.json()
                text = (
                    data.get("candidates", [{}])[0]
                    .get("content", {})
                    .get("parts", [{}])[0]
                    .get("text", "")
                    .strip()
                )
                if text:
                    return text, "gemini-2.0-flash"
        except Exception:
            pass

    local_reply = _synthesize_local_reply(
        user_message=user_message,
        purpose=purpose,
        budget=budget,
        build_result=build_result,
        rag_hits=rag_hits,
        matched_products=matched_products,
        is_build_request=is_build_request,
    )
    return local_reply, "local-grounded-rag"
