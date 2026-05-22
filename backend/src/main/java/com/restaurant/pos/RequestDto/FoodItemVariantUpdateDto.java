package com.restaurant.pos.RequestDto;

public class FoodItemVariantUpdateDto {
	private Integer id;
	private String propertyType;
	private String variantValue;
	private Double price;
	private Double mrp;
	private Boolean isActive = true;

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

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

	public FoodItemVariantUpdateDto() {
		super();
	}

	public FoodItemVariantUpdateDto(Integer id, String propertyType, String variantValue, Double price, Double mrp, Boolean isActive) {
		super();
		this.id = id;
		this.propertyType = propertyType;
		this.variantValue = variantValue;
		this.price = price;
		this.mrp = mrp;
		this.isActive = isActive;
	}
}
