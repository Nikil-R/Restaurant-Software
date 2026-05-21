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
import com.fasterxml.jackson.annotation.JsonBackReference;

@Entity
@Table(name = "food_item_variants")
public class FoodItemVariant {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "variant_id")
	private Integer variantId;

	@Column(name = "variant_name", nullable = false)
	private String variantName;

	@Column(name = "price", nullable = false)
	private Double price;

	@Column(name = "mrp", nullable = false)
	private Double mrp;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "food_item_id", nullable = false)
	@JsonBackReference
	private FoodItem foodItem;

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

	public FoodItem getFoodItem() {
		return foodItem;
	}

	public void setFoodItem(FoodItem foodItem) {
		this.foodItem = foodItem;
	}

	public FoodItemVariant() {
		super();
	}

	public FoodItemVariant(Integer variantId, String variantName, Double price, Double mrp, FoodItem foodItem) {
		super();
		this.variantId = variantId;
		this.variantName = variantName;
		this.price = price;
		this.mrp = mrp;
		this.foodItem = foodItem;
	}
}
