package com.restaurant.pos.ResponseDto;

public class FoodItemVariantResponseMessDto {

	private String message;
	private Integer status;

	public FoodItemVariantResponseMessDto() {
		super();
	}

	public FoodItemVariantResponseMessDto(String message, Integer status) {
		super();
		this.message = message;
		this.status = status;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public Integer getStatus() {
		return status;
	}

	public void setStatus(Integer status) {
		this.status = status;
	}
}
