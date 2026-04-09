package com.restaurant.pos.Iservice;

import java.util.List;
import com.restaurant.pos.RequestDto.FoodItemRequestDto;
import com.restaurant.pos.entity.FoodItem;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessDto;

public interface Ifood_itemService {
    FoodItem createFoodItem(FoodItemRequestDto foodItemDto);
    List<FoodItem> getAllFoodItems();
    FoodItem getFoodItemById(Integer id);
    DineInResponseWithMessDto updateFoodItem(Integer id, FoodItemRequestDto foodItemDto);
    DineInResponseWithMessDto deleteFoodItem(Integer id);
}
