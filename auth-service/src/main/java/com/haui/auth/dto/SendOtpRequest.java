package com.haui.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SendOtpRequest {
    private String email;
    private String purpose; // REGISTER or RESET_PASSWORD
}
