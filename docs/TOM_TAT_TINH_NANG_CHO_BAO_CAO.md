# TỔNG HỢP KIẾN TRÚC & TÍNH NĂNG PHỤC VỤ VIẾT BÁO CÁO (BTL LẦN 1 - 10/12/2026)

Tài liệu này tổng hợp ngắn gọn, chính xác toàn bộ những gì hệ thống **Tech Ecommerce Microservices + AI Hybrid RAG** đã xây dựng và kiểm thử tính đến ngày **10/12/2026**, phục vụ trực tiếp cho việc biên soạn Báo cáo nộp lần 1.

---

## 1. Tên đề tài & Mục tiêu
* **Tên đề tài:** *Phân tích, thiết kế và phát triển hệ thống sàn thương mại điện tử linh kiện máy tính và thiết bị công nghệ trên cơ sở kiến trúc Microservices tích hợp AI, RAG theo phương pháp DDD.*
* **Tác giả:** Lê Minh Tuyên (MSV: `2024609044` - Khoa CNTT - Đại học Công nghiệp Hà Nội)
* **Giảng viên hướng dẫn:** ThS. Hà Mạnh Đào

---

## 2. Các Thành phần Chính của Hệ thống (10 Containers)

### 2.1. Giao diện Web Thương mại Điện tử (`frontend` — React 18 + TypeScript + Vite + Nginx)
* **Siêu thị Linh kiện:** Bố cục Bento Hero, menu danh mục (`CPU`, `MAINBOARD`, `GPU`, `RAM`, `STORAGE`, `PSU`), thanh tìm kiếm toàn cục, lọc theo hãng & sắp xếp theo giá, bộ hình ảnh 16 linh kiện (`frontend/public/images/products/*.svg`), modal chi tiết thông số kỹ thuật (`ProductDetailModal`).
* **Trợ lý AI Build PC (RAG):** Nhập câu hỏi tự nhiên chỉ 1 ô nhập (VD: *"Tư vấn bộ PC 25 triệu chơi Black Myth Wukong"*), hiển thị cấu hình 6 món, thanh tiến độ tối ưu ngân sách, 3 dòng kiểm tra tương thích phần cứng, trích dẫn tài liệu RAG và nút **Thêm cả bộ vào giỏ hàng**.
* **Xác thực & Tài khoản (`AuthModal`):** Đăng nhập JWT, Đăng ký xác thực mã OTP Email, Quên mật khẩu qua OTP và Đổi mật khẩu.
* **Giỏ hàng, Đặt hàng & Thông báo (`CartDrawer`, `OrdersView`):** Đặt hàng qua API Gateway (bắt buộc JWT), thanh toán/hủy đơn và xem thông báo RabbitMQ từ Quarkus.

### 2.2. Cổng giao tiếp API Gateway (`api-gateway` — Port 8080)
* Xây dựng trên **Spring Cloud Gateway (WebFlux Reactive)**.
* Định tuyến tập trung: `/api/auth/**`, `/api/products/**`, `/api/orders/**` (gắn `AuthenticationFilter` kiểm tra JWT), `/api/notifications/**`, `/api/ai/**`.

### 2.3. Quản lý Danh mục Linh kiện (`catalog-service` — Port 8081)
* **Spring WebFlux + Reactive MongoDB (`catalog_db`)**.
* Mô hình Document linh hoạt lưu `attributes` JSON (Socket, VRAM, Bus RAM, TDP, công suất nguồn khuyến nghị) và trường `imageUrl`.
* Tự động seed **16 linh kiện máy tính thực tế** (`DataInitializer.java`) phủ phân khúc từ ~12.7 triệu đến trên 35 triệu; hỗ trợ luồng **Server-Sent Events (`/api/products/stream`)**.

### 2.4. Xác thực & Quản lý Tài khoản (`auth-service` — Port 8082)
* **Spring Boot + Spring Security + JJWT + Spring Mail + PostgreSQL (`auth_db`)**.
* Bảng `users` (mã hóa mật khẩu BCrypt, `emailVerified`) và bảng `otp_verifications` (mã OTP 6 số, thời hạn 5 phút).
* Các luồng nghiệp vụ:
  * Gửi mã OTP qua Gmail SMTP (`EmailService`, tự động chuyển chế độ Demo simulation nếu chưa khai báo mật khẩu SMTP).
  * Đăng ký có xác thực OTP, Đăng nhập cấp JWT, Quên mật khẩu/Đặt lại mật khẩu qua OTP, Đổi mật khẩu khi đã đăng nhập JWT.

### 2.5. Quản lý Đơn hàng theo Tactical DDD (`order-service` — Port 8083)
* **Spring Boot + Spring Data JPA + RabbitMQ + PostgreSQL (`order_db`)**.
* **Tactical DDD:** Aggregate Root `Order` (bảo vệ bất biến trạng thái `PENDING` / `PAID` / `CANCELLED`), Value Object `Money`, **Price Snapshot** chốt cứng giá bán vào `order_items` tại thời điểm đặt hàng.
* Sau khi lưu đơn hàng thành công, phát sự kiện `OrderCreatedEvent` lên RabbitMQ exchange `order.exchange` (routing key `order.created`).

### 2.6. Dịch vụ Thông báo Bất đồng bộ (`notification-service` — Port 8084)
* **Quarkus 3.15 LTS + SmallRye Reactive Messaging RabbitMQ**.
* Lắng nghe hàng đợi `order.created`, ghi nhận lịch sử thông báo và mô phỏng gửi email xác nhận đơn hàng với mức tiêu thụ RAM rất thấp (< 35MB RSS).

### 2.7. Dịch vụ AI Tư vấn Build PC Hybrid RAG (`ai-assistant-service` — Port 8085)
* **Python FastAPI**, tổ chức phân lớp theo DDD (`app/api/`, `app/schemas/`, `app/services/`, `app/data/`).
* Kết hợp **Hybrid RAG**:
  1. **Truy xuất dữ liệu có cấu trúc (`catalog_client.py`):** Gọi trực tiếp `GET /api/products` sang `catalog-service` (có danh sách dự phòng 16 món khi mất kết nối).
  2. **Bộ giải Nghiệp vụ Cứng (`pc_builder.py`):** Bóc tách ngân sách tiếng Việt (`"25 triệu"`, `"25.5tr"`, `"15tr5"`, `"18.000.000"`), nhận diện mục đích (`gaming`, `design_ai`, `office`) và kiểm tra 3 ràng buộc vật lý bắt buộc (**CPU Socket == Mainboard Socket**, **RAM DDR4/DDR5 khớp Mainboard**, **Công suất PSU >= Khuyến nghị GPU**).
  3. **RAG Ngữ nghĩa (`knowledge_rag.py`):** Đọc file kiến thức [`hardware_knowledge.md`](../ai-assistant-service/app/data/hardware_knowledge.md), cắt đoạn (Chunking) theo tiêu đề & dòng, chuẩn hóa dấu tiếng Việt, tính trọng số TF-IDF + độ tương đồng **Cosine Similarity** kèm nguồn trích dẫn.
  4. **Sinh câu trả lời (`llm_advisor.py`):** Gắn ngữ cảnh vào Prompt Template bám sát dữ liệu kho; hỗ trợ gọi **Gemini 2.0 Flash** khi có `GEMINI_API_KEY` hoặc tự tổng hợp câu trả lời chuẩn xác qua `local-grounded-rag`.

---

## 3. Danh sách Cơ sở Dữ liệu Nộp kèm (`database/`)
* [`database/auth_db.sql`](../database/auth_db.sql): Schema 2 bảng `users`, `otp_verifications`.
* [`database/order_db.sql`](../database/order_db.sql): Schema 2 bảng `orders`, `order_items` + đơn hàng mẫu.
* [`database/catalog_db_products.json`](../database/catalog_db_products.json): 16 linh kiện MongoDB dạng JSON chuẩn.

---

## 4. Kết quả Kiểm thử Thực tế Đã Ghi nhận
1. **Biên dịch toàn bộ 5 service Java (`mvn clean package -DskipTests`):** `BUILD SUCCESS`.
2. **Đóng gói giao diện React (`npm --prefix frontend run build`):** Biên dịch TypeScript & Vite thành công (`0` lỗi).
3. **Unit Test AI Service (`python -m unittest discover -s ai-assistant-service/tests -v`):** **6/6 test case PASS** (parser ngân sách, nhận diện mục đích, cấu hình 25M/38M/10M, truy xuất Cosine RAG, API `/`, `/api/ai/health`, `/api/ai/chat`).
4. **Kiểm thử End-to-End Docker (`scripts/test-system.ps1` + kiểm tra OTP):**
   * Health Check 6/6 microservices đều `UP`.
   * OTP Register, Forgot Password, Reset Password, Change Password, JWT Login qua Gateway `:8080` đều trả về `200`/`201`.
   * Đặt đơn hàng tạo mã `ORD-...`, Quarkus nhận được sự kiện từ RabbitMQ, AI trả về bộ 6 linh kiện tương thích với `Fallback: False`.
