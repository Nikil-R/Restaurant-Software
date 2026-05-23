package com.restaurant.pos.RequestDto;
import org.springframework.web.multipart.MultipartFile;
import com.restaurant.pos.Enum.FoodType;

public class FoodItemRequestDto {
	private Integer categoryId;
	private String name;
	private String description;
	private String sku;
	private Double mrp;
	private Double price;
	private MultipartFile imageFile;
	private FoodType type;
	private Boolean availableDineIn;
	private Boolean availableTakeaway;
	private Boolean availableDelivery;
	private Boolean clearImage;
	private Double stockQuantity;
	private Double lowStockAlertQuantity;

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

	public MultipartFile getImageFile() {
		return imageFile;
	}

	public void setImageFile(MultipartFile imageFile) {
		this.imageFile = imageFile;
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

	public Boolean getClearImage() {
		return clearImage;
	}

	public void setClearImage(Boolean clearImage) {
		this.clearImage = clearImage;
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

	private String variantsJson;

	public String getVariantsJson() {
		return variantsJson;
	}

	public void setVariantsJson(String variantsJson) {
		this.variantsJson = variantsJson;
	}

	private Boolean isActive;

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}
}
