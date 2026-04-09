package com.restaurant.pos.ResponseDto;

import com.restaurant.pos.entity.Category;

public class CategorySingleResponseDto {
    private String message;
    private Integer status;
    private Category data;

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

    public Category getData() {
        return data;
    }

    public void setData(Category data) {
        this.data = data;
    }
}
