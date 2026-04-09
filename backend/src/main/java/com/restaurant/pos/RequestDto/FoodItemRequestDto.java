package com.restaurant.pos.RequestDto;

import com.restaurant.pos.Enum.FoodType;

public class FoodItemRequestDto {
	private Integer categoryId;
	private String name;
	private String description;
	private String sku;
	private Double mrp;
	private Double price;
	private Double taxRate;
	private String imageUrl;
	private FoodType type;
	private Boolean availableDineIn;
	private Boolean availableTakeaway;
	private Boolean availableDelivery;

	// Getters and Setters
	public Integer getCategoryId() {
		return categoryId;
	}

	public void setCategoryId(Integer categoryId) {
		this.categoryId = categoryId;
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

	public Double getTaxRate() {
		return taxRate;
	}

	public void setTaxRate(Double taxRate) {
		this.taxRate = taxRate;
	}

	public String getImageUrl() {
		return imageUrl;
	}

	public void setImageUrl(String imageUrl) {
		this.imageUrl = imageUrl;
	}

	public FoodType getType() {
		return type;
	}

	public void setType(FoodType type) {
		this.type = type;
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
}
