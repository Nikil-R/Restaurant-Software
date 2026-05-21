package com.restaurant.pos.ResponseDto;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.restaurant.pos.Enum.FoodType;
import java.util.List;

@JsonPropertyOrder({
    "message", "statusCode",
    "foodItemId", "name", "description", "sku",
    "mrp", "price", "type", "imageUrl",
    "availableDineIn", "availableTakeaway", "availableDelivery",
    "stockQuantity", "lowStockAlertQuantity", "isLowStock",
    "category", "variants"
})
public class FoodItemResponseDto22 {
	private Integer foodItemId;
	private String message;
	private Integer statusCode;
	private String name;
	private String description;
	private String sku;
	private Double mrp;
	private Double price;
	private FoodType type;
	private String imageUrl;
	private Boolean availableDineIn = true;
	private Boolean availableTakeaway = true;
	private Boolean availableDelivery = true;
	private Double stockQuantity;
	private Double lowStockAlertQuantity;
	private Boolean isLowStock;
	private CategoryResponseDto category;
	private List<FoodItemVariantDto> variants;

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public Integer getStatusCode() {
		return statusCode;
	}

	public void setStatusCode(Integer status) {
		this.statusCode = status;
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

	public Integer getFoodItemId() {
		return foodItemId;
	}

	public void setFoodItemId(Integer foodItemId) {
		this.foodItemId = foodItemId;
	}

	public CategoryResponseDto getCategory() {
		return category;
	}

	public void setCategory(CategoryResponseDto category) {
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
