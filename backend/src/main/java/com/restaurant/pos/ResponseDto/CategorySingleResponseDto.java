package com.restaurant.pos.ResponseDto;

public class CategorySingleResponseDto {

	private Integer categoryId;
	private String name;
	private com.restaurant.pos.Enum.CategoryType type;
	private Integer displayOrder;
	private Boolean isActive;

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

	public com.restaurant.pos.Enum.CategoryType getType() {
		return type;
	}

	public void setType(com.restaurant.pos.Enum.CategoryType type) {
		this.type = type;
	}

	public Integer getDisplayOrder() {
		return displayOrder;
	}

	public void setDisplayOrder(Integer displayOrder) {
		this.displayOrder = displayOrder;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}
}
