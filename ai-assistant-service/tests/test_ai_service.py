from pathlib import Path
import sys
import unittest

SERVICE_ROOT = Path(__file__).resolve().parent.parent
if str(SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(SERVICE_ROOT))

from fastapi.testclient import TestClient  # noqa: E402

from app.services.catalog_client import DANH_SACH_DU_PHONG, _normalize_product  # noqa: E402
from app.services.knowledge_rag import KnowledgeBaseRAG  # noqa: E402
from app.services.pc_builder import (  # noqa: E402
    build_compatible_pc,
    detect_purpose,
    parse_budget,
)
from main import app  # noqa: E402


class TestAIAssistantService(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.client = TestClient(app)
        cls.products = [_normalize_product(p) for p in DANH_SACH_DU_PHONG]
        cls.rag = KnowledgeBaseRAG()

    def test_parse_budget_variants(self) -> None:
        self.assertEqual(parse_budget("Build PC 25 triệu chơi game"), 25_000_000)
        self.assertEqual(parse_budget("Tầm giá 25.5tr làm đồ họa"), 25_500_000)
        self.assertEqual(parse_budget("Khoảng 15tr5 có build được không"), 15_500_000)
        self.assertEqual(parse_budget("Ngân sách 18.000.000 VNĐ"), 18_000_000)
        self.assertEqual(parse_budget("Tầm 14000k"), 14_000_000)
        self.assertEqual(parse_budget("Cần tư vấn", explicit_budget=30_000_000), 30_000_000)
        self.assertIsNone(parse_budget("Socket AM5 dùng RAM gì?"))

    def test_detect_purpose(self) -> None:
        self.assertEqual(detect_purpose("Chơi Black Myth Wukong mượt"), "gaming")
        self.assertEqual(detect_purpose("Làm đồ họa 3D và train AI"), "design_ai")
        self.assertEqual(detect_purpose("Máy văn phòng Excel Word"), "office")
        self.assertEqual(detect_purpose("Cần tư vấn", explicit_purpose="design"), "design_ai")

    def test_build_compatible_pc_25m_and_38m(self) -> None:
        build_25m = build_compatible_pc(self.products, 25_000_000, "gaming")
        self.assertFalse(build_25m["over_budget"])
        self.assertLessEqual(build_25m["total_price"], 25_000_000)
        self.assertEqual(len(build_25m["selected"]), 6)
        self.assertEqual(len(build_25m["compatibility_checks"]), 3)

        # Kiểm tra cấu hình 38 triệu phải chọn được RTX 4070 SUPER + PSU 750W
        build_38m = build_compatible_pc(self.products, 38_000_000, "gaming")
        self.assertFalse(build_38m["over_budget"])
        self.assertLessEqual(build_38m["total_price"], 38_000_000)
        by_cat = {item["category"]: item for item in build_38m["selected"]}
        self.assertIn("4070", by_cat["GPU"]["name"])
        self.assertGreaterEqual(int(by_cat["PSU"]["specs"]["watt"]), 750)
        self.assertEqual(by_cat["CPU"]["specs"]["socket"], by_cat["MAINBOARD"]["specs"]["socket"])

    def test_build_compatible_pc_low_budget_still_compatible(self) -> None:
        build_10m = build_compatible_pc(self.products, 10_000_000, "office")
        self.assertTrue(build_10m["over_budget"])
        self.assertEqual(len(build_10m["selected"]), 6)
        self.assertEqual(len(build_10m["compatibility_checks"]), 3)

    def test_knowledge_rag_retrieval(self) -> None:
        self.assertGreaterEqual(len(self.rag.chunks), 5)
        hits = self.rag.retrieve("Chơi Black Myth Wukong nên chọn card gì?")
        self.assertGreater(len(hits), 0)
        self.assertIn("Wukong", hits[0][0].section)

        policy_hits = self.rag.retrieve("Chính sách bảo hành bao lâu?")
        self.assertGreater(len(policy_hits), 0)
        self.assertIn("bảo hành", policy_hits[0][0].section.lower())

    def test_api_endpoints(self) -> None:
        res_root = self.client.get("/")
        self.assertEqual(res_root.status_code, 200)
        self.assertIn("AI Assistant", res_root.json()["message"])

        res_health = self.client.get("/api/ai/health")
        self.assertEqual(res_health.status_code, 200)
        self.assertEqual(res_health.json()["status"], "UP")
        self.assertGreater(res_health.json()["knowledge_chunks"], 0)

        # Gửi chỉ 1 câu duy nhất (không cần budget, purpose)
        res_chat = self.client.post(
            "/api/ai/chat",
            json={"message": "Tư vấn cho tôi bộ PC 25 triệu chơi Black Myth Wukong"},
        )
        self.assertEqual(res_chat.status_code, 200)
        data = res_chat.json()
        self.assertEqual(data["parsed_budget"], 25_000_000)
        self.assertEqual(data["detected_purpose"], "gaming")
        self.assertLessEqual(data["total_price"], 25_000_000)
        self.assertEqual(len(data["recommended_products"]), 6)
        self.assertEqual(len(data["compatibility_checks"]), 3)
        self.assertGreater(len(data["rag_citations"]), 0)

        # Hỏi kiến thức thuần túy (không build bộ PC)
        res_qa = self.client.post(
            "/api/ai/chat",
            json={"message": "Chính sách bảo hành tại Tech Ecommerce như thế nào?"},
        )
        self.assertEqual(res_qa.status_code, 200)
        self.assertIn("36 tháng", res_qa.json()["reply"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
