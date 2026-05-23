package com.restaurant.pos.Iservice.impl;

import java.util.List;
import java.util.ArrayList;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.restaurant.pos.CustomException.CategoryNotFoundException;
import com.restaurant.pos.CustomException.FoodItemMissingFieldException;
import com.restaurant.pos.CustomException.FoodItemNotFoundException;
import com.restaurant.pos.CustomException.ImageUploadException;
import com.restaurant.pos.Iservice.Ifood_itemService22;
import com.restaurant.pos.RequestDto.FoodItemRequestDto;
import com.restaurant.pos.ResponseDto.CategoryInFoodDto;
import com.restaurant.pos.ResponseDto.FoodItemDataDto;
import com.restaurant.pos.ResponseDto.FoodItemListResponseDto;
import com.restaurant.pos.ResponseDto.FoodItemResponseDto22;
import com.restaurant.pos.ResponseDto.FoodItemResponseWithMessDto;
import com.restaurant.pos.entity.Category;
import com.restaurant.pos.entity.FoodItem;
import com.restaurant.pos.entity.FoodItemVariant;
import com.restaurant.pos.ResponseDto.FoodItemVariantDto;
import com.restaurant.pos.RequestDto.FoodItemVariantRequestDto;
import com.restaurant.pos.RequestDto.FoodItemVariantUpdateDto;
import com.restaurant.pos.repository.CategoryRepository;
import com.restaurant.pos.repository.FoodItemRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;

@Service
public class Ifood_itemServiceimp22 implements Ifood_itemService22 {

	private FoodItemRepository foodItemRepo;
	private CategoryRepository categoryRepo;
	private ModelMapper modelMapper;
	private S3Service s3Service;
	private ObjectMapper objectMapper;

	@Autowired
	public Ifood_itemServiceimp22(FoodItemRepository foodItemRepo, CategoryRepository categoryRepo,
			ModelMapper modelMapper, S3Service s3Service, ObjectMapper objectMapper) {
		this.foodItemRepo = foodItemRepo;
		this.categoryRepo = categoryRepo;
		this.modelMapper = modelMapper;
		this.s3Service = s3Service;
		this.objectMapper = objectMapper;
	}

	@Override
	public FoodItemResponseWithMessDto createFoodItem(FoodItemRequestDto foodItemDto) {

		// ── Required Field Validation (before any DB call) ──────────────────────
		if (foodItemDto.getCategoryId() == null) {
			throw new FoodItemMissingFieldException(
					"Category is required. Please select a category for the food item.");
		}
		if (foodItemDto.getName() == null || foodItemDto.getName().isBlank()) {
			throw new FoodItemMissingFieldException("Food item name is required.");
		}
		if (foodItemDto.getVariantsJson() == null || foodItemDto.getVariantsJson().isBlank()) {
			if (foodItemDto.getPrice() == null) {
				throw new FoodItemMissingFieldException("Price is required for the food item.");
			}
			if (foodItemDto.getMrp() == null) {
				throw new FoodItemMissingFieldException("MRP is required for the food item.");
			}
		}
		if (foodItemDto.getType() == null) {
			throw new FoodItemMissingFieldException("Food item type is required (e.g. VEG, NON_VEG).");
		}
		if (foodItemDto.getStockQuantity() == null) {
			throw new FoodItemMissingFieldException(
					"Stock quantity is required. Please enter the current stock count.");
		}
		if (foodItemDto.getLowStockAlertQuantity() == null) {
			throw new FoodItemMissingFieldException(
					"Low stock alert quantity is required. Please enter a threshold value.");
		}

		Category categoryEntity = categoryRepo.findById(foodItemDto.getCategoryId()).orElseThrow(
				() -> new CategoryNotFoundException(foodItemDto.getName()+" category is Not found"));

		FoodItem foodItem_entity = modelMapper.map(foodItemDto, FoodItem.class);
		foodItem_entity.setFoodItemId(null); // MANDATORY: Prevents categoryId from being used as the item's primary key
		foodItem_entity.setCategory(categoryEntity);

		// 1. Validate image first
		if (foodItemDto.getImageFile() == null || foodItemDto.getImageFile().isEmpty()) {
			throw new ImageUploadException("Please upload an image file");
		}

		// 2. Validate availability fields
		if (foodItemDto.getAvailableDelivery() == null) {
			throw new FoodItemNotFoundException(
					" pls specify Enter the getAvailableDelivery : " + foodItemDto.getAvailableDelivery());
		} else if (foodItemDto.getAvailableTakeaway() == null) {
			throw new FoodItemNotFoundException(
					" pls specify Enter the getAvailableTakeaway : " + foodItemDto.getAvailableTakeaway());
		} else if (foodItemDto.getAvailableDineIn() == null) {
			throw new FoodItemNotFoundException(
					" pls specify Enter the getAvailableDineIn : " + foodItemDto.getAvailableDineIn());
		}

		// 3. Upload image to S3
		String imageUrl = s3Service.uploadFile(foodItemDto.getImageFile());
		foodItem_entity.setImageUrl(imageUrl);

		// Handle variantsJson if present (Option B)
		if (foodItemDto.getVariantsJson() != null && !foodItemDto.getVariantsJson().isBlank()) {
			try {
				List<FoodItemVariantRequestDto> reqVariants = objectMapper.readValue(
						foodItemDto.getVariantsJson(),
						new TypeReference<List<FoodItemVariantRequestDto>>() {}
				);
				
				// Clear any auto-generated variant from ModelMapper setter mapping
				foodItem_entity.getVariants().clear();

				for (FoodItemVariantRequestDto reqVar : reqVariants) {
					FoodItemVariant v = new FoodItemVariant();
					v.setVariantValue(reqVar.getVariantValue());
					v.setPropertyType(reqVar.getPropertyType());
					v.setIsActive(reqVar.getIsActive() != null ? reqVar.getIsActive() : true);
					v.setPrice(reqVar.getPrice() != null ? reqVar.getPrice() : 0.0);
					v.setMrp(reqVar.getMrp() != null ? reqVar.getMrp() : 0.0);
					v.setFoodItem(foodItem_entity);
					foodItem_entity.getVariants().add(v);
				}
			} catch (Exception e) {
				throw new FoodItemMissingFieldException("Invalid variants JSON format: " + e.getMessage());
			}
		}

		foodItem_entity.syncBasePriceAndMrp();
		foodItemRepo.save(foodItem_entity);

		FoodItemResponseWithMessDto foodItemResponseWithMessDto = modelMapper.map(foodItem_entity,
				FoodItemResponseWithMessDto.class);
		foodItemResponseWithMessDto.setMessage("food-item & Image Successfully created");
		foodItemResponseWithMessDto.setStatus(201);
		return foodItemResponseWithMessDto;
	}

	@Override
	@Transactional
	public FoodItemListResponseDto getAllFoodItems() {

		List<FoodItem> listFoodItem = foodItemRepo.findByIsActiveTrueOrIsActiveIsNull();

		List<FoodItemDataDto> dispFoodItem = listFoodItem.stream().map(food -> {
			// map basic food item fields
			FoodItemDataDto dto = new FoodItemDataDto();
			dto.setFoodItemId(food.getFoodItemId());
			dto.setName(food.getName());
			dto.setDescription(food.getDescription());
			dto.setSku(food.getSku());
			dto.setMrp(food.getMrp());
			dto.setPrice(food.getPrice());
			dto.setType(food.getType());
			dto.setImageUrl(food.getImageUrl());
			dto.setAvailableDineIn(food.getAvailableDineIn());
			dto.setAvailableTakeaway(food.getAvailableTakeaway());
			dto.setAvailableDelivery(food.getAvailableDelivery());

			// Map Stock logic
			dto.setStockQuantity(food.getStockQuantity());
			dto.setLowStockAlertQuantity(food.getLowStockAlertQuantity());
			dto.setIsLowStock(food.getIsLowStock());

			// map category: only categoryId + categoryName
			CategoryInFoodDto categoryDto = new CategoryInFoodDto();
			categoryDto.setCategoryId(food.getCategory().getCategoryId());
			categoryDto.setCategoryName(food.getCategory().getName());
			dto.setCategory(categoryDto);

			// Map variants
			if (food.getVariants() != null) {
				dto.setVariants(food.getVariants().stream()
						.map(v -> new FoodItemVariantDto(
								v.getId(),
								v.getPropertyType(),
								v.getVariantValue(),
								v.getPrice(),
								v.getMrp(),
								v.getIsActive(),
								v.getCreatedAt(),
								v.getUpdatedAt()
						))
						.toList());
			}

			return dto;
		}).toList();

		// message + statusCode appear only ONCE in this wrapper
		FoodItemListResponseDto response = new FoodItemListResponseDto();
		response.setMessage("food items fetched successfully");
		response.setStatusCode(200);
		response.setData(dispFoodItem);

		return response;
	}

	@Override
	public FoodItemResponseDto22 getFoodItemById(Integer id) {
		FoodItem foodItemEntity = foodItemRepo.findById(id)
				.orElseThrow(() -> new FoodItemNotFoundException("food-item not found with id: " + id));

		FoodItemResponseDto22 foodItemResponseDto22 = modelMapper.map(foodItemEntity, FoodItemResponseDto22.class);
		
		if (foodItemEntity.getVariants() != null) {
			foodItemResponseDto22.setVariants(foodItemEntity.getVariants().stream()
					.map(v -> new FoodItemVariantDto(
							v.getId(),
							v.getPropertyType(),
							v.getVariantValue(),
							v.getPrice(),
							v.getMrp(),
							v.getIsActive(),
							v.getCreatedAt(),
							v.getUpdatedAt()
					))
					.toList());
		}

		foodItemResponseDto22.setMessage("food-item is found successfully");
		foodItemResponseDto22.setStatusCode(200);
		return foodItemResponseDto22;
	}

	@Override
	public FoodItemResponseWithMessDto deleteFoodItem(Integer id) {
		FoodItem ExistingFoodItem = foodItemRepo.findById(id)
				.orElseThrow(() -> new FoodItemNotFoundException("foodItem is not found with id: " + id));

		// Soft delete: keep out of S3 deletion logic, just in case of restoring later
		// if (ExistingFoodItem.getImageUrl() != null &&
		// !ExistingFoodItem.getImageUrl().isEmpty()) {
		// s3Service.deleteFile(ExistingFoodItem.getImageUrl());// delete from S3 bucket
		// }

		ExistingFoodItem.setIsActive(false);
		foodItemRepo.save(ExistingFoodItem);

		FoodItemResponseWithMessDto foodItemResponseWithMessDto = new FoodItemResponseWithMessDto();
		foodItemResponseWithMessDto.setMessage("Successfully deleted foodItem");
		foodItemResponseWithMessDto.setStatus(200);
		return foodItemResponseWithMessDto;

	}

	@Override
	public FoodItemResponseWithMessDto updateFoodItem(Integer id, FoodItemRequestDto foodItemDto) {
		FoodItem foodEntity = foodItemRepo.findById(id)
				.orElseThrow(() -> new FoodItemNotFoundException("foodItem is not found with id: " + id));

		Category categoryEntity = categoryRepo.findById(foodItemDto.getCategoryId())
				.orElseThrow(() -> new CategoryNotFoundException(" "));

		// CRITICAL: Preserve the original ID to prevent ModelMapper from overwriting it
		// with categoryId
		Integer existingId = foodEntity.getFoodItemId();
		modelMapper.map(foodItemDto, foodEntity);
		foodEntity.setFoodItemId(existingId);

		if (categoryEntity != null)
			foodEntity.setCategory(categoryEntity);

		// Handle absolute stock update (matching frontend modal expectation)
		if (foodItemDto.getStockQuantity() != null) {
			foodEntity.setStockQuantity(foodItemDto.getStockQuantity());
		}

		// Validation checks
		if (foodItemDto.getAvailableDelivery() == null) {
			throw new FoodItemNotFoundException(
					" pls specify Enter the getAvailableDelivery : " + foodItemDto.getAvailableDelivery());
		} else if (foodItemDto.getAvailableTakeaway() == null) {
			throw new FoodItemNotFoundException(
					" pls specify Enter the getAvailableTakeaway : " + foodItemDto.getAvailableTakeaway());
		} else if (foodItemDto.getAvailableDineIn() == null) {
			throw new FoodItemNotFoundException(
					" pls specify Enter the getAvailableDineIn : " + foodItemDto.getAvailableDineIn());
		}

		// Manual mapping for fields that ModelMapper might miss or handle incorrectly
		if (foodItemDto.getDescription() != null)
			foodEntity.setDescription(foodItemDto.getDescription());
		if (foodItemDto.getMrp() != null)
			foodEntity.setMrp(foodItemDto.getMrp());
		if (foodItemDto.getPrice() != null)
			foodEntity.setPrice(foodItemDto.getPrice());
		if (foodItemDto.getName() != null)
			foodEntity.setName(foodItemDto.getName());
		if (foodItemDto.getSku() != null)
			foodEntity.setSku(foodItemDto.getSku());
		if (foodItemDto.getType() != null)
			foodEntity.setType(foodItemDto.getType());

		if (foodItemDto.getLowStockAlertQuantity() != null) {
			foodEntity.setLowStockAlertQuantity(foodItemDto.getLowStockAlertQuantity());
		}

		if (foodItemDto.getIsActive() != null) {
			foodEntity.setIsActive(foodItemDto.getIsActive());
		}

		// Image logic
		boolean updatedImage = false;
		boolean clearedImage = false;

		if (foodItemDto.getImageFile() != null && !foodItemDto.getImageFile().isEmpty()) {
			if (foodEntity.getImageUrl() != null) {
				s3Service.deleteFile(foodEntity.getImageUrl());
			}
			String updatedImageUrl = s3Service.uploadFile(foodItemDto.getImageFile());
			foodEntity.setImageUrl(updatedImageUrl);
			updatedImage = true;
		} else if (Boolean.TRUE.equals(foodItemDto.getClearImage())) {
			if (foodEntity.getImageUrl() != null) {
				s3Service.deleteFile(foodEntity.getImageUrl());
			}
			foodEntity.setImageUrl(null);
			clearedImage = true;
		}

		// Handle variantsJson in update (Option B)
		if (foodItemDto.getVariantsJson() != null && !foodItemDto.getVariantsJson().isBlank()) {
			try {
				List<FoodItemVariantUpdateDto> reqVariants = objectMapper.readValue(
						foodItemDto.getVariantsJson(),
						new TypeReference<List<FoodItemVariantUpdateDto>>() {}
				);

				List<FoodItemVariant> existingVariants = foodEntity.getVariants();
				List<FoodItemVariant> updatedVariantsList = new ArrayList<>();

				for (FoodItemVariantUpdateDto reqVar : reqVariants) {
					FoodItemVariant matched = null;

					// 1. Match by ID if provided
					if (reqVar.getId() != null) {
						matched = existingVariants.stream()
								.filter(v -> reqVar.getId().equals(v.getId()))
								.findFirst()
								.orElse(null);
					}

					// 2. Match by variantValue case-insensitively if not matched by ID
					if (matched == null && reqVar.getVariantValue() != null) {
						matched = existingVariants.stream()
								.filter(v -> reqVar.getVariantValue().equalsIgnoreCase(v.getVariantValue()))
								.findFirst()
								.orElse(null);
					}

					if (matched != null) {
						// Update fields in place
						matched.setVariantValue(reqVar.getVariantValue());
						matched.setPropertyType(reqVar.getPropertyType());
						if (reqVar.getIsActive() != null) {
							matched.setIsActive(reqVar.getIsActive());
						}
						matched.setPrice(reqVar.getPrice() != null ? reqVar.getPrice() : 0.0);
						matched.setMrp(reqVar.getMrp() != null ? reqVar.getMrp() : 0.0);
						updatedVariantsList.add(matched);
					} else {
						// Create new variant
						FoodItemVariant v = new FoodItemVariant();
						v.setVariantValue(reqVar.getVariantValue());
						v.setPropertyType(reqVar.getPropertyType());
						v.setIsActive(reqVar.getIsActive() != null ? reqVar.getIsActive() : true);
						v.setPrice(reqVar.getPrice() != null ? reqVar.getPrice() : 0.0);
						v.setMrp(reqVar.getMrp() != null ? reqVar.getMrp() : 0.0);
						v.setFoodItem(foodEntity);
						updatedVariantsList.add(v);
					}
				}

				// Safely keep only the variants present in the request
				existingVariants.retainAll(updatedVariantsList);

				// Add the newly created/updated ones that are not already in the collection
				for (FoodItemVariant v : updatedVariantsList) {
					if (!existingVariants.contains(v)) {
						existingVariants.add(v);
					}
				}
			} catch (Exception e) {
				throw new FoodItemMissingFieldException("Invalid variants JSON format: " + e.getMessage());
			}
		}

		foodEntity.syncBasePriceAndMrp();
		foodItemRepo.save(foodEntity);

		FoodItemResponseWithMessDto dto = new FoodItemResponseWithMessDto();
		dto.setMessage("Item updated successfully");
		dto.setStatus(200);
		return dto;
	}

	@Override
	public FoodItemResponseWithMessDto markOutOfStock(Integer id) {
		FoodItem foodEntity = foodItemRepo.findById(id)
				.orElseThrow(() -> new FoodItemNotFoundException("foodItem is not found"));

		foodEntity.setStockQuantity(0.0);
		foodItemRepo.save(foodEntity);

		FoodItemResponseWithMessDto dto = new FoodItemResponseWithMessDto();
		dto.setMessage(foodEntity.getName()+"  marked as OUT OF STOCK successfully");
		dto.setStatus(200);
		return dto;
	}
}
