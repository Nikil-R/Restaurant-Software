package com.restaurant.pos.ResponseDto;

import com.restaurant.pos.entity.FoodItem;

public class FoodItemSingleResponseDto {
    private String message;
    private Integer status;
    private FoodItem data;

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

    public FoodItem getData() {
        return data;
    }

    public void setData(FoodItem data) {
        this.data = data;
    }
}
