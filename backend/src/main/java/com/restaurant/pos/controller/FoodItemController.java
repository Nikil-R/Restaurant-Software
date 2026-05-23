package com.restaurant.pos.controller;

import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.restaurant.pos.Iservice.Ifood_itemService22;
import com.restaurant.pos.RequestDto.FoodItemRequestDto;
import com.restaurant.pos.ResponseDto.FoodItemListResponseDto;
import com.restaurant.pos.ResponseDto.FoodItemResponseDto22;
import com.restaurant.pos.ResponseDto.FoodItemResponseWithMessDto;

//import com.restaurant.pos.ResponseDto.FoodItemListResponseDto;
//import com.restaurant.pos.ResponseDto.FoodItemResponseDto22;
//import com.restaurant.pos.ResponseDto.FoodItemResponseWithMessDto;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/food-items")
public class FoodItemController {

    private final Ifood_itemService22 foodItemService;

    @Autowired
    public FoodItemController(Ifood_itemService22 foodItemService) {
        this.foodItemService = foodItemService;
    }

    @PostMapping
    public ResponseEntity<FoodItemResponseWithMessDto> createFoodItem(@Valid @ModelAttribute FoodItemRequestDto foodItemDto) {
    	return new ResponseEntity<>(foodItemService.createFoodItem(foodItemDto), HttpStatus.CREATED);
    }
    
    @GetMapping
    public ResponseEntity<FoodItemListResponseDto> getAllFoodItems() {
        return new ResponseEntity<>(
            foodItemService.getAllFoodItems(), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<FoodItemResponseDto22> getFoodItemById(
            @PathVariable Integer id) {
        return new ResponseEntity<>(
            foodItemService.getFoodItemById(id), HttpStatus.OK);
    }

    @PutMapping("/{id}")
    public ResponseEntity<FoodItemResponseWithMessDto> updateFoodItem(
            @PathVariable Integer id,
            @ModelAttribute FoodItemRequestDto foodItemDto) {
        return new ResponseEntity<>(
            foodItemService.updateFoodItem(id, foodItemDto), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<FoodItemResponseWithMessDto> deleteFoodItem(
            @PathVariable Integer id) {
        return new ResponseEntity<>(
            foodItemService.deleteFoodItem(id), HttpStatus.OK);
    }

    /**
     * Inventory toggle – marks a food item as OUT OF STOCK by setting stockQuantity = 0.
     * Frontend calls: PATCH /api/v1/food-items/{id}/out-of-stock
     */
    @PatchMapping("/{id}")
    public ResponseEntity<FoodItemResponseWithMessDto> markOutOfStock(
            @PathVariable Integer id) {
        return new ResponseEntity<>(
            foodItemService.markOutOfStock(id), HttpStatus.OK);
    }
}