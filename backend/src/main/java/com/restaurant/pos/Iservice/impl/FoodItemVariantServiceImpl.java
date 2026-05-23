package com.restaurant.pos.Iservice.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.restaurant.pos.CustomException.FoodItemNotFoundException;
import com.restaurant.pos.Iservice.IFoodItemVariantService;
import com.restaurant.pos.RequestDto.FoodItemVariantRequestDto;
import com.restaurant.pos.RequestDto.FoodItemVariantUpdateDto;
import com.restaurant.pos.ResponseDto.FoodItemVariantDto;
import com.restaurant.pos.entity.FoodItem;
import com.restaurant.pos.entity.FoodItemVariant;
import com.restaurant.pos.repository.FoodItemRepository;
import com.restaurant.pos.repository.FoodItemVariantRepository;

@Service
public class FoodItemVariantServiceImpl implements IFoodItemVariantService {

	private final FoodItemRepository foodItemRepo;
	private final FoodItemVariantRepository foodItemVariantRepo;

	@Autowired
	public FoodItemVariantServiceImpl(FoodItemRepository foodItemRepo, FoodItemVariantRepository foodItemVariantRepo) {
		this.foodItemRepo = foodItemRepo;
		this.foodItemVariantRepo = foodItemVariantRepo;
	}

	@Override
	@Transactional
	public FoodItemVariantDto addVariant(Integer foodItemId, FoodItemVariantRequestDto request) {
		FoodItem foodItem = foodItemRepo.findById(foodItemId)
				.orElseThrow(() -> new FoodItemNotFoundException("Food item not found with id: " + foodItemId));

		FoodItemVariant variant = new FoodItemVariant();
		variant.setPropertyType(request.getPropertyType());
		variant.setVariantValue(request.getVariantValue());
		variant.setPrice(request.getPrice() != null ? request.getPrice() : 0.0);
		variant.setMrp(request.getMrp() != null ? request.getMrp() : 0.0);
		variant.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
		variant.setFoodItem(foodItem);

		FoodItemVariant saved = foodItemVariantRepo.save(variant);
		foodItem.getVariants().add(saved);
		foodItem.syncBasePriceAndMrp();
		foodItemRepo.save(foodItem);
		return new FoodItemVariantDto(
				saved.getId(),
				saved.getPropertyType(),
				saved.getVariantValue(),
				saved.getPrice(),
				saved.getMrp(),
				saved.getIsActive(),
				saved.getCreatedAt(),
				saved.getUpdatedAt()
		);
	}

	@Override
	@Transactional
	public FoodItemVariantDto updateVariant(Integer variantId, FoodItemVariantUpdateDto request) {
		FoodItemVariant variant = foodItemVariantRepo.findById(variantId)
				.orElseThrow(() -> new FoodItemNotFoundException("Food variant not found with id: " + variantId));

		if (request.getPropertyType() != null) {
			variant.setPropertyType(request.getPropertyType());
		}
		if (request.getVariantValue() != null) {
			variant.setVariantValue(request.getVariantValue());
		}
		if (request.getPrice() != null) {
			variant.setPrice(request.getPrice());
		}
		if (request.getMrp() != null) {
			variant.setMrp(request.getMrp());
		}
		if (request.getIsActive() != null) {
			variant.setIsActive(request.getIsActive());
		}

		FoodItemVariant saved = foodItemVariantRepo.save(variant);
		FoodItem foodItem = saved.getFoodItem();
		if (foodItem != null) {
			foodItem.syncBasePriceAndMrp();
			foodItemRepo.save(foodItem);
		}
		return new FoodItemVariantDto(
				saved.getId(),
				saved.getPropertyType(),
				saved.getVariantValue(),
				saved.getPrice(),
				saved.getMrp(),
				saved.getIsActive(),
				saved.getCreatedAt(),
				saved.getUpdatedAt()
		);
	}

	@Override
	@Transactional
	public void deleteVariant(Integer variantId) {
		FoodItemVariant variant = foodItemVariantRepo.findById(variantId)
				.orElseThrow(() -> new FoodItemNotFoundException("Food variant not found with id: " + variantId));

		FoodItem foodItem = variant.getFoodItem();
		if (foodItem != null) {
			foodItem.getVariants().remove(variant);
			foodItem.syncBasePriceAndMrp();
			foodItemRepo.save(foodItem);
		}
		foodItemVariantRepo.delete(variant);
	}
}
