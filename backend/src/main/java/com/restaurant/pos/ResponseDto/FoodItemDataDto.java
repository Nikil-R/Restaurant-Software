package com.restaurant.pos.ResponseDto;

import com.restaurant.pos.Enum.FoodType;
import java.util.List;

/**
 * Pure food item data DTO — NO message or statusCode fields here.
 * Used inside FoodItemListResponseDto so that message/status appear only ONCE.
 */
public class FoodItemDataDto {

    private Integer foodItemId;
    private String name;
    private String description;
    private String sku;
    private Double mrp;
    private Double price;
    private FoodType type;
    private String imageUrl;
    private Boolean availableDineIn;
    private Boolean availableTakeaway;
    private Boolean availableDelivery;
    private Double stockQuantity;
    private Double lowStockAlertQuantity;
    private Boolean isLowStock;

    // Only categoryId + categoryName — no full category object
    private CategoryInFoodDto category;
    private List<FoodItemVariantDto> variants;

    public Integer getFoodItemId() {
        return foodItemId;
    }

    public void setFoodItemId(Integer foodItemId) {
        this.foodItemId = foodItemId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public Double getMrp() {
        return mrp;
    }

    public void setMrp(Double mrp) {
        this.mrp = mrp;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public FoodType getType() {
        return type;
    }

    public void setType(FoodType type) {
        this.type = type;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Boolean getAvailableDineIn() {
        return availableDineIn;
    }

    public void setAvailableDineIn(Boolean availableDineIn) {
        this.availableDineIn = availableDineIn;
    }

    public Boolean getAvailableTakeaway() {
        return availableTakeaway;
    }

    public void setAvailableTakeaway(Boolean availableTakeaway) {
        this.availableTakeaway = availableTakeaway;
    }

    public Boolean getAvailableDelivery() {
        return availableDelivery;
    }

    public void setAvailableDelivery(Boolean availableDelivery) {
        this.availableDelivery = availableDelivery;
    }

    public CategoryInFoodDto getCategory() {
        return category;
    }

    public void setCategory(CategoryInFoodDto category) {
        this.category = category;
    }

    public Double getStockQuantity() {
        return stockQuantity;
    }

    public void setStockQuantity(Double stockQuantity) {
        this.stockQuantity = stockQuantity;
    }

    public Double getLowStockAlertQuantity() {
        return lowStockAlertQuantity;
    }

    public void setLowStockAlertQuantity(Double lowStockAlertQuantity) {
        this.lowStockAlertQuantity = lowStockAlertQuantity;
    }

    public Boolean getIsLowStock() {
        return isLowStock;
    }

    public void setIsLowStock(Boolean isLowStock) {
        this.isLowStock = isLowStock;
    }

    public List<FoodItemVariantDto> getVariants() {
        return variants;
    }

    public void setVariants(List<FoodItemVariantDto> variants) {
        this.variants = variants;
    }
}
