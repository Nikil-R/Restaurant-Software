package com.restaurant.pos.entity;

import jakarta.persistence.Column;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.FetchType;

@Entity
@Table(name = "order_item")
public class OrderItem {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id")
	private Integer orderItemID;

// 	RealtionShip 
	// (MANY) OrderItem refers to (ONE) order
	@ManyToOne
	@JoinColumn(name = "order_id", nullable = false)
	private Orders orderTable;

	// MANY orderItem refers to (ONE) FoodItem
	@ManyToOne
	@JoinColumn(name = "food_item_id", nullable = false)
	private FoodItem foodItem;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "variant_id", nullable = true)
	private FoodItemVariant foodItemVariant;

	@Column(name = "food_item_price", nullable = false)
	private Double foodItemPrice;

	@Column(nullable = false)
	private Integer quantity;

	@Column(nullable = false)
	private Double total;

	public Integer getOrderItemID() {
		return orderItemID;
	}

	public void setOrderItemID(Integer orderItemID) {
		this.orderItemID = orderItemID;
	}

	public Orders getOrderTable() {
		return orderTable;
	}

	public void setOrderTable(Orders orderTable) {
		this.orderTable = orderTable;
	}

	public FoodItem getFoodItem() {
		return foodItem;
	}

	public void setFoodItem(FoodItem foodItem) {
		this.foodItem = foodItem;
	}

	public Double getFoodItemPrice() {
		return foodItemPrice;
	}

	public void setFoodItemPrice(Double foodItemPrice) {
		this.foodItemPrice = foodItemPrice;
	}

	public Integer getQuantity() {
		return quantity;
	}

	public void setQuantity(Integer quantity) {
		this.quantity = quantity;
	}

	public Double getTotal() {
		return total;
	}

	public void setTotal(Double total) {
		this.total = total;
	}

	public OrderItem() {
		// TODO Auto-generated constructor stub
	}

	public FoodItemVariant getFoodItemVariant() {
		return foodItemVariant;
	}

	public void setFoodItemVariant(FoodItemVariant foodItemVariant) {
		this.foodItemVariant = foodItemVariant;
	}

	public OrderItem(Integer orderItemID, Orders orderTable, FoodItem foodItem, Double foodItemPrice, Integer quantity,
			Double total) {
		super();
		this.orderItemID = orderItemID;
		this.orderTable = orderTable;
		this.foodItem = foodItem;
		this.foodItemPrice = foodItemPrice;
		this.quantity = quantity;
		this.total = total;
	}

	public OrderItem(Integer orderItemID, Orders orderTable, FoodItem foodItem, FoodItemVariant foodItemVariant, Double foodItemPrice, Integer quantity,
			Double total) {
		super();
		this.orderItemID = orderItemID;
		this.orderTable = orderTable;
		this.foodItem = foodItem;
		this.foodItemVariant = foodItemVariant;
		this.foodItemPrice = foodItemPrice;
		this.quantity = quantity;
		this.total = total;
	}

}
