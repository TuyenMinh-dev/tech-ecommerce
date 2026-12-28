# Tech Ecommerce — PC Hardware Store & AI Build Advisor

[![Java 21](https://img.shields.io/badge/Java-21-orange.svg)](https://adoptium.net/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.5-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Quarkus](https://img.shields.io/badge/Quarkus-3.15-blue.svg)](https://quarkus.io/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18%20%2B%20TypeScript-61dafb.svg)](https://react.dev/)
[![Docker](https://img.shields.io/badge/Docker%20Compose-v2-blue.svg)](https://docs.docker.com/compose/)

Hệ thống thương mại điện tử chuyên bán linh kiện máy tính, tích hợp trợ lý AI gợi ý cấu hình PC theo ngân sách thực tế, xử lý đặt hàng, thông báo bất đồng bộ và trang quản trị sản phẩm.

---

## Tính năng chính

- **Danh mục linh kiện (`Catalog`):** Tìm kiếm, lọc theo loại (`CPU`, `MAINBOARD`, `GPU`, `RAM`, `STORAGE`, `PSU`), thương hiệu và khoảng giá; hiển thị thông số kỹ thuật riêng cho từng dòng linh kiện và cập nhật thay đổi theo thời gian thực (SSE).
- **Xác thực & Phân quyền (`Auth`):** Đăng ký tài khoản kèm xác thực mã OTP qua email, đăng nhập JWT, quên mật khẩu, đổi mật khẩu và phân quyền `ROLE_CUSTOMER` / `ROLE_ADMIN`.
- **Trợ lý AI Build PC (`AI Assistant`):** Nhận câu hỏi tự nhiên bằng tiếng Việt (ví dụ: *"Build PC 25 triệu chơi Black Myth Wukong"*), lấy dữ liệu sản phẩm đang bán từ kho, kiểm tra tương thích phần cứng (`Socket CPU–Mainboard`, `DDR4/DDR5`, công suất nguồn `PSU`) và hỗ trợ thêm cả bộ vào giỏ hàng.
- **Giỏ hàng & Đơn hàng (`Order` & `Notification`):** Lưu giỏ hàng, chốt giá sản phẩm tại thời điểm đặt, theo dõi lịch sử, thanh toán/hủy đơn và gửi thông báo xác nhận đơn hàng qua RabbitMQ.
- **Quản trị Admin:** Giao diện quản lý danh mục linh kiện (thêm, sửa, xóa) được bảo vệ qua API Gateway.

---

## Kiến trúc & Tech Stack

| Service | Port | Stack | Database / Broker | Chức năng |
| :--- | :---: | :--- | :--- | :--- |
| `api-gateway` | `8080` | Spring Cloud Gateway | — | Điểm vào duy nhất, routing, xác thực JWT & kiểm tra quyền Admin |
| `catalog-service` | `8081` | Spring WebFlux | MongoDB (`catalog_db`) | Quản lý sản phẩm, thông số linh kiện, stream SSE |
| `auth-service` | `8082` | Spring Boot + Security | PostgreSQL (`auth_db`) | Quản lý user, mã hóa BCrypt, OTP email, cấp JWT |
| `order-service` | `8083` | Spring Boot | PostgreSQL (`order_db`), RabbitMQ | Tạo & quản lý vòng đời đơn hàng, phát sự kiện tạo đơn |
| `notification-service` | `8084` | Quarkus 3.15 | RabbitMQ (`order.created`) | Nhận sự kiện đơn hàng từ queue và lưu lịch sử thông báo |
| `ai-assistant-service` | `8085` | Python 3.11 + FastAPI | `hardware_knowledge.md` | Gợi ý cấu hình PC theo ngân sách, kiểm tra tương thích & RAG |
| `frontend` | `5173` | React + TypeScript + Vite | — | Giao diện mua sắm, chat AI, giỏ hàng, đơn hàng & trang Admin |

---

## Cấu trúc thư mục

```text
tech-ecommerce/
├── api-gateway/             # Spring Cloud Gateway & JWT filter
├── auth-service/            # Đăng ký, OTP email, đăng nhập, JWT
├── catalog-service/         # Quản lý linh kiện (MongoDB + SSE)
├── order-service/           # Xử lý đơn hàng & publish event lên RabbitMQ
├── notification-service/    # Quarkus consumer nhận thông báo từ RabbitMQ
├── ai-assistant-service/    # FastAPI AI gợi ý cấu hình PC
├── frontend/                # React + TypeScript storefront & Admin UI
├── scripts/                 # Script khởi tạo PostgreSQL & test E2E
└── docker-compose.yml       # Cấu hình chạy toàn bộ backend & database
```

---

## Hướng dẫn chạy dự án (Quick Start)

### Yêu cầu
- Java 21+, Maven 3.9+
- Docker & Docker Compose v2
- Node.js 18+

### 1. Build backend services
```powershell
mvn clean package -DskipTests
```

### 2. Khởi chạy backend, database & RabbitMQ
```powershell
docker compose up -d --build
```

Mặc định hệ thống tự khởi tạo sẵn:
- **PostgreSQL (`5432`):** `auth_db`, `order_db` (user: `postgres` / pass: `postgrespassword`).
- **MongoDB (`27017`):** `catalog_db` với 16 linh kiện PC mẫu.
- **RabbitMQ (`5672` / UI `15672`):** `guest` / `guest`.

### 3. Khởi chạy Frontend
```powershell
npm --prefix frontend install
npm --prefix frontend run dev
```

Mở trình duyệt tại **`http://localhost:5173`**.

### Tài khoản dùng thử
- **Admin:** `admin` / `admin123`
- **Customer:** `tuyenlm` / `password123`

---

## Cấu hình tùy chọn (Email & Gemini API)

Mặc định hệ thống chạy được ngay ở chế độ local (OTP trả về chế độ demo, AI chạy grounded local fallback). Nếu muốn bật gửi email thật hoặc dùng Gemini LLM, cấu hình các biến môi trường trong `docker-compose.yml`:
- `MAIL_USERNAME`, `MAIL_PASSWORD` (trong `auth-service`) để gửi OTP qua Gmail SMTP.
- `GEMINI_API_KEY` (trong `ai-assistant-service`) để sinh câu trả lời qua Google Gemini.

---

## Chạy kiểm thử

- **Test E2E toàn hệ thống (khi các container đang chạy):**
  ```powershell
  powershell -ExecutionPolicy Bypass -File ./scripts/test-system.ps1
  ```
- **Unit test cho AI service:**
  ```powershell
  python -m unittest discover -s ai-assistant-service/tests
  ```
