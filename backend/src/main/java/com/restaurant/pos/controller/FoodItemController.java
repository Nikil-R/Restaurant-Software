package com.restaurant.pos.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.pos.Iservice.Ifood_itemService;
import com.restaurant.pos.RequestDto.FoodItemRequestDto;
import com.restaurant.pos.ResponseDto.FoodItemResponseWithMessDto;
import com.restaurant.pos.ResponseDto.FoodItemSingleResponseDto;
import com.restaurant.pos.ResponseDto.FoodItemListResponseDto;
import com.restaurant.pos.entity.FoodItem;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/food-items")
public class FoodItemController {

    private final Ifood_itemService foodItemService;

    @Autowired
    public FoodItemController(Ifood_itemService foodItemService) {
        this.foodItemService = foodItemService;
    }

    @PostMapping
    public ResponseEntity<FoodItemSingleResponseDto> createFoodItem(@Valid @ModelAttribute FoodItemRequestDto foodItemDto) {
        FoodItem createdFoodItem = foodItemService.createFoodItem(foodItemDto);
        FoodItemSingleResponseDto response = new FoodItemSingleResponseDto();
        response.setMessage("your food item is created");
        response.setStatus(200);
        response.setData(createdFoodItem);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<FoodItemListResponseDto> getAllFoodItems() {
        List<FoodItem> foodItems = foodItemService.getAllFoodItems();
        FoodItemListResponseDto response = new FoodItemListResponseDto();
        response.setMessage("fetched successfully");
        response.setStatus(200);
        response.setData(foodItems);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<FoodItemSingleResponseDto> getFoodItemById(@PathVariable Integer id) {
        FoodItem foodItem = foodItemService.getFoodItemById(id);
        FoodItemSingleResponseDto response = new FoodItemSingleResponseDto();
        response.setMessage("fetched successfully");
        response.setStatus(200);
        response.setData(foodItem);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @PutMapping("/{id}")
    public ResponseEntity<FoodItemResponseWithMessDto> updateFoodItem(@PathVariable Integer id, @ModelAttribute FoodItemRequestDto foodItemDto) {
        return new ResponseEntity<>(foodItemService.updateFoodItem(id, foodItemDto), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<FoodItemResponseWithMessDto> deleteFoodItem(@PathVariable Integer id) {
        return new ResponseEntity<>(foodItemService.deleteFoodItem(id), HttpStatus.OK);
    }
}
