package com.restaurant.pos.Iservice;

import com.restaurant.pos.RequestDto.FoodItemRequestDto;
import com.restaurant.pos.ResponseDto.FoodItemListResponseDto;
import com.restaurant.pos.ResponseDto.FoodItemResponseDto22;
import com.restaurant.pos.ResponseDto.FoodItemResponseWithMessDto;
//import com.restaurant.pos.entity.FoodItem;

public interface Ifood_itemService22 {
	FoodItemResponseWithMessDto createFoodItem(FoodItemRequestDto foodItemDto); //throws S3Exception, AwsServiceException, SdkClientException, IOException;
	FoodItemListResponseDto getAllFoodItems();
    FoodItemResponseDto22 getFoodItemById(Integer id);
    FoodItemResponseWithMessDto updateFoodItem(Integer id, FoodItemRequestDto foodItemDto); // throws S3Exception, AwsServiceException, SdkClientException, IOException;
    FoodItemResponseWithMessDto deleteFoodItem(Integer id);

    /**
     * Sets the stockQuantity of the given food item to 0,
     * effectively marking it as OUT OF STOCK.
     * Called by the inventory-page toggle button on the frontend.
     */
    FoodItemResponseWithMessDto markOutOfStock(Integer id);
}
	