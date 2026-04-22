package com.restaurant.pos.ResponseDto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class OtpVerifyResponseData {
    private String resetToken;
    private Integer tokenExpiryMinutes;
    private String email;
}
