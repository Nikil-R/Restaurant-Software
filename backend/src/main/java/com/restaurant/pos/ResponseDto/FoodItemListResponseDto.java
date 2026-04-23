package com.restaurant.pos.ResponseDto;

import java.util.List;

/**
 * Top-level response for GET /api/v1/food-items (list all).
 * message + statusCode appear ONCE here — not repeated per item.
 */
public class FoodItemListResponseDto {

    private String message;
    private Integer statusCode;
    private List<FoodItemDataDto> data;

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Integer getStatusCode() {
        return statusCode;
    }

    public void setStatusCode(Integer statusCode) {
        this.statusCode = statusCode;
    }

    public List<FoodItemDataDto> getData() {
        return data;
    }

    public void setData(List<FoodItemDataDto> data) {
        this.data = data;
    }
}
