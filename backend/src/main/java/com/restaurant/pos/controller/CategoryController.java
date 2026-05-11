package com.restaurant.pos.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.restaurant.pos.Iservice.ICategoryService;
import com.restaurant.pos.RequestDto.CategoryRequestDto;
import com.restaurant.pos.ResponseDto.CategoryListResponseDto;
import com.restaurant.pos.ResponseDto.CategoryResponseDto;
import com.restaurant.pos.ResponseDto.CategoryResponseWithMessDto;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

	private final ICategoryService categoryService;

	@Autowired
	public CategoryController(ICategoryService categoryService) {
		this.categoryService = categoryService;
	}

	@PostMapping
	public ResponseEntity<CategoryResponseWithMessDto> createCategory(
			@Valid @RequestBody CategoryRequestDto categoryDto) {
		CategoryResponseWithMessDto createdCategory = categoryService.createCategory(categoryDto);
		return new ResponseEntity<CategoryResponseWithMessDto>(createdCategory, HttpStatus.CREATED);
	}

	@GetMapping
	public ResponseEntity<CategoryListResponseDto> getAllCategories() {
		CategoryListResponseDto response = categoryService.getAllCategories();
		return new ResponseEntity<CategoryListResponseDto>(response, HttpStatus.OK);
	}

	@GetMapping("/{id}")
	public ResponseEntity<CategoryResponseDto> getCategoryById(@PathVariable Integer id) {
		return new ResponseEntity<>(categoryService.getCategoryById(id), HttpStatus.OK);
	}

	@PutMapping("/{id}")
	public ResponseEntity<CategoryResponseWithMessDto> updateCategory(@PathVariable Integer id,
			@RequestBody CategoryRequestDto categoryDto) {
		return new ResponseEntity<>(categoryService.updateCategory(id, categoryDto), HttpStatus.OK);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<CategoryResponseWithMessDto> deleteCategory(@PathVariable Integer id) {
		return new ResponseEntity<>(categoryService.deleteCategory(id), HttpStatus.OK);
	}

	@PatchMapping("/{id}/{displayOrder}")
	public ResponseEntity<CategoryResponseWithMessDto> updDisplyOrderOnly(@PathVariable Integer id,
			@PathVariable Integer displayOrder) {
		return new ResponseEntity<>(categoryService.updDisplayOrder(id, displayOrder), HttpStatus.OK);
	}
	
	@PatchMapping("/availability/{categoryID}/{isActive}")
	public ResponseEntity<CategoryResponseWithMessDto> updateMarksNotAvaibleCategory(@PathVariable Integer categoryID,@PathVariable Boolean isActive) {
		return new ResponseEntity<CategoryResponseWithMessDto>(categoryService.marksOutofStock(categoryID, isActive),HttpStatus.OK);
	}
	
}
