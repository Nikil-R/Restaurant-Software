package com.restaurant.pos.ResponseDto;

import java.util.List;
import com.restaurant.pos.entity.Category;

public class CategoryListResponseDto {
    private String message;
    private Integer status;
    private List<Category> data;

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

    public List<Category> getData() {
        return data;
    }

    public void setData(List<Category> data) {
        this.data = data;
    }
}
