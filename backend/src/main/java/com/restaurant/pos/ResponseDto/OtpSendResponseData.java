package com.restaurant.pos.ResponseDto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class OtpSendResponseData {
    private Integer expiryMinutes;
    private String email;
}
