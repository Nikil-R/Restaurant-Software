package com.restaurant.pos.Iservice;

import com.restaurant.pos.RequestDto.CategoryRequestDto;
import com.restaurant.pos.ResponseDto.CategoryListResponseDto;
import com.restaurant.pos.ResponseDto.CategoryResponseDto;
import com.restaurant.pos.ResponseDto.CategoryResponseWithMessDto;

public interface ICategoryService {
	CategoryResponseWithMessDto createCategory(CategoryRequestDto categoryDto);
    
	CategoryListResponseDto getAllCategories();
    
    CategoryResponseDto getCategoryById(Integer id);
    CategoryResponseWithMessDto updateCategory(Integer id, CategoryRequestDto categoryDto);
    CategoryResponseWithMessDto deleteCategory(Integer id);
    
    CategoryResponseWithMessDto updDisplayOrder(Integer categoryID,Integer displayOrder);
    
    CategoryResponseWithMessDto marksOutofStock(Integer categoryID,Boolean flag);
    
}
