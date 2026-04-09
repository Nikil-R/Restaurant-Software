package com.restaurant.pos.controller;

import java.util.List;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.pos.Iservice.ICategoryService;
import com.restaurant.pos.RequestDto.CategoryRequestDto;
import com.restaurant.pos.entity.Category;
import com.restaurant.pos.ResponseDto.CategorySingleResponseDto;
import com.restaurant.pos.ResponseDto.CategoryListResponseDto;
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
    public ResponseEntity<CategorySingleResponseDto> createCategory(@Valid @RequestBody CategoryRequestDto categoryDto) {
        Category createdCategory = categoryService.createCategory(categoryDto);
        CategorySingleResponseDto response = new CategorySingleResponseDto();
        response.setMessage("ypur catrgory is created");
        response.setStatus(200);
        response.setData(createdCategory);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<CategoryListResponseDto> getAllCategories() {
        List<Category> categories = categoryService.getAllCategories();
        CategoryListResponseDto response = new CategoryListResponseDto();
        response.setMessage("fetched Successflly");
        response.setStatus(200);
        response.setData(categories);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategorySingleResponseDto> getCategoryById(@PathVariable Integer id) {
        Category category = categoryService.getCategoryById(id);
        CategorySingleResponseDto response = new CategorySingleResponseDto();
        response.setMessage("fetched Successflly");
        response.setStatus(200);
        response.setData(category);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoryResponseWithMessDto> updateCategory(@PathVariable Integer id, @RequestBody CategoryRequestDto categoryDto) {
        return new ResponseEntity<>(categoryService.updateCategory(id, categoryDto), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<CategoryResponseWithMessDto> deleteCategory(@PathVariable Integer id) {
        return new ResponseEntity<>(categoryService.deleteCategory(id), HttpStatus.OK);
    }
}
