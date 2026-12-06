# HƯỚNG DẪN CÀI ĐẶT, VẬN HÀNH VÀ SỬ DỤNG HỆ THỐNG
## DỰ ÁN: SÀN THƯƠNG MẠI ĐIỆN TỬ ĐỒ CÔNG NGHỆ & LINH KIỆN MÁY TÍNH (TECH ECOMMERCE)
### HỌC PHẦN: PHÁT TRIỂN PHẦN MỀM HƯỚNG DỊCH VỤ (BÀI TẬP LỚN TX2)

---

### THÔNG TIN TÁC GIẢ & HỌC TẬP
- **Sinh viên thực hiện:** **Lê Minh Tuyên**
- **Mã sinh viên:** **2024609044**
- **Lớp / Khóa:** Đại học Chính quy - Khoa Công nghệ Thông tin
- **Trường:** Đại học Công nghiệp Hà Nội (HaUI)
- **Giảng viên hướng dẫn:** **ThS. Hà Mạnh Đào**
- **Thời gian hoàn thiện:** Tháng 11/2026

---

> [!NOTE]  
> **MỤC ĐÍCH CỦA TÀI LIỆU NÀY:**  
> Tài liệu này được biên soạn theo phương pháp **"Cầm tay chỉ việc (Step-by-Step for Absolute Beginners)"**. Bất kỳ ai, kể cả người chưa từng tiếp xúc với kiến trúc Microservices, Spring Cloud hay Docker, chỉ cần làm theo tuần tự từng bước trong tài liệu này là có thể tự cài đặt, vận hành và kiểm thử trơn tru toàn bộ hệ thống trên máy tính của mình.

---

## MỤC LỤC CHI TIẾT
1. [Tổng quan về Hệ thống & Bảng Tra cứu Nhanh](#1-tổng-quan-về-hệ-thống--bảng-tra-cứu-nhanh)
2. [Danh mục Công cụ Cần thiết & Hướng dẫn Cài đặt Môi trường](#2-danh-mục-công-cụ-cần-thiết--hướng-dẫn-cài-đặt-môi-trường)
   - 2.1. Cài đặt Java 21 LTS (JDK 21)
   - 2.2. Cài đặt Apache Maven (3.9+)
   - 2.3. Cài đặt Docker Desktop & Cấu hình WSL2 (Tối ưu RAM)
   - 2.4. Công cụ kiểm thử (PowerShell / Postman / Trình duyệt)
3. [Hướng dẫn Cài đặt & Khởi động Toàn bộ Hệ thống (1-Click Docker)](#3-hướng-dẫn-cài-đặt--khởi-động-toàn-bộ-hệ-thống-1-click-docker)
4. [Hướng dẫn Vận hành & Trải nghiệm Từng Tính năng (User Guide)](#4-hướng-dẫn-vận-hành--trải-nghiệm-từng-tính-năng-user-guide)
   - 4.1. Cách 1: Chạy kiểm thử tự động toàn diện bằng script (Khuyên dùng)
   - 4.2. Cách 2: Trải nghiệm giao diện quản trị RabbitMQ Dashboard
   - 4.3. Cách 3: Trải nghiệm luồng Server-Sent Events (SSE) thời gian thực
   - 4.4. Cách 4: Kiểm thử từng API thủ công bằng lệnh cURL / Postman
5. [Bảng Xử lý Sự cố & Lỗi Thường gặp (Troubleshooting / FAQ)](#5-bảng-xử-lý-sự-cố--lỗi-thường-gặp-troubleshooting--faq)
6. [Cẩm nang Trả lời Vấn đáp Bảo vệ Đồ án trước Giảng viên](#6-cẩm-nang-trả-lời-vấn-đáp-bảo-vệ-đồ-án-trước-giảng-viên)

---

## 1. Tổng quan về Hệ thống & Bảng Tra cứu Nhanh

Hệ thống bao gồm **5 Microservices độc lập**, **3 dịch vụ cơ sở hạ tầng (PostgreSQL, MongoDB, RabbitMQ)** được điều phối tự động bởi Docker Compose:

```mermaid
flowchart LR
    User["Người dùng / Trình duyệt / Postman"] -->|Cổng 8080| Gateway["api-gateway<br/>(Cổng vào duy nhất)"]
    Gateway -->|Cổng 8082| Auth["auth-service<br/>(Đăng nhập / JWT)"]
    Gateway -->|Cổng 8081| Catalog["catalog-service<br/>(Danh mục WebFlux)"]
    Gateway -->|Cổng 8083| Order["order-service<br/>(Đơn hàng DDD)"]
    Gateway -->|Cổng 8084| Notif["notification-service<br/>(Thông báo Quarkus)"]

    Auth --> Postgres[("PostgreSQL:5432")]
    Order --> Postgres
    Catalog --> Mongo[("MongoDB:27017")]
    Order -.->|Bắn sự kiện| RabbitMQ{{"RabbitMQ:5672"}}
    RabbitMQ -.->|Hứng sự kiện| Notif
```

### 📌 BẢNG TRA CỨU CỔNG & TÀI KHOẢN MẶC ĐỊNH

| Thành phần / Dịch vụ | Cổng (Port) | Địa chỉ URL Truy cập | Tài khoản / Mật khẩu mặc định | Ghi chú vai trò |
| :--- | :---: | :--- | :--- | :--- |
| **API Gateway** | **8080** | `http://localhost:8080` | *(Không yêu cầu)* | **Cổng vào duy nhất** của toàn bộ hệ thống, kiểm tra JWT tập trung |
| **Catalog Service** | **8081** | `http://localhost:8081` | *(Không yêu cầu)* | Quản lý linh kiện máy tính, hỗ trợ WebFlux Non-blocking & SSE Stream |
| **Auth Service** | **8082** | `http://localhost:8082` | Tài khoản mẫu: `admin` / `admin123`<br>hoặc: `tuyenlm` / `password123` | Đăng ký, đăng nhập và cấp phát mã JSON Web Token (JWT) |
| **Order Service** | **8083** | `http://localhost:8083` | *(Cần Bearer JWT Token)* | Đặt hàng linh kiện, áp dụng Tactical DDD và chốt giá (Price Snapshot) |
| **Notification Service** | **8084** | `http://localhost:8084` | *(Không yêu cầu)* | Xây dựng bằng **Quarkus**, tiêu thụ cực ít RAM (< 35MB), lắng nghe RabbitMQ |
| **RabbitMQ Dashboard** | **15672** | `http://localhost:15672` | Username: `guest`<br>Password: `guest` | **Giao diện Web trực quan** xem hàng đợi (Queues) và tin nhắn thời gian thực |
| **PostgreSQL Database** | **5432** | `localhost:5432` | Username: `postgres`<br>Password: `postgrespassword` | Lưu CSDL `auth_db` và `order_db` |
| **MongoDB Database** | **27017** | `localhost:27017` | *(Kết nối mặc định không mật khẩu)* | Lưu CSDL `catalog_db` chứa thông số linh kiện động |

---

## 2. Danh mục Công cụ Cần thiết & Hướng dẫn Cài đặt Môi trường

Để chạy dự án từ đầu, máy tính của bạn (Windows 10/11, macOS hoặc Linux) cần có các công cụ sau:

### 2.1. Cài đặt Java 21 LTS (Bắt buộc)
- **Phiên bản:** Eclipse Temurin 21 (LTS) hoặc Microsoft OpenJDK 21.
- **Link tải:** [https://adoptium.net/temurin/releases/?version=21](https://adoptium.net/temurin/releases/?version=21)
- **Kiểm tra sau khi cài:** Mở PowerShell hoặc Command Prompt gõ:
  ```powershell
  java -version
  ```
  *Kết quả hợp lệ:* Xuất hiện dòng chữ `openjdk version "21.x.x"`.

### 2.2. Cài đặt Apache Maven (3.9 trở lên)
- **Link tải:** [https://maven.apache.org/download.cgi](https://maven.apache.org/download.cgi) (chọn file `apache-maven-3.9.x-bin.zip`).
- **Cách cài:** Giải nén vào ổ đĩa (ví dụ `C:\install\apache-maven-3.9.14`) rồi thêm đường dẫn thư mục `bin` vào biến môi trường hệ thống (`PATH`).
- **Kiểm tra sau khi cài:**
  ```powershell
  mvn -version
  ```
  *Kết quả hợp lệ:* Xuất hiện `Apache Maven 3.9.x`.

### 2.3. Cài đặt Docker Desktop & Cấu hình Giới hạn RAM (Bắt buộc)
- **Link tải:** [https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)
- **Yêu cầu hệ thống:** Bật tính năng **Virtualization (Ảo hóa)** trong BIOS và cài đặt WSL2 (Windows Subsystem for Linux).
- **Mẹo tối ưu RAM (Đặc biệt quan trọng cho máy 16GB hoặc 8GB RAM):**
  Tạo hoặc mở file `C:\Users\<Tên_User>\.wslconfig` và thêm vào nội dung sau để Windows không bị Docker chiếm dụng hết RAM:
  ```ini
  [wsl2]
  memory=5GB
  swap=1GB
  processors=4
  ```
- **Kiểm tra Docker:** Bật Docker Desktop lên, đợi biểu tượng cá voi ở góc dưới thanh Taskbar chuyển sang màu xanh lá cây. Gõ lệnh kiểm tra:
  ```powershell
  docker --version
  docker compose version
  ```

---

## 3. Hướng dẫn Cài đặt & Khởi động Toàn bộ Hệ thống (1-Click Docker)

Hệ thống đã được đóng gói hoàn chỉnh bằng Docker Compose. Bạn chỉ cần thực hiện đúng **3 bước** sau:

### Bước 1: Mở Terminal tại thư mục gốc của dự án
Mở PowerShell hoặc VS Code Terminal tại thư mục dự án:
```powershell
cd d:\MicroService-Projects\tech-ecommerce
```

### Bước 2: Biên dịch các dự án Java sang file JAR
Chạy lệnh đóng gói Maven (tự động bỏ qua các bài test để biên dịch nhanh nhất):
```powershell
mvn clean package -DskipTests
```
> [!TIP]
> Quá trình này sẽ dịch toàn bộ 5 Microservices (`catalog-service`, `auth-service`, `order-service`, `api-gateway`, `notification-service`). Bạn chỉ cần đợi khoảng 1 phút đến khi màn hình báo `BUILD SUCCESS` cho toàn bộ các module.

### Bước 3: Khởi chạy toàn bộ hệ thống bằng Docker Compose
Gõ đúng một dòng lệnh sau:
```powershell
docker compose up -d --build
```

**Quá trình diễn ra tự động:**
1. Docker sẽ tự động tải các Image chính thống: `postgres:16-alpine`, `mongo:7.0`, `rabbitmq:3.13-management-alpine`.
2. Tạo mạng ảo nội bộ `micro-net`.
3. Tự động chạy script `scripts/init-postgres.sql` để tạo sẵn 2 database `auth_db` và `order_db`.
4. Khởi chạy 5 container microservices với giới hạn tài nguyên nghiêm ngặt (chỉ tốn khoảng 3GB RAM).

### Bước 4: Kiểm tra trạng thái hoạt động của các container
Sau khoảng 20-30 giây khi các container đã khởi động xong, chạy lệnh:
```powershell
docker compose ps
```
*Kết quả lý tưởng:* Cả 8 service (`postgres`, `mongo`, `rabbitmq`, `api-gateway`, `catalog-service`, `auth-service`, `order-service`, `notification-service`) đều ở trạng thái `running` (hoặc `healthy`).

---

## 4. Hướng dẫn Vận hành & Trải nghiệm Từng Tính năng (User Guide)

Bạn có thể kiểm thử và trải nghiệm hệ thống theo nhiều cách từ đơn giản nhất (1 dòng lệnh) đến chi tiết từng API:

### 4.1. Cách 1: Chạy kiểm thử tự động toàn diện bằng script (Khuyên dùng)
Tôi đã viết sẵn một kịch bản kiểm thử tự động mô phỏng trọn vẹn luồng khách hàng từ A đến Z. Bạn chỉ cần chạy lệnh sau trong PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File ./scripts/test-system.ps1
```

**Màn hình sẽ hiển thị kết quả kiểm thử trực quan qua 5 chặng:**
1. `[1/5] Kiểm tra Health Checks`: Báo xanh `[OK]` cho cả 5 microservices.
2. `[2/5] Kiểm tra Auth Service & Cấp phát JWT Token`: Đăng nhập tài khoản `admin` thành công và trích xuất chuỗi mã hóa Token.
3. `[3/5] Kiểm tra Catalog Service (WebFlux Non-blocking)`: Lấy về 4 linh kiện máy tính mẫu (CPU Ryzen 5 7600X, VGA RTX 4070S, RAM DDR5 Corsair, SSD Samsung 990 Pro) lưu từ MongoDB.
4. `[4/5] Kiểm tra Đặt hàng (Order Service)`: Gửi đơn hàng kèm Token xác thực qua Gateway -> Order Service tính tiền bằng Value Object `Money`, lưu đơn vào PostgreSQL và bắn sự kiện sang RabbitMQ.
5. `[5/5] Kiểm tra Notification Service (Quarkus AMQP Consumer)`: Xác nhận Quarkus đã bắt được sự kiện từ RabbitMQ và mô phỏng gửi email cho khách.

---

### 4.2. Cách 2: Trải nghiệm giao diện quản trị RabbitMQ Dashboard trực quan
1. Mở trình duyệt web bất kỳ (Chrome, Edge, Cốc Cốc, Firefox).
2. Truy cập địa chỉ: **`http://localhost:15672`**
3. Điền thông tin đăng nhập:
   - **Username:** `guest`
   - **Password:** `guest`
4. **Trải nghiệm thực tế:**
   - Bấm vào tab **Queues**: Bạn sẽ thấy hàng đợi tên là `order.created`.
   - Bấm vào tab **Exchanges**: Bạn sẽ thấy bộ định tuyến tên là `order.exchange`.
   - Mỗi khi bạn tạo một đơn hàng mới ở Order Service, biểu đồ tin nhắn tại đây sẽ nhảy sóng theo thời gian thực!

---

### 4.3. Cách 3: Trải nghiệm luồng Server-Sent Events (SSE) thời gian thực của Catalog Service
1. Mở trình duyệt web và truy cập địa chỉ:
   **`http://localhost:8080/api/products/stream`**
2. Trình duyệt sẽ mở một kết nối liên tục (Event Stream). 
3. Mỗi khi có một linh kiện máy tính mới được thêm vào hoặc cập nhật giá, thông tin sẽ tự động nhảy ra màn hình mà **không cần người dùng phải bấm F5 tải lại trang**. Đây là minh chứng rõ rệt nhất cho công nghệ **Spring WebFlux phi phong tỏa**!

---

### 4.4. Cách 4: Kiểm thử từng API thủ công bằng lệnh cURL (hoặc Postman)

#### Kịch bản A: Đăng ký một tài khoản mới
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "tuyen2024",
    "password": "mypassword123",
    "email": "tuyen.le@example.com",
    "fullName": "Lê Minh Tuyên",
    "role": "ROLE_CUSTOMER"
  }'
```

#### Kịch bản B: Đăng nhập hệ thống để nhận JWT Token
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```
> Kết quả trả về sẽ có trường `"token": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."`. Bạn hãy copy chuỗi token này để dùng cho bước đặt hàng.

#### Kịch bản C: Xem danh mục linh kiện máy tính (Có thể lọc theo loại)
- Xem tất cả linh kiện:
  ```bash
  curl -X GET http://localhost:8080/api/products
  ```
- Lọc riêng linh kiện CPU:
  ```bash
  curl -X GET "http://localhost:8080/api/products?category=CPU"
  ```

#### Kịch bản D: Thêm linh kiện mới với thông số kỹ thuật động (Dynamic Hardware Specs)
```bash
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "MAIN-MSI-B650-TOMAHAWK",
    "name": "Bo mạch chủ MSI MAG B650 TOMAHAWK WIFI",
    "category": "MAINBOARD",
    "brand": "MSI",
    "price": 5490000,
    "stock": 30,
    "attributes": {
      "socket": "AM5",
      "formFactor": "ATX",
      "ramSlots": 4,
      "maxRam": "192GB DDR5",
      "wifi": "Wi-Fi 6E"
    }
  }'
```

#### Kịch bản E: Đặt hàng linh kiện qua Gateway (Bắt buộc phải có JWT Token)
```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <DÁN_CHUỖI_TOKEN_VÀO_ĐÂY>" \
  -d '{
    "customerId": 1,
    "customerName": "Lê Minh Tuyên",
    "customerEmail": "tuyenlm@haui.edu.vn",
    "shippingAddress": "Khoa CNTT - Đại học Công nghiệp Hà Nội",
    "notes": "Linh kiện điện tử dễ vỡ, xin nhẹ tay",
    "items": [
      {
        "productId": "CPU-AMD-R5-7600X",
        "productName": "CPU AMD Ryzen 5 7600X",
        "unitPrice": 5790000,
        "quantity": 1
      }
    ]
  }'
```
> [!IMPORTANT]
> Nếu bạn thử bỏ header `-H "Authorization: Bearer ..."` đi và gửi request, API Gateway sẽ ngay lập tức chặn lại và trả về lỗi **HTTP 401 Unauthorized**. Điều này chứng minh cơ chế an ninh tập trung của Gateway đang hoạt động hoàn hảo!

#### Kịch bản F: Xem danh sách các thông báo đã gửi tại Quarkus Notification Service
```bash
curl -X GET http://localhost:8080/api/notifications
```

---

## 5. Bảng Xử lý Sự cố & Lỗi Thường gặp (Troubleshooting / FAQ)

| Hiện tượng / Thông báo lỗi | Nguyên nhân gốc rễ | Hướng dẫn cách xử lý từng bước |
| :--- | :--- | :--- |
| **`error during connect: ... open //./pipe/dockerDesktopLinuxEngine...`** | Ứng dụng Docker Desktop chưa được bật trên Windows. | Mở Start Menu -> gõ tìm `Docker Desktop` và nhấn mở. Đợi khoảng 20 giây cho icon cá voi chuyển sang màu xanh lá cây rồi mới chạy lại lệnh `docker compose`. |
| **`port is already allocated: 5432` (hoặc 27017, 8080)** | Máy tính của bạn đã có một phần mềm khác đang chiếm cổng đó (ví dụ: PostgreSQL hoặc MongoDB cài trực tiếp trên Windows trước đây). | **Cách 1:** Mở `Services.msc` trên Windows, tìm service PostgreSQL/MongoDB cũ và bấm `Stop`.<br>**Cách 2:** Đổi cổng bên ngoài trong file `docker-compose.yml` (ví dụ `"5433:5432"`). |
| **Máy tính bị đơ, quạt kêu to hoặc báo tràn RAM** | WSL2 của Docker Desktop mặc định ngốn hết 50-80% RAM của máy tính. | Tạo file `C:\Users\<Tên_bạn>\.wslconfig`, dán nội dung `[wsl2]\nmemory=4GB` (giới hạn 4GB RAM) rồi mở PowerShell gõ `wsl --shutdown` để khởi động lại WSL2. |
| **Gửi request đặt hàng bị lỗi `401 Unauthorized`** | Thiếu từ khóa `Bearer ` trước chuỗi Token hoặc Token đã hết hạn. | Lấy lại token mới từ API `/api/auth/login`. Trong header cần viết đúng cú pháp: `Authorization: Bearer <chuỗi_token>`. |
| **Lệnh `mvn` báo `'mvn' is not recognized...`** | Chưa cài đặt Maven hoặc chưa thêm đường dẫn `bin` vào biến môi trường `PATH`. | Tải Maven về, giải nén và cấu hình biến môi trường `PATH` theo hướng dẫn tại Mục 2.2 của tài liệu này. |

---

## 6. Cẩm nang Trả lời Vấn đáp Bảo vệ Đồ án trước Giảng viên

Khi thầy Hà Mạnh Đào hoặc hội đồng chấm thi đặt câu hỏi, sinh viên Lê Minh Tuyên có thể tự tin trả lời theo các gợi ý chuẩn mực sau:

### Câu hỏi 1: "Tại sao em lại tách hệ thống thành nhiều Service và có những CSDL khác nhau?"
> **Trả lời:**  
> *"Thưa thầy, hệ thống áp dụng nguyên lý **Polyglot Persistence (Lưu trữ đa mô hình)** và **Database-per-Service**:*  
> *- Đối với `catalog-service`, do thông số linh kiện phần cứng (CPU, GPU, RAM) rất đa dạng và thay đổi liên tục, em sử dụng **MongoDB (NoSQL Document)** để lưu các thuộc tính dưới dạng JSON động linh hoạt mà không cần thay đổi cấu trúc bảng CSDL.*  
> *- Đối với `auth-service` và `order-service`, dữ liệu đơn hàng và tài khoản đòi hỏi tính toàn vẹn giao dịch và bảo đảm chuẩn ACID khắt khe nên em sử dụng **PostgreSQL (RDBMS)**.*  
> *- Mỗi service sở hữu CSDL riêng biệt giúp hệ thống đạt tính độc lập cao (Loose Coupling), nếu Catalog Service bảo trì thì Auth và Order vẫn hoạt động bình thường."*

### Câu hỏi 2: "Spring WebFlux ở `catalog-service` khác gì so với Spring MVC thông thường?"
> **Trả lời:**  
> *"Thưa thầy, Spring MVC truyền thống hoạt động theo cơ chế **Blocking I/O (One Thread per Request)**, mỗi kết nối chiếm 1 luồng xử lý, khi có hàng nghìn người cùng xem Flash Sale thì máy chủ sẽ cạn kiệt Thread và bị treo.*  
> *Ngược lại, em sử dụng **Spring WebFlux kết hợp Netty Server** theo mô hình **Reactive Non-blocking I/O (Event Loop)**. Chỉ cần một số lượng nhỏ luồng nhưng hệ thống có thể xử lý đồng thời hàng chục nghìn kết nối mà không bị nghẽn. Đồng thời, WebFlux cho phép em triển khai endpoint **Server-Sent Events (SSE)** `/stream` để đẩy luồng cập nhật giá linh kiện thời gian thực xuống Client mà không cần người dùng bấm tải lại trang."*

### Câu hỏi 3: "Tại sao em lại chọn Quarkus cho `notification-service` mà không dùng tiếp Spring Boot?"
> **Trả lời:**  
> *"Thưa thầy, `notification-service` là một service chỉ làm nhiệm vụ lắng nghe message nền từ RabbitMQ và gửi email, không cần quá nhiều nghiệp vụ nặng nề. Em áp dụng **Quarkus (Supersonic Subatomic Java)** để tối ưu hóa tài nguyên máy chủ:*  
> *- Một service Spring Boot thông thường ngốn từ **150MB đến 250MB RAM**.*  
> *- Trong khi đó, Quarkus chỉ tiêu thụ từ **25MB đến 35MB RSS RAM**, và thời gian khởi động tính bằng mili-giây.*  
> *Việc kết hợp này thể hiện đúng tinh thần kiến trúc Microservices: lựa chọn công nghệ phù hợp nhất cho từng bài toán nghiệp vụ cụ thể (Right tool for the right job)."*

### Câu hỏi 4: "Em áp dụng Tactical DDD ở đâu và giải quyết bài toán gì?"
> **Trả lời:**  
> *"Thưa thầy, em hiện thực hóa Tactical DDD tại `order-service`:*  
> *1. **Aggregate Root `Order`:** Đóng gói toàn bộ logic đơn hàng và bảo vệ các bất biến (Invariants) — ví dụ: chỉ cho phép hủy đơn hoặc thêm mặt hàng khi đơn đang ở trạng thái `PENDING`.*  
> *2. **Value Object `Money`:** Đóng gói đại lượng tiền tệ gồm `amount` và `currency` (VND), ngăn chặn triệt để lỗi làm tròn số thực của kiểu float/double trong tính toán tài chính.*  
> *3. **Price Snapshot (Chốt giá):** Do giá linh kiện máy tính biến động liên tục, khi khách bấm đặt hàng, hệ thống gọi qua **Anti-Corruption Layer (CatalogClient)** để lấy giá niêm yết và chốt cứng đơn giá vào bảng `order_items`. Sau này dù Catalog có tăng giá thì đơn hàng đã đặt của khách vẫn được giữ nguyên giá ban đầu."*

---

### TỔNG KẾT
Tài liệu này cung cấp đầy đủ thông tin để bất kỳ ai cũng có thể làm chủ hệ thống. Chúc sinh viên **Lê Minh Tuyên (MSV: 2024609044)** bảo vệ bài tập lớn TX2 học phần Phát triển phần mềm hướng dịch vụ đạt kết quả xuất sắc nhất!
