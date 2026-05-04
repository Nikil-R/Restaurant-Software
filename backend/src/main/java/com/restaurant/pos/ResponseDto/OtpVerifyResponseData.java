package com.restaurant.pos.ResponseDto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class OtpVerifyResponseData {
	private String resetToken;
	private Integer tokenExpiryMinutes;
	private String email;

	public String getResetToken() {
		return resetToken;
	}

	public void setResetToken(String resetToken) {
		this.resetToken = resetToken;
	}

	public Integer getTokenExpiryMinutes() {
		return tokenExpiryMinutes;
	}

	public void setTokenExpiryMinutes(Integer tokenExpiryMinutes) {
		this.tokenExpiryMinutes = tokenExpiryMinutes;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public OtpVerifyResponseData() {
		super();
		// TODO Auto-generated constructor stub
	}

	public OtpVerifyResponseData(String resetToken, Integer tokenExpiryMinutes, String email) {
		super();
		this.resetToken = resetToken;
		this.tokenExpiryMinutes = tokenExpiryMinutes;
		this.email = email;
	}

}
