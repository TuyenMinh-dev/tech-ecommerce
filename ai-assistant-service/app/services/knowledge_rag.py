from collections import Counter
from dataclasses import dataclass
import math
from pathlib import Path
import re
import unicodedata


DEFAULT_KNOWLEDGE_PATH = Path(__file__).resolve().parent.parent / "data" / "hardware_knowledge.md"


def normalize_text(text: str) -> str:
    """Chuyển tiếng Việt có dấu thành không dấu, chữ thường để tăng độ phủ khi tìm kiếm."""
    text = text.replace("đ", "d").replace("Đ", "d")
    decomposed = unicodedata.normalize("NFD", text)
    stripped = "".join(ch for ch in decomposed if unicodedata.category(ch) != "Mn")
    return stripped.lower()


def tokenize(text: str) -> list[str]:
    """Tách từ giữ lại cả token gốc không dấu và các cặp từ (bigram) để hiểu ngữ cảnh cụm từ."""
    norm = normalize_text(text)
    words = re.findall(r"[a-z0-9]+", norm)
    bigrams = [f"{words[i]}_{words[i + 1]}" for i in range(len(words) - 1)]
    return words + bigrams


@dataclass
class KnowledgeChunk:
    """Một đoạn kiến thức sau khi Chunking kèm metadata để trích dẫn nguồn."""

    chunk_id: int
    source: str
    section: str
    start_index: int
    content: str
    body: str


class KnowledgeBaseRAG:
    """Bộ truy xuất RAG nhẹ (Chunking + TF-IDF Vectorizer + Cosine Similarity)."""

    def __init__(
        self,
        knowledge_path: Path = DEFAULT_KNOWLEDGE_PATH,
        chunk_size: int = 650,
        chunk_overlap: int = 100,
    ) -> None:
        self.knowledge_path = knowledge_path
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.chunks: list[KnowledgeChunk] = []
        self.idf: dict[str, float] = {}
        self.chunk_vectors: list[dict[str, float]] = []
        self.reload()

    def reload(self) -> int:
        """Đọc file tài liệu, thực hiện Chunking và lập chỉ mục Vector TF-IDF."""
        if not self.knowledge_path.exists():
            self.chunks = []
            self.idf = {}
            self.chunk_vectors = []
            return 0

        raw_text = self.knowledge_path.read_text(encoding="utf-8")
        self.chunks = self._split_markdown(raw_text, source=self.knowledge_path.name)
        self._build_vector_index()
        return len(self.chunks)

    def _split_markdown(self, text: str, source: str) -> list[KnowledgeChunk]:
        """Chia tài liệu theo tiêu đề Markdown (##) và cắt nhỏ nếu đoạn dài hơn chunk_size."""
        sections = re.split(r"(?=^##\s+)", text, flags=re.MULTILINE)
        chunks: list[KnowledgeChunk] = []
        cursor = 0

        for raw_sec in sections:
            sec = raw_sec.strip()
            if not sec or sec.startswith("# ") and "\n## " not in sec and len(sec.splitlines()) == 1:
                cursor += len(raw_sec)
                continue

            lines = sec.splitlines()
            section_title = lines[0].lstrip("# ").strip() if lines[0].startswith("#") else "Kiến thức chung"
            body = "\n".join(lines[1:]).strip() if len(lines) > 1 else sec
            if not body:
                cursor += len(raw_sec)
                continue

            # Nếu đoạn ngắn hơn chunk_size -> giữ nguyên trọn vẹn 1 chunk
            if len(body) <= self.chunk_size:
                chunks.append(
                    KnowledgeChunk(
                        chunk_id=len(chunks),
                        source=source,
                        section=section_title,
                        start_index=cursor,
                        content=f"{section_title}: {body}",
                        body=body,
                    )
                )
            else:
                # Cắt theo từng dòng hoàn chỉnh kèm gối đầu 1 dòng để không cắt đứt giữa câu
                body_lines = [ln.strip() for ln in body.splitlines() if ln.strip()]
                idx = 0
                while idx < len(body_lines):
                    current_lines: list[str] = []
                    current_len = 0
                    end_idx = idx
                    while end_idx < len(body_lines):
                        candidate = body_lines[end_idx]
                        if current_lines and current_len + len(candidate) + 1 > self.chunk_size:
                            break
                        current_lines.append(candidate)
                        current_len += len(candidate) + 1
                        end_idx += 1

                    sub = "\n".join(current_lines).strip()
                    if sub:
                        chunks.append(
                            KnowledgeChunk(
                                chunk_id=len(chunks),
                                source=source,
                                section=section_title,
                                start_index=cursor + idx,
                                content=f"{section_title}: {sub}",
                                body=sub,
                            )
                        )
                    if end_idx >= len(body_lines):
                        break
                    # Gối đầu 1 dòng nếu chunk hiện tại có từ 2 dòng trở lên
                    idx = max(idx + 1, end_idx - 1)
            cursor += len(raw_sec)

        return chunks

    def _build_vector_index(self) -> None:
        """Tính trọng số IDF và chuẩn hóa vector L2 cho từng chunk."""
        n_docs = len(self.chunks)
        if n_docs == 0:
            self.idf = {}
            self.chunk_vectors = []
            return

        tokenized_docs = [tokenize(chunk.content) for chunk in self.chunks]
        doc_freq: Counter[str] = Counter()
        for tokens in tokenized_docs:
            doc_freq.update(set(tokens))

        self.idf = {
            term: math.log((n_docs + 1) / (df + 1)) + 1.0
            for term, df in doc_freq.items()
        }
        self.chunk_vectors = [self._to_tfidf_vector(tokens) for tokens in tokenized_docs]

    def _to_tfidf_vector(self, tokens: list[str]) -> dict[str, float]:
        if not tokens:
            return {}
        tf = Counter(tokens)
        total = len(tokens)
        vec: dict[str, float] = {}
        for term, count in tf.items():
            if term in self.idf:
                vec[term] = (count / total) * self.idf[term]

        norm = math.sqrt(sum(v * v for v in vec.values()))
        if norm == 0:
            return {}
        return {term: val / norm for term, val in vec.items()}

    @staticmethod
    def _cosine_similarity(v1: dict[str, float], v2: dict[str, float]) -> float:
        if not v1 or not v2:
            return 0.0
        # Chỉ nhân các chiều giao nhau để tối ưu tốc độ
        if len(v1) > len(v2):
            v1, v2 = v2, v1
        return sum(val * v2.get(term, 0.0) for term, val in v1.items())

    def retrieve(
        self,
        query: str,
        top_k: int = 3,
        score_threshold: float = 0.05,
    ) -> list[tuple[KnowledgeChunk, float]]:
        """Tìm Top-K đoạn kiến thức có Cosine Similarity cao nhất với câu hỏi."""
        if not self.chunks:
            return []

        query_vec = self._to_tfidf_vector(tokenize(query))
        scored: list[tuple[KnowledgeChunk, float]] = []
        for chunk, chunk_vec in zip(self.chunks, self.chunk_vectors):
            score = self._cosine_similarity(query_vec, chunk_vec)
            if score >= score_threshold:
                scored.append((chunk, round(score, 4)))

        scored.sort(key=lambda item: item[1], reverse=True)
        return scored[:top_k]
