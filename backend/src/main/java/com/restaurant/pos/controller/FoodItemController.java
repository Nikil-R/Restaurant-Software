package com.restaurant.pos.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.restaurant.pos.Iservice.Ifood_itemService;
import com.restaurant.pos.RequestDto.FoodItemRequestDto;
import com.restaurant.pos.entity.FoodItem;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessDto;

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
    public ResponseEntity<FoodItem> createFoodItem(@Valid @RequestBody FoodItemRequestDto foodItemDto) {
        return new ResponseEntity<>(foodItemService.createFoodItem(foodItemDto), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<FoodItem>> getAllFoodItems() {
        return new ResponseEntity<>(foodItemService.getAllFoodItems(), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<FoodItem> getFoodItemById(@PathVariable Integer id) {
        return new ResponseEntity<>(foodItemService.getFoodItemById(id), HttpStatus.OK);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DineInResponseWithMessDto> updateFoodItem(@PathVariable Integer id, @RequestBody FoodItemRequestDto foodItemDto) {
        return new ResponseEntity<>(foodItemService.updateFoodItem(id, foodItemDto), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<DineInResponseWithMessDto> deleteFoodItem(@PathVariable Integer id) {
        return new ResponseEntity<>(foodItemService.deleteFoodItem(id), HttpStatus.OK);
    }
}
