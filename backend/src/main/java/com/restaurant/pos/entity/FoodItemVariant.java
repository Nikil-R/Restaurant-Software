package com.restaurant.pos.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.fasterxml.jackson.annotation.JsonBackReference;
import java.time.LocalDateTime;

@Entity
@Table(name = "food_item_variants")
public class FoodItemVariant {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "variant_id")
	private Integer id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "food_item_id", nullable = false)
	@JsonBackReference
	private FoodItem foodItem;

	@Column(name = "property_type")
	private String propertyType;

	@Column(name = "variant_name", nullable = false)
	private String variantValue;

	@Column(name = "price", nullable = false)
	private Double price;

	@Column(name = "mrp", nullable = false)
	private Double mrp;

	@Column(name = "is_active", nullable = false, columnDefinition = "boolean default true")
	private Boolean isActive = true;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public FoodItem getFoodItem() {
		return foodItem;
	}

	public void setFoodItem(FoodItem foodItem) {
		this.foodItem = foodItem;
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

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public LocalDateTime getUpdatedAt() {
		return updatedAt;
	}

	public void setUpdatedAt(LocalDateTime updatedAt) {
		this.updatedAt = updatedAt;
	}

	public FoodItemVariant() {
		super();
	}

	public FoodItemVariant(Integer id, String propertyType, String variantValue, Double price, Double mrp, Boolean isActive, FoodItem foodItem) {
		super();
		this.id = id;
		this.propertyType = propertyType;
		this.variantValue = variantValue;
		this.price = price;
		this.mrp = mrp;
		this.isActive = isActive;
		this.foodItem = foodItem;
	}
}
