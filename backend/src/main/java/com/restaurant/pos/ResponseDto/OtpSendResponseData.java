package com.restaurant.pos.ResponseDto;

public class OtpSendResponseData {
	private Integer expiryMinutes;
	private String email;

	public Integer getExpiryMinutes() {
		return expiryMinutes;
	}

	public void setExpiryMinutes(Integer expiryMinutes) {
		this.expiryMinutes = expiryMinutes;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public OtpSendResponseData() {
		super();
		// TODO Auto-generated constructor stub
	}

	public OtpSendResponseData(Integer expiryMinutes, String email) {
		super();
		this.expiryMinutes = expiryMinutes;
		this.email = email;
	}

}
