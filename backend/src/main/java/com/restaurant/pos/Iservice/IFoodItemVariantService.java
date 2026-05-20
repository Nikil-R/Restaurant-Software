package com.restaurant.pos.Iservice;

import com.restaurant.pos.RequestDto.FoodItemVariantRequestDto;
import com.restaurant.pos.ResponseDto.FoodItemVariantDto;

public interface IFoodItemVariantService {
	FoodItemVariantDto addVariant(Integer foodItemId, FoodItemVariantRequestDto request);
	FoodItemVariantDto updateVariant(Integer variantId, FoodItemVariantRequestDto request);
	void deleteVariant(Integer variantId);
}
