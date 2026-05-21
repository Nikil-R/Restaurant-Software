package com.restaurant.pos.RequestDto;

public class FoodItemVariantRequestDto {
	private String propertyType;
	private String variantValue;
	private Double price;
	private Double mrp;
	private Boolean isActive = true;

	public String getPropertyType() {
		return propertyType;
	}

	public void setPropertyType(String propertyType) {
		this.propertyType = propertyType;
	}

	public String getVariantValue() {
		return variantValue;
	}

	public void setVariantValue(String variantValue) {
		this.variantValue = variantValue;
	}

	public Double getPrice() {
		return price;
	}

	public void setPrice(Double price) {
		this.price = price;
	}

	public Double getMrp() {
		return mrp;
	}

	public void setMrp(Double mrp) {
		this.mrp = mrp;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}

	public FoodItemVariantRequestDto() {
		super();
	}

	public FoodItemVariantRequestDto(String propertyType, String variantValue, Double price, Double mrp, Boolean isActive) {
		super();
		this.propertyType = propertyType;
		this.variantValue = variantValue;
		this.price = price;
		this.mrp = mrp;
		this.isActive = isActive;
	}
}
