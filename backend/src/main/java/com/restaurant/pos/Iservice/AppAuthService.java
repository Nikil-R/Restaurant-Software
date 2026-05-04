package com.restaurant.pos.Iservice;

import com.restaurant.pos.RequestDto.ForgotPasswordRequest;
import com.restaurant.pos.RequestDto.ResetPasswordRequest;
import com.restaurant.pos.RequestDto.VerifyOtpRequest;
import com.restaurant.pos.ResponseDto.ApiResponse;
import com.restaurant.pos.ResponseDto.OtpSendResponseData;
import com.restaurant.pos.ResponseDto.OtpVerifyResponseData;
import com.restaurant.pos.ResponseDto.ResetPasswordResponseData;

public interface AppAuthService {
    ApiResponse<OtpSendResponseData> forgotPassword(ForgotPasswordRequest request);
    ApiResponse<OtpVerifyResponseData> verifyOtp(VerifyOtpRequest request);
    ApiResponse<ResetPasswordResponseData> resetPassword(ResetPasswordRequest request);
}
