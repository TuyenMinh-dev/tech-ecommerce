# Cơ sở Dữ liệu Hệ thống Tech Ecommerce (Polyglot Persistence)

Hệ thống áp dụng mô hình **Database-per-Service & Polyglot Persistence** gồm 3 cơ sở dữ liệu độc lập:

| Database | Hệ quản trị | Service sở hữu | Bảng / Collection | Mục đích |
| :--- | :--- | :--- | :--- | :--- |
| **`auth_db`** | PostgreSQL 16 (`:5432`) | `auth-service` | `users`, `otp_verifications` | Quản lý tài khoản, vai trò, mật khẩu BCrypt và mã xác thực OTP Email |
| **`order_db`** | PostgreSQL 16 (`:5432`) | `order-service` | `orders`, `order_items` | Lưu đơn hàng DDD, Value Object `Money`, chốt giá (Price Snapshot) |
| **`catalog_db`** | MongoDB 7.0 (`:27017`) | `catalog-service` | `products` | Lưu danh mục linh kiện máy tính với thông số kỹ thuật động (`attributes`) và `imageUrl` |

---

## Cách khởi tạo & nạp dữ liệu

### 1. Khi chạy bằng Docker Compose (Tự động 100%)
* Script [`scripts/init-postgres.sql`](../scripts/init-postgres.sql) tự động tạo `auth_db` và `order_db`.
* Spring Data JPA (`ddl-auto: update`) và `DataInitializer` tự động tạo bảng + nạp sẵn tài khoản mẫu (`admin` / `admin123`, `tuyenlm` / `password123`) và **16 linh kiện máy tính chuẩn** vào MongoDB.

### 2. Nạp thủ công (khi kiểm tra riêng từng CSDL)
* **PostgreSQL (`auth_db` & `order_db`):**
  ```bash
  psql -U postgres -d auth_db -f database/auth_db.sql
  psql -U postgres -d order_db -f database/order_db.sql
  ```
* **MongoDB (`catalog_db`):**
  ```bash
  mongoimport --db catalog_db --collection products --jsonArray --file database/catalog_db_products.json
  ```
  Hoặc mở **MongoDB Compass** kết nối `mongodb://localhost:27017`, chọn DB `catalog_db` $\rightarrow$ Collection `products` $\rightarrow$ **Add Data / Import JSON** chọn file `catalog_db_products.json`.
