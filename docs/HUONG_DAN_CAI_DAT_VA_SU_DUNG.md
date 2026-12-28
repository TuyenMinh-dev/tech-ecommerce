# HƯỚNG DẪN CÀI ĐẶT, BIÊN DỊCH VÀ VẬN HÀNH HỆ THỐNG
## DỰ ÁN: SÀN THƯƠNG MẠI ĐIỆN TỬ LINH KIỆN MÁY TÍNH TÍCH HỢP AI, RAG (MICROSERVICES & DDD)
### BÀI TẬP LỚN LẦN 1 (10/12/2026) — HỌC PHẦN PHÁT TRIỂN PHẦN MỀM HƯỚNG DỊCH VỤ

---

### THÔNG TIN ĐỒ ÁN
- **Sinh viên thực hiện:** Lê Minh Tuyên (MSV: `2024609044` - Khoa CNTT - Đại học Công nghiệp Hà Nội - HaUI)
- **Giảng viên hướng dẫn:** ThS. Hà Mạnh Đào
- **Cập nhật lần cuối:** 10/12/2026

---

## 1. Tổng quan Kiến trúc & Bảng Tra cứu Cổng

Hệ thống gồm **Giao diện Web React (`frontend`)**, **6 Microservices đa ngôn ngữ (Java Spring Boot, Quarkus, Python FastAPI)** và **3 thành phần hạ tầng (PostgreSQL, MongoDB, RabbitMQ)**:

```mermaid
flowchart LR
    User["Người dùng / Trình duyệt"] -->|":3000 / :5173"| Web["Frontend React + TS"]
    Web -->|"/api/** :8080"| Gateway["API Gateway"]
    Gateway -->|":8082"| Auth["Auth Service (OTP + JWT)"]
    Gateway -->|":8081"| Catalog["Catalog Service (WebFlux)"]
    Gateway -->|":8083"| Order["Order Service (DDD)"]
    Gateway -->|":8084"| Notif["Notification Service (Quarkus)"]
    Gateway -->|":8085"| AI["AI Assistant (Hybrid RAG)"]

    AI -->|"Lấy kho linh kiện"| Catalog
    Auth --> Postgres[("PostgreSQL :5432")]
    Order --> Postgres
    Catalog --> Mongo[("MongoDB :27017")]
    Order -.->|OrderCreatedEvent| RabbitMQ{{"RabbitMQ :5672"}}
    RabbitMQ -.->|order.created| Notif
```

| Dịch vụ / Giao diện | Cổng | Đường dẫn truy cập | Thông tin mặc định / Vai trò |
| :--- | :---: | :--- | :--- |
| **Web Frontend (Docker)** | **3000** | `http://localhost:3000` | Giao diện cửa hàng TMĐT & AI Build PC (chạy qua Nginx) |
| **Web Frontend (Dev Vite)** | **5173** | `http://localhost:5173` | Chạy khi phát triển bằng `npm run dev` |
| **API Gateway** | **8080** | `http://localhost:8080` | Cổng vào duy nhất, kiểm tra JWT tập trung |
| **Catalog Service** | **8081** | `http://localhost:8081` | WebFlux Reactive + 16 linh kiện MongoDB + SSE `/stream` |
| **Auth Service** | **8082** | `http://localhost:8082` | `admin` / `admin123` hoặc `tuyenlm` / `password123`; OTP Email & JWT |
| **Order Service** | **8083** | `http://localhost:8083` | Đặt hàng Tactical DDD + Price Snapshot (yêu cầu Bearer JWT) |
| **Notification Service** | **8084** | `http://localhost:8084` | Quarkus tiêu thụ queue `order.created` từ RabbitMQ |
| **AI Assistant Service** | **8085** | `http://localhost:8085/docs` | FastAPI Hybrid RAG tư vấn Build PC tương thích |
| **RabbitMQ Dashboard** | **15672** | `http://localhost:15672` | `guest` / `guest` |
| **PostgreSQL / MongoDB** | `5432` / `27017` | `localhost` | Postgres: `postgres` / `postgrespassword` (`auth_db`, `order_db`); Mongo: `catalog_db` |

---

## 2. Yêu cầu Môi trường Cài đặt

1. **Java 21 LTS (JDK 21):** `java -version`
2. **Apache Maven 3.9+:** `mvn -version`
3. **Docker Desktop (đã bật WSL2):** `docker --version` và `docker compose version`
4. **Node.js 20+ & npm** *(nếu muốn chạy Frontend ở chế độ Dev hoặc tự build)*: `node -v`, `npm -v`
5. **Python 3.11+** *(tùy chọn, chỉ cần nếu chạy Unit Test AI ngoài Docker)*: `python --version`

*(Khuyến nghị trên Windows: cấu hình `C:\Users\<Ten_User>\.wslconfig` với `memory=5GB` để WSL2 không chiếm quá nhiều RAM).*

---

## 3. Hướng dẫn Dịch và Chạy Chương trình (Từng bước)

### Bước 1: Mở Terminal tại thư mục gốc dự án
```powershell
cd <đường_dẫn_tới_thư_mục>\tech-ecommerce
```

### Bước 2: (Tùy chọn) Cấu hình Gmail SMTP cho OTP thật & Gemini API Key cho AI
* Hệ thống mặc định chạy **hoàn toàn offline không cần API key**:
  * **AI Service** chạy bằng engine `local-grounded-rag` (TF-IDF + Cosine Similarity + bộ giải tương thích phần cứng).
  * **Auth OTP** chạy ở chế độ `simulation` (trả về mã OTP demo để dễ kiểm thử không cần SMTP).
* Nếu muốn gửi **OTP về Gmail thật** và bật **Gemini LLM**, tạo file `.env` tại thư mục gốc:
  ```env
  MAIL_HOST=smtp.gmail.com
  MAIL_PORT=587
  MAIL_USERNAME=email_cua_ban@gmail.com
  MAIL_PASSWORD=app_password_16_ky_tu
  OTP_DEMO_MODE=false
  GEMINI_API_KEY=your_gemini_api_key
  ```

### Bước 3: Biên dịch toàn bộ 5 Microservices Java sang `.jar`
```powershell
mvn clean package -DskipTests
```
*Kiểm tra kết quả:* Toàn bộ 6 module trong Reactor Summary (`catalog-service`, `auth-service`, `order-service`, `api-gateway`, `notification-service`, `tech-ecommerce-parent`) báo **`BUILD SUCCESS`**.

### Bước 4: Build & Khởi chạy toàn bộ 10 Container bằng Docker Compose
Mở **Docker Desktop** (đợi biểu tượng cá voi xanh), sau đó chạy:
```powershell
docker compose up -d --build
```
Đợi khoảng 25–35 giây để các service Spring Boot kết nối xong DB, kiểm tra trạng thái:
```powershell
docker compose ps
```
Tất cả 10 container (`postgres`, `mongo`, `rabbitmq`, `catalog-service`, `auth-service`, `order-service`, `notification-service`, `ai-assistant-service`, `api-gateway`, `frontend`) ở trạng thái `Up` / `healthy`.

### Bước 5: Truy cập và Trải nghiệm Web
* Mở trình duyệt vào **`http://localhost:3000`** (phiên bản Nginx chạy trong Docker).
* *(Hoặc nếu muốn chạy Frontend trực tiếp bằng Vite Dev Server để hot-reload khi sửa giao diện)*:
  ```powershell
  npm --prefix frontend install
  npm --prefix frontend run dev
  ```
  Sau đó mở **`http://localhost:5173`**.

---

## 4. Hướng dẫn Kiểm thử & CSDL Nộp kèm

### 4.1. Chạy Script Kiểm thử Tự động End-to-End (6 chặng)
```powershell
powershell -ExecutionPolicy Bypass -File ./scripts/test-system.ps1
```
Script tự kiểm tra Health Check 6 service $\rightarrow$ Đăng nhập JWT $\rightarrow$ Lấy 16 sản phẩm MongoDB $\rightarrow$ Tạo đơn hàng bảo mật JWT $\rightarrow$ Kiểm tra Quarkus nhận sự kiện RabbitMQ $\rightarrow$ Gọi AI Hybrid RAG build PC 25 triệu (`Fallback: False`).

### 4.2. Chạy Unit Test cho AI Service & Build Frontend
```powershell
python -m unittest discover -s ai-assistant-service/tests -v
npm --prefix frontend run build
```

### 4.3. Khởi tạo / Kiểm tra CSDL (`database/`)
* Khi chạy Docker Compose, PostgreSQL và MongoDB được tự động khởi tạo và nạp dữ liệu mẫu.
* Toàn bộ schema SQL và JSON sản phẩm đã được xuất sẵn trong thư mục [`database/`](../database/README.md):
  * `database/auth_db.sql`
  * `database/order_db.sql`
  * `database/catalog_db_products.json`

---

## 5. Khắc phục Sự cố Thường gặp

| Lỗi gặp phải | Nguyên nhân | Cách xử lý |
| :--- | :--- | :--- |
| `open //./pipe/dockerDesktopLinuxEngine...` | Docker Desktop chưa bật | Mở Docker Desktop trên Windows, chờ khởi động xong rồi chạy lại `docker compose up -d`. |
| `Conflict. The container name ... is already in use` | Có container trùng tên từ dự án khác | Chạy `docker ps -a`, xóa container cũ bị trùng (`docker rm <id>`) hoặc `docker compose down`. |
| `port is already allocated: 8080/8081/8082/5432` | Dịch vụ hoặc container khác đang chiếm cổng | Dừng dịch vụ/container đang giữ cổng đó trước khi chạy `docker compose up -d`. |
| Quên build Maven trước khi chạy Docker | Trong `target/` chưa có file `.jar` | Chạy `mvn clean package -DskipTests` trước khi chạy `docker compose up -d --build`. |
