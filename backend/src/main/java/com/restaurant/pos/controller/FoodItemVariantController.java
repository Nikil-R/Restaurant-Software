package com.restaurant.pos.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.pos.Iservice.IFoodItemVariantService;
import com.restaurant.pos.RequestDto.FoodItemVariantRequestDto;
import com.restaurant.pos.RequestDto.FoodItemVariantUpdateDto;
import com.restaurant.pos.ResponseDto.FoodItemVariantDto;
import com.restaurant.pos.ResponseDto.FoodItemVariantResponseMessDto;

@RestController
@RequestMapping("/api/v1/food-items")
public class FoodItemVariantController {

	private final IFoodItemVariantService variantService;

	@Autowired
	public FoodItemVariantController(IFoodItemVariantService variantService) {
		this.variantService = variantService;
	}

	@PostMapping("/{foodItemId}/variants")
	public ResponseEntity<FoodItemVariantDto> addVariant(
			@PathVariable Integer foodItemId,
			@RequestBody FoodItemVariantRequestDto request) {
		return new ResponseEntity<>(variantService.addVariant(foodItemId, request), HttpStatus.CREATED);
	}

	@PutMapping("/variants/{variantId}")
	public ResponseEntity<FoodItemVariantDto> updateVariant(
			@PathVariable Integer variantId,
			@RequestBody FoodItemVariantUpdateDto request) {
		return new ResponseEntity<>(variantService.updateVariant(variantId, request), HttpStatus.OK);
	}

	@DeleteMapping("/variants/{variantId}")
	public ResponseEntity<FoodItemVariantResponseMessDto> deleteVariant(@PathVariable Integer variantId) {
		variantService.deleteVariant(variantId);
		FoodItemVariantResponseMessDto response = new FoodItemVariantResponseMessDto("Variant deleted successfully", 200);
		return new ResponseEntity<>(response, HttpStatus.OK);
	}
}
