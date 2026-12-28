import os
import httpx

# Đọc địa chỉ catalog-service từ biến môi trường (khi chạy Docker)
# Nếu chạy trực tiếp trên máy cá nhân, mặc định dùng localhost:8081
CATALOG_SERVICE_URL = os.getenv("CATALOG_SERVICE_URL", "http://localhost:8081")

CATEGORY_ALIASES = {
    "MAIN": "MAINBOARD",
    "SSD": "STORAGE",
    "VGA": "GPU",
}

# Bộ dữ liệu dự phòng (Fallback) đồng bộ chuẩn 1:1 với DataInitializer của catalog-service
DANH_SACH_DU_PHONG: list[dict] = [
    {
        "sku": "CPU-AMD-R5-7600X",
        "name": "CPU AMD Ryzen 5 7600X",
        "category": "CPU",
        "brand": "AMD",
        "price": 5790000,
        "stock": 45,
        "status": "ACTIVE",
        "attributes": {"socket": "AM5", "cores": 6, "threads": 12, "tdp": "105W"},
    },
    {
        "sku": "CPU-INTEL-I3-12100F",
        "name": "CPU Intel Core i3-12100F",
        "category": "CPU",
        "brand": "Intel",
        "price": 2190000,
        "stock": 50,
        "status": "ACTIVE",
        "attributes": {"socket": "LGA1700", "cores": 4, "threads": 8, "tdp": "58W"},
    },
    {
        "sku": "CPU-INTEL-I5-13400F",
        "name": "CPU Intel Core i5-13400F",
        "category": "CPU",
        "brand": "Intel",
        "price": 4890000,
        "stock": 35,
        "status": "ACTIVE",
        "attributes": {"socket": "LGA1700", "cores": 10, "threads": 16, "tdp": "65W"},
    },
    {
        "sku": "CPU-INTEL-I7-14700K",
        "name": "CPU Intel Core i7-14700K",
        "category": "CPU",
        "brand": "Intel",
        "price": 10490000,
        "stock": 15,
        "status": "ACTIVE",
        "attributes": {"socket": "LGA1700", "cores": 20, "threads": 28, "tdp": "125W"},
    },
    {
        "sku": "MAIN-ASUS-H610M-D4",
        "name": "Mainboard ASUS PRIME H610M-K D4",
        "category": "MAINBOARD",
        "brand": "ASUS",
        "price": 1890000,
        "stock": 40,
        "status": "ACTIVE",
        "attributes": {"socket": "LGA1700", "chipset": "H610", "ramType": "DDR4", "formFactor": "mATX"},
    },
    {
        "sku": "MAIN-ASUS-B760M-D5",
        "name": "Mainboard ASUS TUF GAMING B760M-PLUS WIFI II",
        "category": "MAINBOARD",
        "brand": "ASUS",
        "price": 4290000,
        "stock": 25,
        "status": "ACTIVE",
        "attributes": {"socket": "LGA1700", "chipset": "B760", "ramType": "DDR5", "formFactor": "mATX"},
    },
    {
        "sku": "MAIN-MSI-B650M-P",
        "name": "Mainboard MSI PRO B650M-P",
        "category": "MAINBOARD",
        "brand": "MSI",
        "price": 3590000,
        "stock": 30,
        "status": "ACTIVE",
        "attributes": {"socket": "AM5", "chipset": "B650", "ramType": "DDR5", "formFactor": "mATX"},
    },
    {
        "sku": "VGA-GIGA-RX6600-8G",
        "name": "Card màn hình Gigabyte Radeon RX 6600 EAGLE 8GB",
        "category": "GPU",
        "brand": "Gigabyte",
        "price": 5390000,
        "stock": 22,
        "status": "ACTIVE",
        "attributes": {"vram": "8GB GDDR6", "recommendedPsu": "500W", "interface": "PCIe 4.0"},
    },
    {
        "sku": "VGA-MSI-RTX4060-8G",
        "name": "Card màn hình MSI GeForce RTX 4060 VENTUS 2X BLACK 8GB OC",
        "category": "GPU",
        "brand": "MSI",
        "price": 7990000,
        "stock": 30,
        "status": "ACTIVE",
        "attributes": {"vram": "8GB GDDR6", "recommendedPsu": "550W", "interface": "PCIe 4.0"},
    },
    {
        "sku": "VGA-ASUS-RTX4070S-12G",
        "name": "Card màn hình ASUS Dual GeForce RTX 4070 SUPER 12GB",
        "category": "GPU",
        "brand": "ASUS",
        "price": 17490000,
        "stock": 20,
        "status": "ACTIVE",
        "attributes": {"vram": "12GB GDDR6X", "cudaCores": 7168, "recommendedPsu": "750W", "interface": "PCIe 4.0"},
    },
    {
        "sku": "RAM-KINGSTON-16G-DDR4",
        "name": "RAM Kingston Fury Beast 16GB (2x8GB) DDR4 3200MHz",
        "category": "RAM",
        "brand": "Kingston",
        "price": 990000,
        "stock": 70,
        "status": "ACTIVE",
        "attributes": {"type": "DDR4", "capacity": "16GB (2x8GB)", "bus": "3200MHz"},
    },
    {
        "sku": "RAM-CORSAIR-VEN-32G-DDR5",
        "name": "RAM Corsair Vengeance 32GB (2x16GB) DDR5 6000MHz RGB",
        "category": "RAM",
        "brand": "Corsair",
        "price": 3150000,
        "stock": 60,
        "status": "ACTIVE",
        "attributes": {"type": "DDR5", "capacity": "32GB (2x16GB)", "bus": "6000MHz"},
    },
    {
        "sku": "SSD-KINGSTON-NV2-500G",
        "name": "Ổ cứng SSD Kingston NV2 500GB M.2 NVMe PCIe Gen 4.0",
        "category": "STORAGE",
        "brand": "Kingston",
        "price": 990000,
        "stock": 90,
        "status": "ACTIVE",
        "attributes": {"formFactor": "M.2 2280", "interface": "PCIe Gen 4.0 x4", "readSpeed": "3500 MB/s"},
    },
    {
        "sku": "SSD-SAMSUNG-990PRO-1TB",
        "name": "Ổ cứng SSD Samsung 990 Pro 1TB M.2 NVMe PCIe Gen 4.0",
        "category": "STORAGE",
        "brand": "Samsung",
        "price": 2990000,
        "stock": 80,
        "status": "ACTIVE",
        "attributes": {"formFactor": "M.2 2280", "interface": "PCIe Gen 4.0 x4, NVMe 2.0", "readSpeed": "7450 MB/s"},
    },
    {
        "sku": "PSU-DEEPCOOL-PK650D",
        "name": "Nguồn máy tính DeepCool PK650D 650W 80 Plus Bronze",
        "category": "PSU",
        "brand": "DeepCool",
        "price": 1290000,
        "stock": 55,
        "status": "ACTIVE",
        "attributes": {"watt": 650, "efficiency": "80 Plus Bronze"},
    },
    {
        "sku": "PSU-CORSAIR-RM750E",
        "name": "Nguồn máy tính Corsair RM750e 750W 80 Plus Gold Full Modular",
        "category": "PSU",
        "brand": "Corsair",
        "price": 2690000,
        "stock": 25,
        "status": "ACTIVE",
        "attributes": {"watt": 750, "efficiency": "80 Plus Gold"},
    },
]


def _normalize_product(raw: dict) -> dict:
    """Chuẩn hóa dữ liệu sản phẩm từ catalog-service (MongoDB) hoặc dữ liệu dự phòng."""
    raw_category = str(raw.get("category", "")).upper().strip()
    category = CATEGORY_ALIASES.get(raw_category, raw_category)
    attrs = dict(raw.get("attributes") or {})

    # Hỗ trợ trường hợp thông số nằm ở cấp ngoài
    for key in ("socket", "ramType", "type", "recommendedPsu", "psu_min", "watt", "vram", "capacity"):
        if key in raw and key not in attrs:
            attrs[key] = raw[key]

    return {
        "id": raw.get("id"),
        "sku": raw.get("sku"),
        "name": raw.get("name", "Linh kiện chưa đặt tên"),
        "category": category,
        "brand": raw.get("brand"),
        "price": int(float(raw.get("price", 0))),
        "stock": int(raw.get("stock", 1)),
        "status": str(raw.get("status", "ACTIVE")).upper(),
        "specs": attrs,
    }


def lay_danh_sach_linh_kien() -> tuple[list[dict], bool]:
    """Lấy danh sách linh kiện còn hàng từ catalog-service.

    Trả về tuple `(danh_sach_linh_kien, is_fallback)`:
    - `is_fallback = False` nếu lấy dữ liệu thật từ catalog-service thành công.
    - `is_fallback = True` nếu catalog-service chưa bật hoặc lỗi mạng.
    """
    try:
        res = httpx.get(f"{CATALOG_SERVICE_URL}/api/products", timeout=2.0)
        if res.status_code == 200:
            items = res.json()
            if isinstance(items, list) and len(items) > 0:
                normalized = [_normalize_product(p) for p in items]
                active = [p for p in normalized if p["status"] == "ACTIVE" and p["stock"] > 0]
                return (active or normalized), False
    except Exception:
        pass

    return [_normalize_product(p) for p in DANH_SACH_DU_PHONG], True
