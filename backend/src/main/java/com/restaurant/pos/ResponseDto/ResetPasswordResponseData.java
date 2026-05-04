package com.restaurant.pos.ResponseDto;

public class ResetPasswordResponseData {
	private String email;

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public ResetPasswordResponseData() {
		super();
		// TODO Auto-generated constructor stub
	}

	public ResetPasswordResponseData(String email) {
		super();
		this.email = email;
	}

}
