package com.haui.auth.service;

import com.haui.auth.dto.AuthResponse;
import com.haui.auth.dto.ChangePasswordRequest;
import com.haui.auth.dto.LoginRequest;
import com.haui.auth.dto.RegisterRequest;
import com.haui.auth.dto.ResetPasswordRequest;
import com.haui.auth.dto.SendOtpRequest;
import com.haui.auth.model.OtpVerification;
import com.haui.auth.model.User;
import com.haui.auth.repository.OtpVerificationRepository;
import com.haui.auth.repository.UserRepository;
import com.haui.auth.security.JwtUtil;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final OtpVerificationRepository otpRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Value("${auth.otp.expiry-minutes:5}")
    private int otpExpiryMinutes;

    @Value("${auth.otp.demo-mode:true}")
    private boolean otpDemoMode;

    @Transactional
    public Map<String, Object> sendOtp(SendOtpRequest req) {
        String email = req.getEmail() != null ? req.getEmail().trim().toLowerCase() : "";
        if (email.isBlank() || !email.contains("@")) {
            throw new IllegalArgumentException("Địa chỉ email không hợp lệ!");
        }

        String purpose = "RESET_PASSWORD".equalsIgnoreCase(req.getPurpose())
                ? "RESET_PASSWORD"
                : "REGISTER";

        if ("REGISTER".equals(purpose) && userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email '" + email + "' đã được sử dụng!");
        }
        if ("RESET_PASSWORD".equals(purpose) && !userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Không tìm thấy tài khoản nào gắn với email '" + email + "'!");
        }

        String code = String.valueOf(100_000 + SECURE_RANDOM.nextInt(900_000));
        OtpVerification otp = OtpVerification.builder()
                .email(email)
                .code(code)
                .purpose(purpose)
                .expiresAt(Instant.now().plus(otpExpiryMinutes, ChronoUnit.MINUTES))
                .used(false)
                .build();
        otpRepository.save(otp);

        boolean sentViaSmtp = emailService.sendOtpEmail(email, code, purpose, otpExpiryMinutes);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("sent", true);
        result.put("deliveryMode", sentViaSmtp ? "smtp" : "simulation");
        result.put("expiryMinutes", otpExpiryMinutes);
        result.put("message", sentViaSmtp
                ? "Đã gửi mã OTP về email " + email + ". Vui lòng kiểm tra hộp thư!"
                : "Chế độ Demo (chưa cấu hình Gmail SMTP): Hệ thống đã tạo mã OTP mô phỏng.");
        if (!sentViaSmtp && otpDemoMode) {
            result.put("demoOtp", code);
        }
        return result;
    }

    private void verifyAndConsumeOtp(String email, String code, String purpose) {
        OtpVerification otp = otpRepository
                .findTopByEmailAndPurposeAndUsedFalseOrderByCreatedAtDesc(email.trim().toLowerCase(), purpose)
                .orElseThrow(() -> new IllegalArgumentException("Chưa có mã OTP hợp lệ cho email này. Vui lòng gửi lại OTP!"));

        if (otp.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới!");
        }
        if (!otp.getCode().equals(code.trim())) {
            throw new IllegalArgumentException("Mã OTP không chính xác!");
        }
        otp.setUsed(true);
        otpRepository.save(otp);
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (req.getUsername() == null || req.getUsername().isBlank()) {
            throw new IllegalArgumentException("Tên đăng nhập không được để trống!");
        }
        if (req.getPassword() == null || req.getPassword().length() < 6) {
            throw new IllegalArgumentException("Mật khẩu phải có tối thiểu 6 ký tự!");
        }
        if (userRepository.existsByUsername(req.getUsername())) {
            throw new IllegalArgumentException("Tên đăng nhập '" + req.getUsername() + "' đã tồn tại!");
        }
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new IllegalArgumentException("Email '" + req.getEmail() + "' đã tồn tại!");
        }

        boolean verified = false;
        if (req.getOtpCode() != null && !req.getOtpCode().isBlank()) {
            verifyAndConsumeOtp(req.getEmail(), req.getOtpCode(), "REGISTER");
            verified = true;
        }

        String role = (req.getRole() != null && !req.getRole().isBlank())
                ? req.getRole().toUpperCase()
                : "ROLE_CUSTOMER";
        if (!role.startsWith("ROLE_")) {
            role = "ROLE_" + role;
        }

        User user = User.builder()
                .username(req.getUsername().trim())
                .password(passwordEncoder.encode(req.getPassword()))
                .email(req.getEmail().trim().toLowerCase())
                .fullName(req.getFullName())
                .role(role)
                .emailVerified(verified)
                .build();

        User saved = userRepository.save(user);
        log.info("Registered new user: {} (Role: {}, Verified: {})", saved.getUsername(), saved.getRole(), verified);

        String token = jwtUtil.generateToken(saved.getId(), saved.getUsername(), saved.getRole());

        return AuthResponse.builder()
                .token(token)
                .id(saved.getId())
                .username(saved.getUsername())
                .email(saved.getEmail())
                .role(saved.getRole())
                .build();
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByUsername(req.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("Tên đăng nhập hoặc mật khẩu không chính xác!"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Tên đăng nhập hoặc mật khẩu không chính xác!");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getUsername(), user.getRole());
        log.info("User logged in successfully: {}", user.getUsername());

        return AuthResponse.builder()
                .token(token)
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    @Transactional
    public Map<String, Object> resetPassword(ResetPasswordRequest req) {
        String email = req.getEmail() != null ? req.getEmail().trim().toLowerCase() : "";
        if (req.getNewPassword() == null || req.getNewPassword().length() < 6) {
            throw new IllegalArgumentException("Mật khẩu mới phải có tối thiểu 6 ký tự!");
        }
        if (req.getOtpCode() == null || req.getOtpCode().isBlank()) {
            throw new IllegalArgumentException("Vui lòng nhập mã OTP đã gửi về email!");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản gắn với email này!"));

        verifyAndConsumeOtp(email, req.getOtpCode(), "RESET_PASSWORD");

        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        user.setEmailVerified(true);
        userRepository.save(user);

        log.info("Password reset via OTP for user: {}", user.getUsername());
        return Map.of("success", true, "message", "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.");
    }

    @Transactional
    public Map<String, Object> changePassword(String authHeader, ChangePasswordRequest req) {
        if (authHeader == null || authHeader.isBlank()) {
            throw new IllegalArgumentException("Vui lòng đăng nhập trước khi đổi mật khẩu!");
        }
        String token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;
        if (!jwtUtil.validateToken(token)) {
            throw new IllegalArgumentException("Phiên đăng nhập không hợp lệ hoặc đã hết hạn!");
        }
        if (req.getNewPassword() == null || req.getNewPassword().length() < 6) {
            throw new IllegalArgumentException("Mật khẩu mới phải có tối thiểu 6 ký tự!");
        }

        Claims claims = jwtUtil.getClaimsFromToken(token);
        Long userId = Long.valueOf(String.valueOf(claims.get("userId")));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản!"));

        if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Mật khẩu hiện tại không chính xác!");
        }

        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);

        log.info("Password changed for user: {}", user.getUsername());
        return Map.of("success", true, "message", "Đổi mật khẩu thành công!");
    }

    public Map<String, Object> validateToken(String token) {
        if (token.startsWith("Bearer ")) {
            token = token.substring(7);
        }
        boolean isValid = jwtUtil.validateToken(token);
        if (!isValid) {
            return Map.of("valid", false, "message", "Token không hợp lệ hoặc đã hết hạn!");
        }
        Claims claims = jwtUtil.getClaimsFromToken(token);
        return Map.of(
                "valid", true,
                "userId", claims.get("userId"),
                "username", claims.getSubject(),
                "role", claims.get("role")
        );
    }
}
