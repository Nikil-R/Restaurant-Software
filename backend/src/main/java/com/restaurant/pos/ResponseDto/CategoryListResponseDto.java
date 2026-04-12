package com.restaurant.pos.ResponseDto;

import java.util.List;

public class CategoryListResponseDto {
	private String message;
	private Integer status;
	private List<CategorySingleResponseDto> categoryResponse;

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

	public List<CategorySingleResponseDto> getCategoryResponse() {
		return categoryResponse;
	}

	public void setCategoryResponse(List<CategorySingleResponseDto> categoryResponse) {
		this.categoryResponse = categoryResponse;
	}

}
