package com.haui.auth.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private final String mailUsername;
    private final String mailPassword;

    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${spring.mail.username:}") String mailUsername,
            @Value("${spring.mail.password:}") String mailPassword) {
        this.mailSender = mailSenderProvider.getIfAvailable();
        this.mailUsername = mailUsername;
        this.mailPassword = mailPassword;
    }

    public boolean isSmtpConfigured() {
        return mailSender != null
                && mailUsername != null && !mailUsername.isBlank()
                && mailPassword != null && !mailPassword.isBlank();
    }

    public boolean sendOtpEmail(String toEmail, String otpCode, String purpose, int expiryMinutes) {
        String actionLabel = "RESET_PASSWORD".equalsIgnoreCase(purpose)
                ? "Khôi phục mật khẩu"
                : "Xác thực đăng ký tài khoản";

        if (isSmtpConfigured()) {
            try {
                SimpleMailMessage msg = new SimpleMailMessage();
                msg.setFrom(mailUsername);
                msg.setTo(toEmail);
                msg.setSubject("[TechStore HaUI] Mã OTP " + actionLabel + ": " + otpCode);
                msg.setText(String.format(
                        "Xin chào,\n\nMã OTP %s của bạn là: %s\nMã có hiệu lực trong %d phút.\n"
                                + "Vui lòng không chia sẻ mã này cho bất kỳ ai.\n\nTrân trọng,\nTechStore HaUI",
                        actionLabel.toLowerCase(), otpCode, expiryMinutes
                ));
                mailSender.send(msg);
                log.info("Đã gửi email OTP thật tới {} (purpose={})", toEmail, purpose);
                return true;
            } catch (Exception ex) {
                log.warn("Không gửi được SMTP mail tới {}: {}. Chuyển sang log OTP mô phỏng.", toEmail, ex.getMessage());
            }
        }

        log.info("[OTP-SIMULATION] Email: {} | Purpose: {} | OTP Code: {} (Hết hạn sau {} phút)",
                toEmail, purpose, otpCode, expiryMinutes);
        return false;
    }
}
