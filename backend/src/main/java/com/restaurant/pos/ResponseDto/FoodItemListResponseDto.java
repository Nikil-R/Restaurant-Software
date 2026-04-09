package com.restaurant.pos.ResponseDto;

import java.util.List;
import com.restaurant.pos.entity.FoodItem;

public class FoodItemListResponseDto {
    private String message;
    private Integer status;
    private List<FoodItem> data;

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

    public List<FoodItem> getData() {
        return data;
    }

    public void setData(List<FoodItem> data) {
        this.data = data;
    }
}
