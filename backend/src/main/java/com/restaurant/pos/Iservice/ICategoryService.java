package com.restaurant.pos.Iservice;

import java.util.List;

import com.restaurant.pos.RequestDto.CategoryRequestDto;
import com.restaurant.pos.ResponseDto.CategoryResponseWithMessDto;
import com.restaurant.pos.entity.Category;

public interface ICategoryService {
    Category createCategory(CategoryRequestDto categoryDto);
    List<Category> getAllCategories();
    Category getCategoryById(Integer id);
    CategoryResponseWithMessDto updateCategory(Integer id, CategoryRequestDto categoryDto);
    CategoryResponseWithMessDto deleteCategory(Integer id);
}
