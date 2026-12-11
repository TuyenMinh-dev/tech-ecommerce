# Sàn Thương mại Điện tử Đồ Công nghệ & Linh kiện Máy tính (Tech Ecommerce)
### Hệ thống Microservices Phân tán Tích hợp AI Hybrid RAG theo Phương pháp DDD

[![Java 21](https://img.shields.io/badge/Java-21%20LTS-orange.svg)](https://adoptium.net/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.5-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Quarkus](https://img.shields.io/badge/Quarkus-3.15%20LTS-blue.svg)](https://quarkus.io/)
[![FastAPI](https://img.shields.io/badge/Python-FastAPI%20RAG-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18%20%2B%20TypeScript-61DAFB.svg)](https://react.dev/)
[![Docker Compose](https://img.shields.io/badge/Docker%20Compose-v2-blue.svg)](https://docs.docker.com/compose/)

---

## 📌 Thông tin Đề tài (BTL Lần 1 - 10/12/2026)
- **Tên đề tài:** *Phân tích, thiết kế và phát triển hệ thống sàn thương mại điện tử linh kiện máy tính và thiết bị công nghệ trên cơ sở kiến trúc Microservices tích hợp AI, RAG theo phương pháp DDD.*
- **Sinh viên thực hiện:** Lê Minh Tuyên (MSV: `2024609044` - Khoa CNTT - Đại học Công nghiệp Hà Nội - HaUI)
- **Giảng viên hướng dẫn:** ThS. Hà Mạnh Đào
- **Học phần:** Phát triển phần mềm hướng dịch vụ

---

## 🏗️ Kiến trúc Hệ thống (6 Backend Microservices + Frontend + 3 Hạ tầng)

| Thành phần | Cổng | Công nghệ chính | CSDL / Broker | Vai trò & Đặc điểm nổi bật |
| :--- | :---: | :--- | :--- | :--- |
| **`frontend`** | **3000** *(Docker)* / **5173** *(Dev)* | React 18, TypeScript, Vite, Nginx | — | Giao diện TMĐT hiện đại: Cửa hàng 16 linh kiện có ảnh SVG/chụp, Chi tiết sản phẩm, Khung chat AI Build PC, Giỏ hàng & Đơn hàng |
| **`api-gateway`** | **8080** | Spring Cloud Gateway, WebFlux | In-memory Routing | Điểm truy cập duy nhất, CORS tập trung, lọc xác thực JWT (`/api/orders/**`) |
| **`catalog-service`** | **8081** | Spring WebFlux Reactive, Netty | MongoDB (`catalog_db`) | Quản lý 16 linh kiện máy tính, Dynamic Specs JSON, `imageUrl`, SSE Stream |
| **`auth-service`** | **8082** | Spring Boot, Security, JJWT, JavaMail | PostgreSQL (`auth_db`) | Đăng ký xác thực **OTP Email**, Đăng nhập JWT, Quên mật khẩu OTP, Đổi mật khẩu |
| **`order-service`** | **8083** | Spring Boot, Tactical DDD, AMQP | PostgreSQL (`order_db`), RabbitMQ | Aggregate Root `Order`, Value Object `Money`, Price Snapshot, phát `OrderCreatedEvent` |
| **`notification-service`** | **8084** | Quarkus 3.15, SmallRye AMQP | RabbitMQ (`order.created`) | Tiêu thụ sự kiện đơn hàng siêu nhẹ (< 35MB RSS), mô phỏng gửi email xác nhận |
| **`ai-assistant-service`** | **8085** | Python FastAPI, Hybrid RAG | Knowledge Base `.md` + Catalog API | Tự bóc tách ngân sách tiếng Việt, kiểm tra tương thích Socket/RAM/PSU, TF-IDF Cosine RAG + tùy chọn Gemini LLM |

---

## 🗄️ Cơ sở Dữ liệu (`database/`) & Hạ tầng
- Thư mục [`database/`](./database/README.md) chứa đầy đủ schema SQL & dữ liệu mẫu JSON phục vụ kiểm tra và viết báo cáo:
  - [`database/auth_db.sql`](./database/auth_db.sql) (`users`, `otp_verifications`)
  - [`database/order_db.sql`](./database/order_db.sql) (`orders`, `order_items`)
  - [`database/catalog_db_products.json`](./database/catalog_db_products.json) (16 linh kiện MongoDB chuẩn thông số thực tế)
- **Tài khoản mẫu mặc định:** `admin` / `admin123` (`ROLE_ADMIN`) hoặc `tuyenlm` / `password123` (`ROLE_CUSTOMER`).
- **RabbitMQ Dashboard:** `http://localhost:15672` (`guest` / `guest`).

---

## 🚀 Hướng dẫn Biên dịch & Khởi chạy Toàn hệ thống

### 1. Biên dịch các Microservices Java
```powershell
mvn clean package -DskipTests
```

### 2. Khởi chạy toàn bộ 10 container (Hạ tầng + 6 Backend + Frontend)
```powershell
docker compose up -d --build
```
* Mở Giao diện Web (Docker Nginx): **`http://localhost:3000`**
* Hoặc chạy Frontend ở chế độ dev nóng: `npm --prefix frontend install && npm --prefix frontend run dev` (**`http://localhost:5173`**)

---

## 🧪 Kiểm thử Tự động (E2E & AI Unit Tests)
```powershell
# Kiểm thử E2E cả 6 microservices qua API Gateway
powershell -ExecutionPolicy Bypass -File ./scripts/test-system.ps1

# Kiểm thử unit test cho AI Hybrid RAG Service
python -m unittest discover -s ai-assistant-service/tests -v
```

---

## 📖 Tài liệu Hướng dẫn & Báo cáo (`docs/`)
* [`docs/HUONG_DAN_CAI_DAT_VA_SU_DUNG.md`](./docs/HUONG_DAN_CAI_DAT_VA_SU_DUNG.md) — Hướng dẫn cài đặt, dịch chạy chương trình chi tiết từng bước.
* [`docs/TOM_TAT_TINH_NANG_CHO_BAO_CAO.md`](./docs/TOM_TAT_TINH_NANG_CHO_BAO_CAO.md) — Tổng hợp kiến trúc & chức năng phục vụ viết báo cáo BTL.
* [`docs/ddd-design.md`](./docs/ddd-design.md) & [`docs/BAO_CAO_TX2.md`](./docs/BAO_CAO_TX2.md) — Thiết kế chiến lược/chiến thuật DDD.
