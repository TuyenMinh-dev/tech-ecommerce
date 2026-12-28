-- =============================================================================
-- CSDL: auth_db (PostgreSQL 16) - Dịch vụ auth-service
-- Lưu trữ tài khoản người dùng và mã xác thực OTP qua Email
-- =============================================================================

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    full_name VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'ROLE_CUSTOMER',
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS otp_verifications (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(100) NOT NULL,
    code VARCHAR(10) NOT NULL,
    purpose VARCHAR(30) NOT NULL, -- REGISTER | RESET_PASSWORD
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_otp_email_purpose ON otp_verifications (email, purpose, used);

-- Ghi chú: Khi auth-service khởi động, DataInitializer tự động mã hóa BCrypt và nạp 2 tài khoản mẫu:
--   1. username: 'admin'   | password: 'admin123'    | role: 'ROLE_ADMIN'
--   2. username: 'tuyenlm' | password: 'password123' | role: 'ROLE_CUSTOMER'
