package com.restaurant.pos.ResponseDto;

/**
 * Compact category info embedded inside food item responses.
 * Only exposes categoryId and categoryName — no extra fields.
 */
public class CategoryInFoodDto {

    private Integer categoryId;
    private String categoryName;

    public Integer getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Integer categoryId) {
        this.categoryId = categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }
}
