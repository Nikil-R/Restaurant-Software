package com.restaurant.pos.RequestDto;

public class FoodItemVariantRequestDto {
	private Integer variantId;
	private String variantName;
	private Double price;
	private Double mrp;

	public Integer getVariantId() {
		return variantId;
	}

	public void setVariantId(Integer variantId) {
		this.variantId = variantId;
	}

	public String getVariantName() {
		return variantName;
	}

	public void setVariantName(String variantName) {
		this.variantName = variantName;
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

	public FoodItemVariantRequestDto() {
		super();
	}

	public FoodItemVariantRequestDto(Integer variantId, String variantName, Double price, Double mrp) {
		super();
		this.variantId = variantId;
		this.variantName = variantName;
		this.price = price;
		this.mrp = mrp;
	}
}
