package com.restaurant.pos.RequestDto;

import com.restaurant.pos.Enum.CategoryType;

public class CategoryRequestDto {
	private String name;
	private Boolean isActive = true; // i made by default is TRUE while creating the category
	private Integer displayOrder; 
	private CategoryType type;

	// Getters and Setters
	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}


	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}

	public Integer getDisplayOrder() {
		return displayOrder;
	}

	public void setDisplayOrder(Integer displayOrder) {
		this.displayOrder = displayOrder;
	}

	public CategoryType getType() {
		return type;
	}

	public void setType(CategoryType type) {
		this.type = type;
	}
}
