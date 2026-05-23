package com.restaurant.pos.entity;

import java.time.LocalDateTime;
import jakarta.persistence.Transient;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import com.restaurant.pos.Enum.FoodType;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.FetchType;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import java.util.ArrayList;

@Entity
@Table(name = "food_item_table")
@JsonPropertyOrder({ "foodItemId", "category", "name", "description", "sku", "mrp", "price", "taxRate", "imageUrl",
		"type", "availableDineIn", "availableTakeaway", "availableDelivery", "stockQuantity", "lowStockAlertQuantity",
		"isLowStock", "created_at", "updated_at" })
public class FoodItem {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(unique = true)
	private Integer foodItemId;

	// RelationShip
	@ManyToOne
	@JoinColumn(name = "category_id", nullable = false)
	private Category category;

	// RealtionShip
	@OneToMany(mappedBy = "foodItem", cascade = CascadeType.ALL)
	private List<OrderItem> orderitem;

	@Column(name = "is_active")
	private Boolean isActive = true;

	@Column(nullable = false)
	private String name;

	private String description;

	private String sku;

	@Column(nullable = false)
	private Double mrp;

	@Column(nullable = false)
	private Double price;

	@OneToMany(mappedBy = "foodItem", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
	@JsonManagedReference
	private List<FoodItemVariant> variants = new ArrayList<>();

	@Column(name = "image_url")
	private String imageUrl;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private FoodType type;

	@Column(name = "available_dine_in", nullable = false)
	private Boolean availableDineIn = true;

	@Column(name = "available_takeaway", nullable = false)
	private Boolean availableTakeaway = true;

	@Column(name = "available_delivery", nullable = false)
	private Boolean availableDelivery = true;

	@Column(name = "stock_quantity")
	private Double stockQuantity = 0.0;

	@Column(name = "low_stock_alert_quantity")
	private Double lowStockAlertQuantity = 0.0;

	@Column(nullable = false, updatable = false)
	private LocalDateTime created_at;

	@Column(nullable = false)
	private LocalDateTime updated_at;

	@PrePersist
	public void onCreate() {
		this.created_at = LocalDateTime.now();
		this.updated_at = LocalDateTime.now();
		syncBasePriceAndMrp();
	}

	@PreUpdate
	public void onUpdate() {
		this.updated_at = LocalDateTime.now();
		syncBasePriceAndMrp();
	}

	public void syncBasePriceAndMrp() {
		if (this.variants != null && !this.variants.isEmpty()) {
			FoodItemVariant lowestVariant = null;
			for (FoodItemVariant variant : this.variants) {
				boolean isActive = variant.getIsActive() == null || variant.getIsActive();
				if (isActive) {
					if (lowestVariant == null || (variant.getPrice() != null && variant.getPrice() < lowestVariant.getPrice())) {
						lowestVariant = variant;
					}
				}
			}
			// Fallback to lowest price among all variants if no active variants exist
			if (lowestVariant == null) {
				for (FoodItemVariant variant : this.variants) {
					if (lowestVariant == null || (variant.getPrice() != null && variant.getPrice() < lowestVariant.getPrice())) {
						lowestVariant = variant;
					}
				}
			}
			if (lowestVariant != null) {
				this.price = lowestVariant.getPrice() != null ? lowestVariant.getPrice() : 0.0;
				this.mrp = lowestVariant.getMrp() != null ? lowestVariant.getMrp() : 0.0;
			}
		} else {
			if (this.price == null) this.price = 0.0;
			if (this.mrp == null) this.mrp = 0.0;
		}
	}

	// Getters and Setters
	public Integer getFoodItemId() {
		return foodItemId;
	}

	public void setFoodItemId(Integer foodItemId) {
		this.foodItemId = foodItemId;
	}

	public Category getCategory() {
		return category;
	}

	public void setCategory(Category category) {
		this.category = category;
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

	public List<FoodItemVariant> getVariants() {
		return variants;
	}

	public void setVariants(List<FoodItemVariant> variants) {
		this.variants = variants;
		syncBasePriceAndMrp();
	}

	public String getImageUrl() {
		return imageUrl;
	}

	public void setImageUrl(String imageUrl) {
		this.imageUrl = imageUrl;
	}

	public List<OrderItem> getOrderitem() {
		return orderitem;
	}

	public void setOrderitem(List<OrderItem> orderitem) {
		this.orderitem = orderitem;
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

	@Transient
	public Boolean getIsLowStock() {
		if (stockQuantity != null && lowStockAlertQuantity != null) {
			return stockQuantity <= lowStockAlertQuantity;
		}
		return false;
	}

	public LocalDateTime getCreated_at() {
		return created_at;
	}

	public void setCreated_at(LocalDateTime created_at) {
		this.created_at = created_at;
	}

	public LocalDateTime getUpdated_at() {
		return updated_at;
	}

	public void setUpdated_at(LocalDateTime updated_at) {
		this.updated_at = updated_at;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}

}
