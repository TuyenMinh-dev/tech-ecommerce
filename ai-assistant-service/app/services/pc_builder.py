from itertools import product as cartesian_product
import re

from app.services.knowledge_rag import normalize_text


def parse_budget(message: str, explicit_budget: int | None = None) -> int | None:
    """Bóc tách ngân sách (VNĐ) từ trường budget truyền vào hoặc từ câu nói tự nhiên."""
    if explicit_budget is not None and explicit_budget > 0:
        return int(explicit_budget)

    norm = normalize_text(message)

    # 1. Dạng "25 triệu", "25tr", "25.5tr", "25tr5", "25m", "25 củ"
    match_trieu = re.search(
        r"(\d+(?:[.,]\d+)?)\s*(?:trieu|tr|m|cu)(?:\s*(\d+))?\b",
        norm,
    )
    if match_trieu:
        base_str = match_trieu.group(1).replace(",", ".")
        extra_str = match_trieu.group(2)
        if extra_str and "." not in base_str:
            value = float(f"{base_str}.{extra_str}")
        else:
            value = float(base_str)
        return int(round(value * 1_000_000))

    # 2. Dạng số tiền đầy đủ: "25.000.000", "25,000,000", "25000000"
    match_vnd = re.search(
        r"\b(\d{1,3}(?:[.,]\d{3}){2,}|\d{7,9})\s*(?:vnd|d|dong)?\b",
        norm,
    )
    if match_vnd:
        digits = re.sub(r"[.,]", "", match_vnd.group(1))
        return int(digits)

    # 3. Dạng nghìn đồng lớn: "25000k"
    match_k = re.search(r"\b(\d{4,6})\s*k\b", norm)
    if match_k:
        return int(match_k.group(1)) * 1_000

    return None


def detect_purpose(message: str, explicit_purpose: str | None = None) -> str:
    """Nhận diện mục đích sử dụng PC từ tham số hoặc từ khóa trong câu hỏi."""
    if explicit_purpose:
        val = normalize_text(explicit_purpose).strip()
        if any(k in val for k in ("design", "ai", "do hoa", "render", "workstation")):
            return "design_ai"
        if any(k in val for k in ("office", "van phong", "hoc tap", "study")):
            return "office"
        if "game" in val or "gaming" in val:
            return "gaming"

    norm = normalize_text(message)
    if any(
        k in norm
        for k in (
            "do hoa",
            "render",
            "dung phim",
            "premiere",
            "blender",
            "3d",
            "machine learning",
            "deep learning",
            "train",
            "cuda",
            "lap trinh ai",
        )
    ):
        return "design_ai"

    if any(
        k in norm
        for k in (
            "game",
            "gaming",
            "wukong",
            "valorant",
            "cs2",
            "lien minh",
            "lol",
            "pubg",
            "cyberpunk",
            "elden ring",
            "fps",
            "choi",
        )
    ):
        return "gaming"

    if any(k in norm for k in ("van phong", "hoc tap", "sinh vien", "excel", "word", "code")):
        return "office"

    return "gaming"


def is_build_pc_intent(message: str, budget: int | None) -> bool:
    """Phân biệt yêu cầu tư vấn build PC nguyên bộ với câu hỏi hỏi-đáp kỹ thuật đơn thuần."""
    if budget is not None:
        return True

    norm = normalize_text(message)
    build_keywords = (
        "build",
        "cau hinh",
        "bo pc",
        "dan pc",
        "dan may",
        "rap may",
        "lap may",
        "tu van pc",
        "tu van may",
        "tam gia",
        "ngan sach",
    )
    return any(k in norm for k in build_keywords)


def _extract_watt(value: object, default: int = 0) -> int:
    if isinstance(value, (int, float)):
        return int(value)
    if isinstance(value, str):
        m = re.search(r"(\d+)", value)
        if m:
            return int(m.group(1))
    return default


def _cpu_supported_ram(cpu: dict) -> set[str]:
    socket = str(cpu["specs"].get("socket", "")).upper()
    if socket == "AM5":
        return {"DDR5"}
    if socket == "LGA1700":
        return {"DDR4", "DDR5"}
    return {"DDR4", "DDR5"}


def _mainboard_ram_type(mb: dict) -> str:
    ram_type = str(mb["specs"].get("ramType", "")).upper()
    if ram_type:
        return ram_type
    name_upper = mb["name"].upper()
    if "D4" in name_upper or "DDR4" in name_upper:
        return "DDR4"
    return "DDR5"


def _ram_type(ram: dict) -> str:
    return str(ram["specs"].get("type", "")).upper()


def _is_compatible(cpu: dict, mb: dict, gpu: dict, ram: dict, psu: dict) -> tuple[bool, list[str]]:
    """Kiểm tra 3 ràng buộc vật lý bắt buộc: Socket CPU-Main, Chuẩn RAM, Công suất Nguồn-VGA."""
    cpu_socket = str(cpu["specs"].get("socket", "")).upper()
    mb_socket = str(mb["specs"].get("socket", "")).upper()
    if not cpu_socket or cpu_socket != mb_socket:
        return False, []

    mb_ram = _mainboard_ram_type(mb)
    ram_t = _ram_type(ram)
    if ram_t != mb_ram or ram_t not in _cpu_supported_ram(cpu):
        return False, []

    gpu_req_psu = _extract_watt(
        gpu["specs"].get("recommendedPsu") or gpu["specs"].get("psu_min"),
        default=500,
    )
    psu_watt = _extract_watt(psu["specs"].get("watt"), default=0)
    if psu_watt < gpu_req_psu:
        return False, []

    checks = [
        f"Socket CPU ({cpu_socket}) khớp hoàn toàn với Mainboard ({mb_socket})",
        f"Chuẩn RAM ({ram_t}) tương thích với Mainboard ({mb_ram}) và CPU {cpu_socket}",
        f"Công suất nguồn ({psu_watt}W) đáp ứng mức khuyến nghị của GPU ({gpu_req_psu}W)",
    ]
    return True, checks


def _score_build(
    combo: tuple[dict, dict, dict, dict, dict, dict],
    budget: int | None,
    purpose: str,
) -> float:
    """Chấm điểm cấu hình dựa trên mức tối ưu ngân sách và mục đích sử dụng."""
    cpu, mb, gpu, ram, storage, psu = combo
    total = sum(p["price"] for p in combo)

    # Mức độ sử dụng hợp lý ngân sách (khuyến khích tận dụng 80% - 100% ngân sách)
    if budget and budget > 0:
        utilization_score = (total / budget) * 100.0
    else:
        utilization_score = total / 1_000_000.0

    bonus = 0.0
    if purpose == "gaming":
        # Gaming ưu tiên VGA mạnh và DDR5 khi đủ ngân sách
        bonus += (gpu["price"] / 1_000_000.0) * 3.0
        if "RTX" in gpu["name"].upper():
            bonus += 4.0
        if "32GB" in ram["name"].upper():
            bonus += 2.0
    elif purpose == "design_ai":
        # Đồ họa / AI ưu tiên NVIDIA CUDA + RAM 32GB + CPU nhiều nhân + SSD nhanh
        cores = int(cpu["specs"].get("cores", 4))
        bonus += cores * 0.8
        if "NVIDIA" in gpu["name"].upper() or "RTX" in gpu["name"].upper():
            bonus += 10.0
        if "32GB" in ram["name"].upper():
            bonus += 6.0
        if "990 PRO" in storage["name"].upper():
            bonus += 4.0
    else:
        # Văn phòng / Học tập ưu tiên ổn định, không dồn quá nhiều tiền vào VGA đắt đỏ
        if gpu["price"] <= 8_500_000:
            bonus += 5.0
        if "16GB" in ram["name"].upper() or "32GB" in ram["name"].upper():
            bonus += 2.0

    return utilization_score + bonus


def _part_reason(part: dict, purpose: str) -> str:
    cat = part["category"]
    specs = part["specs"]
    if cat == "CPU":
        socket = specs.get("socket", "")
        cores = specs.get("cores", "")
        core_text = f", {cores} nhân" if cores else ""
        return f"Bộ vi xử lý socket {socket}{core_text} đáp ứng tốt tác vụ {purpose}."
    if cat == "MAINBOARD":
        return f"Bo mạch chủ socket {specs.get('socket', '')}, hỗ trợ RAM {_mainboard_ram_type(part)}."
    if cat == "GPU":
        vram = specs.get("vram", "")
        psu = specs.get("recommendedPsu") or specs.get("psu_min") or ""
        return f"Card đồ họa {vram}, khuyến nghị nguồn {psu}."
    if cat == "RAM":
        return f"Bộ nhớ {specs.get('capacity', '')} chuẩn {specs.get('type', '')}."
    if cat == "STORAGE":
        speed = specs.get("readSpeed", "tốc độ cao")
        return f"Ổ cứng SSD NVMe ({speed}) giúp khởi động máy và tải ứng dụng nhanh."
    if cat == "PSU":
        return f"Bộ nguồn công suất thực {specs.get('watt', '')}W ({specs.get('efficiency', 'ổn định')})."
    return "Linh kiện chính hãng trong kho."


def build_compatible_pc(
    products: list[dict],
    budget: int | None,
    purpose: str,
) -> dict:
    """Tìm cấu hình PC 6 món tương thích vật lý và tối ưu nhất theo ngân sách."""
    by_cat: dict[str, list[dict]] = {
        "CPU": [],
        "MAINBOARD": [],
        "GPU": [],
        "RAM": [],
        "STORAGE": [],
        "PSU": [],
    }
    for p in products:
        if p["category"] in by_cat:
            by_cat[p["category"]].append(p)

    # Kiểm tra kho có đủ 6 nhóm linh kiện để ráp máy không
    missing = [cat for cat, items in by_cat.items() if not items]
    if missing:
        return {
            "selected": [],
            "total_price": 0,
            "compatibility_checks": [],
            "over_budget": False,
            "note": f"Kho hiện đang thiếu nhóm linh kiện: {', '.join(missing)}.",
        }

    valid_builds: list[tuple[tuple[dict, ...], list[str], int]] = []
    for combo in cartesian_product(
        by_cat["CPU"],
        by_cat["MAINBOARD"],
        by_cat["GPU"],
        by_cat["RAM"],
        by_cat["STORAGE"],
        by_cat["PSU"],
    ):
        cpu, mb, gpu, ram, storage, psu = combo
        ok, checks = _is_compatible(cpu, mb, gpu, ram, psu)
        if ok:
            total = sum(item["price"] for item in combo)
            valid_builds.append((combo, checks, total))

    if not valid_builds:
        return {
            "selected": [],
            "total_price": 0,
            "compatibility_checks": [],
            "over_budget": False,
            "note": "Không tìm thấy tổ hợp linh kiện tương thích trong kho.",
        }

    effective_budget = budget if budget is not None else 25_000_000
    within_budget = [b for b in valid_builds if b[2] <= effective_budget]

    over_budget = False
    if within_budget:
        best_combo, best_checks, best_total = max(
            within_budget,
            key=lambda b: _score_build(b[0], effective_budget, purpose),
        )
    else:
        # Ngân sách thấp hơn bộ tối thiểu trong kho -> chọn bộ tương thích rẻ nhất và báo rõ
        over_budget = True
        best_combo, best_checks, best_total = min(valid_builds, key=lambda b: b[2])

    selected = [
        {
            "sku": item.get("sku"),
            "name": item["name"],
            "category": item["category"],
            "brand": item.get("brand"),
            "price": item["price"],
            "reason": _part_reason(item, purpose),
            "specs": item["specs"],
        }
        for item in best_combo
    ]

    return {
        "selected": selected,
        "total_price": best_total,
        "compatibility_checks": best_checks,
        "over_budget": over_budget,
        "note": None,
    }


def find_relevant_products(products: list[dict], message: str, limit: int = 4) -> list[dict]:
    """Tìm các linh kiện liên quan trong kho khi người dùng hỏi đáp không build nguyên bộ."""
    norm_q = normalize_text(message)
    scored: list[tuple[int, dict]] = []
    q_tokens = set(re.findall(r"[a-z0-9]+", norm_q))

    for p in products:
        haystack = normalize_text(
            f"{p['name']} {p['category']} {p.get('brand', '')} "
            + " ".join(f"{k} {v}" for k, v in p["specs"].items())
        )
        p_tokens = set(re.findall(r"[a-z0-9]+", haystack))
        overlap = len(q_tokens & p_tokens)
        if overlap > 0:
            scored.append((overlap, p))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [
        {
            "sku": p.get("sku"),
            "name": p["name"],
            "category": p["category"],
            "brand": p.get("brand"),
            "price": p["price"],
            "reason": _part_reason(p, "tra cứu"),
            "specs": p["specs"],
        }
        for _, p in scored[:limit]
    ]
