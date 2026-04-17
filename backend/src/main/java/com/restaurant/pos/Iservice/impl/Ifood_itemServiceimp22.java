package com.restaurant.pos.Iservice.impl;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.CustomException.CategoryNotFoundException;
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
import com.restaurant.pos.repository.CategoryRepository;
import com.restaurant.pos.repository.FoodItemRepository;

@Service
public class Ifood_itemServiceimp22 implements Ifood_itemService22 {

	private FoodItemRepository foodItemRepo;
	private CategoryRepository categoryRepo;
	private ModelMapper modelMapper;
	private S3Service s3Service;

	@Autowired
	public Ifood_itemServiceimp22(FoodItemRepository foodItemRepo, CategoryRepository categoryRepo,
			ModelMapper modelMapper, S3Service s3Service) {
		this.foodItemRepo = foodItemRepo;
		this.categoryRepo = categoryRepo;
		this.modelMapper = modelMapper;
		this.s3Service = s3Service;
	}

	@Override
	public FoodItemResponseWithMessDto createFoodItem(FoodItemRequestDto foodItemDto) {

		Category categoryEntity = categoryRepo.findById(foodItemDto.getCategoryId()).orElseThrow(
				() -> new CategoryNotFoundException("category is Not found with id :" + foodItemDto.getCategoryId()));

		FoodItem foodItem_entity = modelMapper.map(foodItemDto, FoodItem.class);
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

		foodItemRepo.save(foodItem_entity);

		FoodItemResponseWithMessDto foodItemResponseWithMessDto = modelMapper.map(foodItem_entity,
				FoodItemResponseWithMessDto.class);
		foodItemResponseWithMessDto.setMessage("food-item & Image Successfully created");
		foodItemResponseWithMessDto.setStatus(201);
		return foodItemResponseWithMessDto;
	}

	@Override
	public FoodItemListResponseDto getAllFoodItems() {

		List<FoodItem> listFoodItem = foodItemRepo.findAll();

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
		foodItemResponseDto22.setMessage("food-item is found successfully");
		foodItemResponseDto22.setStatusCode(200);
		return foodItemResponseDto22;
	}

	@Override
	public FoodItemResponseWithMessDto deleteFoodItem(Integer id) {
		FoodItem ExistingFoodItem = foodItemRepo.findById(id)
				.orElseThrow(() -> new FoodItemNotFoundException("foodItem is not found with id: " + id));

		// what if foodtItem is present but not the image. so in tht case throw
		// ImageDeleteException
		if (ExistingFoodItem.getImageUrl() != null && !ExistingFoodItem.getImageUrl().isEmpty()) {
			s3Service.deleteFile(ExistingFoodItem.getImageUrl());// delete from S3 bucket
		}

		// delete food item regardless of image
		foodItemRepo.deleteById(id);

		FoodItemResponseWithMessDto foodItemResponseWithMessDto = new FoodItemResponseWithMessDto();
		foodItemResponseWithMessDto.setMessage("Successfully deleted foodItem with id: " + id);
		foodItemResponseWithMessDto.setStatus(200);
		return foodItemResponseWithMessDto;

	}

	@Override
	public FoodItemResponseWithMessDto updateFoodItem(Integer id, FoodItemRequestDto foodItemDto) {
		FoodItem foodEntity = foodItemRepo.findById(id)
				.orElseThrow(() -> new FoodItemNotFoundException("foodItem is not found with id: " + id));

		Category categoryEntity = categoryRepo.findById(foodItemDto.getCategoryId())
				.orElseThrow(() -> new CategoryNotFoundException(" "));

		// Entered by me here throws error if you didnot enter AvailableDelivery.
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

		// Null-safe basic field updates
		if (foodItemDto.getAvailableDineIn() != null)
			foodEntity.setAvailableDineIn(foodItemDto.getAvailableDineIn());
		if (foodItemDto.getAvailableDelivery() != null)
			foodEntity.setAvailableDelivery(foodItemDto.getAvailableDelivery());
		if (foodItemDto.getAvailableTakeaway() != null)
			foodEntity.setAvailableTakeaway(foodItemDto.getAvailableTakeaway());
		if (categoryEntity != null)
			foodEntity.setCategory(categoryEntity);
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

		// Stock Updates
		if (foodItemDto.getStockQuantity() != null) {
			Double currentStock = foodEntity.getStockQuantity() != null ? foodEntity.getStockQuantity() : 0.0;
			// Automatically ADD the incoming quantity to the existing stock!
			foodEntity.setStockQuantity(currentStock + foodItemDto.getStockQuantity());
		}
		if (foodItemDto.getLowStockAlertQuantity() != null) {
			foodEntity.setLowStockAlertQuantity(foodItemDto.getLowStockAlertQuantity());
		}

		// Fixed Image Logic: Only delete/update if necessary
		boolean updatedImage = false;
		boolean clearedImage = false;

		if (foodItemDto.getImageFile() != null && !foodItemDto.getImageFile().isEmpty()) {
			// New file provided -> replace existing
			if (foodEntity.getImageUrl() != null) {
				s3Service.deleteFile(foodEntity.getImageUrl());
			}
			String updatedImageUrl = s3Service.uploadFile(foodItemDto.getImageFile());
			foodEntity.setImageUrl(updatedImageUrl);
			updatedImage = true;
		} else if (Boolean.TRUE.equals(foodItemDto.getClearImage())) {
			// Explicit request to clear image
			if (foodEntity.getImageUrl() != null) {
				s3Service.deleteFile(foodEntity.getImageUrl());
			}
			foodEntity.setImageUrl(null);
			clearedImage = true;
		}
		// Otherwise, keep foodEntity.getImageUrl() as is.

		foodItemRepo.save(foodEntity);

		FoodItemResponseWithMessDto dto = new FoodItemResponseWithMessDto();
		if (updatedImage) {
			dto.setMessage("Food item updated successfully with new image");
		} else if (clearedImage) {
			dto.setMessage("deleted Image in s3Bucket and setted in Db as Null");
		} else {
			dto.setMessage("Other basic values are Updated");
		}
		dto.setStatus(200);
		return dto;
	}
}
