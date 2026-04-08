package com.restaurant.pos.Iservice;

import java.util.List;
import com.restaurant.pos.RequestDto.CategoryRequestDto;
import com.restaurant.pos.entity.Category;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessDto;

public interface ICategoryService {
    Category createCategory(CategoryRequestDto categoryDto);
    List<Category> getAllCategories();
    Category getCategoryById(Integer id);
    DineInResponseWithMessDto updateCategory(Integer id, CategoryRequestDto categoryDto);
    DineInResponseWithMessDto deleteCategory(Integer id);
}
