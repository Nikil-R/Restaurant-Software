package com.restaurant.pos.Iservice.impl;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.CustomException.CategoryNotFoundException;
import com.restaurant.pos.Iservice.ICategoryService;
import com.restaurant.pos.RequestDto.CategoryRequestDto;
import com.restaurant.pos.entity.Category;
import com.restaurant.pos.repository.CategoryRepository;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessDto;

@Service
public class ICategoryServiceimp implements ICategoryService {

    private final CategoryRepository categoryRepository;
    private final ModelMapper modelMapper;

    @Autowired
    public ICategoryServiceimp(CategoryRepository categoryRepository, ModelMapper modelMapper) {
        this.categoryRepository = categoryRepository;
        this.modelMapper = modelMapper;
    }

    @Override
    public Category createCategory(CategoryRequestDto categoryDto) {
        Category category = modelMapper.map(categoryDto, Category.class);
        category.setCategoryId(null); // Ensure this is treated as a new record
        return categoryRepository.save(category);
    }

    @Override
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Override
    public Category getCategoryById(Integer id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new CategoryNotFoundException("Category not found with ID: " + id));
    }

    @Override
    public DineInResponseWithMessDto updateCategory(Integer id, CategoryRequestDto categoryDto) {
        Category existingCategory = getCategoryById(id);
        
        if (categoryDto.getName() != null) existingCategory.setName(categoryDto.getName());
        if (categoryDto.getDescription() != null) existingCategory.setDescription(categoryDto.getDescription());
        if (categoryDto.getType() != null) existingCategory.setType(categoryDto.getType());
        if (categoryDto.getIsActive() != null) existingCategory.setIsActive(categoryDto.getIsActive());
        if (categoryDto.getDisplayOrder() != null) existingCategory.setDisplayOrder(categoryDto.getDisplayOrder());

        categoryRepository.save(existingCategory);

        DineInResponseWithMessDto response = new DineInResponseWithMessDto();
        response.setMessage("Successfully Category Updated With id : " + id);
        response.setStatus(200);
        return response;
    }

    @Override
    public DineInResponseWithMessDto deleteCategory(Integer id) {
        Category category = getCategoryById(id);
        categoryRepository.delete(category);
        
        DineInResponseWithMessDto response = new DineInResponseWithMessDto();
        response.setMessage("Successfully Category Deleted with id : " + id);
        response.setStatus(200);
        return response;
    }
}
