package com.restaurant.pos.Iservice.impl;

import java.util.ArrayList;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.CustomException.CategoryNotFoundException;
import com.restaurant.pos.CustomException.CategoryHasFoodItemsException;
import com.restaurant.pos.Iservice.ICategoryService;
import com.restaurant.pos.RequestDto.CategoryRequestDto;
import com.restaurant.pos.ResponseDto.CategoryListResponseDto;
import com.restaurant.pos.ResponseDto.CategoryResponseDto;
import com.restaurant.pos.ResponseDto.CategoryResponseWithMessDto;
import com.restaurant.pos.ResponseDto.CategorySingleResponseDto;
import com.restaurant.pos.entity.Category;
import com.restaurant.pos.entity.FoodItem;
import com.restaurant.pos.repository.CategoryRepository;

@Service
public class ICategoryServiceimp implements ICategoryService {

	private final CategoryRepository categoryRepository;
	private final ModelMapper modelMapper;

	@Autowired
	public ICategoryServiceimp(CategoryRepository categoryRepository, ModelMapper modelMapper) {
		this.categoryRepository = categoryRepository;
		this.modelMapper = modelMapper;
	}

	@Override // updated for return only Message+StatusCode
	public CategoryResponseWithMessDto createCategory(CategoryRequestDto categoryDto) {

		// ✅ Check DB — does this displayOrder already exist?
		if (categoryRepository.existsByDisplayOrder(categoryDto.getDisplayOrder())) {
			throw new CategoryNotFoundException("Display order " + categoryDto.getDisplayOrder()
					+ " already exists! Please use a different display order.");
		}

		// Only reaches here if displayOrder is unique ✅
		Category category = modelMapper.map(categoryDto, Category.class);
		categoryRepository.save(category);

		CategoryResponseWithMessDto categoryResponseWithMessDto = new CategoryResponseWithMessDto();
		categoryResponseWithMessDto.setMessage("Category is created successFully");
		categoryResponseWithMessDto.setStatus(201);
		return categoryResponseWithMessDto;
	}

	@Override
	public CategoryListResponseDto getAllCategories() {

		List<Category> categoryEntity = categoryRepository.findByIsActiveTrueOrIsActiveIsNull();

		List<CategorySingleResponseDto> listDto = new ArrayList<>();
		for (Category cat : categoryEntity) {
			CategorySingleResponseDto dto = modelMapper.map(cat, CategorySingleResponseDto.class);
			listDto.add(dto);
		}

		CategoryListResponseDto response = new CategoryListResponseDto();
		response.setCategoryResponse(listDto);
		response.setMessage("fetched category Details");
		response.setStatus(200);

		return response;
	}

	@Override
	public CategoryResponseDto getCategoryById(Integer id) {
		Category categoryEntity = categoryRepository.findById(id)
				.orElseThrow(() -> new CategoryNotFoundException("Category not found with ID: " + id));

		CategoryResponseDto categoryResponseDto = modelMapper.map(categoryEntity, CategoryResponseDto.class);
		categoryResponseDto.setMessage("fecthed Successfully");
		categoryResponseDto.setStatusCode(200);
		return categoryResponseDto;
	}

	@Override
	public CategoryResponseWithMessDto updateCategory(Integer id, CategoryRequestDto categoryDto) {
		Category existingCategory = categoryRepository.findById(id)
				.orElseThrow(() -> new CategoryNotFoundException("Category not found with ID: " + id));

		if (categoryDto.getName() != null)
			existingCategory.setName(categoryDto.getName());
		if (categoryDto.getType() != null)
			existingCategory.setType(categoryDto.getType());
		if (categoryDto.getIsActive() != null)
			existingCategory.setIsActive(categoryDto.getIsActive());

		if (categoryDto.getDisplayOrder() != null
				&& !categoryDto.getDisplayOrder().equals(existingCategory.getDisplayOrder())) {
			// Check DB — does this new displayOrder already exist?
			if (categoryRepository.existsByDisplayOrder(categoryDto.getDisplayOrder())) {
				throw new CategoryNotFoundException("Display order " + categoryDto.getDisplayOrder()
						+ " already exists! Please use a different display order.");
			}
			existingCategory.setDisplayOrder(categoryDto.getDisplayOrder());
		}

		categoryRepository.save(existingCategory);

		CategoryResponseWithMessDto response = new CategoryResponseWithMessDto();
		response.setMessage("Successfully Category Updated With id : " + id);
		response.setStatus(200);
		return response;
	}

	@Override
	public CategoryResponseWithMessDto deleteCategory(Integer id) {
		Category category = categoryRepository.findById(id)
				.orElseThrow(() -> new CategoryNotFoundException("Category not found with ID: " + id));

		if (category.getFoodItems() != null
				&& category.getFoodItems().stream().anyMatch(f -> !Boolean.FALSE.equals(f.getIsActive()))) {
			throw new CategoryHasFoodItemsException(
					"Cannot delete this category because it contains active food items. Please delete all food items first.");
		}

		category.setIsActive(false);
		category.setDisplayOrder(null);
		categoryRepository.save(category);

		CategoryResponseWithMessDto response = new CategoryResponseWithMessDto();
		response.setMessage("Successfully Category Deleted with id : " + id);
		response.setStatus(200);
		return response;
	}

	@Override
	public CategoryResponseWithMessDto updDisplayOrder(Integer categoryID, Integer newOrder) {
		Category targetCategory = categoryRepository.findById(categoryID)
				.orElseThrow(() -> new CategoryNotFoundException("Category not found with ID: " + categoryID));

		Integer oldOrder = targetCategory.getDisplayOrder();

		if (oldOrder != null && oldOrder.equals(newOrder)) {
			CategoryResponseWithMessDto response = new CategoryResponseWithMessDto();
			response.setMessage("DisplayOrder successfully Updated");
			response.setStatus(200);
			return response;
		}

		List<Category> allDB = categoryRepository.findAll();
		List<Category> allCategories = new ArrayList<>();

		boolean needsGhostCleanup = false;
		for (Category c : allDB) {
			if (Boolean.FALSE.equals(c.getIsActive())) {
				if (c.getDisplayOrder() != null) {
					c.setDisplayOrder(null);
					needsGhostCleanup = true;
				}
			} else {
				allCategories.add(c);
			}
		}

		if (needsGhostCleanup) {
			categoryRepository.saveAllAndFlush(allDB); // nullifies ghost entries
		}

		allCategories.sort((c1, c2) -> {
			int o1 = c1.getDisplayOrder() == null ? Integer.MAX_VALUE : c1.getDisplayOrder();
			int o2 = c2.getDisplayOrder() == null ? Integer.MAX_VALUE : c2.getDisplayOrder();
			return Integer.compare(o1, o2);
		});

		allCategories.removeIf(c -> c.getCategoryId().equals(categoryID));

		int targetIndex = Math.max(0, Math.min(newOrder - 1, allCategories.size()));
		allCategories.add(targetIndex, targetCategory);

		for (int i = 0; i < allCategories.size(); i++) {
			allCategories.get(i).setDisplayOrder(-(i + 1));
		}
		categoryRepository.saveAllAndFlush(allCategories);

		for (int i = 0; i < allCategories.size(); i++) {
			allCategories.get(i).setDisplayOrder(i + 1);
		}
		categoryRepository.saveAll(allCategories);

		CategoryResponseWithMessDto categoryResponseWithMessDto = new CategoryResponseWithMessDto();
		categoryResponseWithMessDto.setMessage("DisplayOrder successfully Updated and Auto-Shifted");
		categoryResponseWithMessDto.setStatus(200);
		return categoryResponseWithMessDto;
	}

	@Override // can be reused for both in n out
	public CategoryResponseWithMessDto marksOutofStock(Integer categoryID, Boolean flag) {
		Category categoryEntity = categoryRepository.findById(categoryID)
				.orElseThrow(() -> new CategoryNotFoundException("Category not found"));
		// update for both true and false
		categoryEntity.setIsActive(flag);
		List<FoodItem> categoryFoodItems = categoryEntity.getFoodItems();
		
		for (FoodItem foodItem : categoryFoodItems) {
			foodItem.setIsActive(flag);
		}
		
		categoryRepository.save(categoryEntity);
		CategoryResponseWithMessDto responseDto = new CategoryResponseWithMessDto();
		if (flag == false) {
			responseDto.setMessage(categoryEntity.getName() + " Category & Associted FoodItem is Marked As Not Available");
		} else {
			responseDto.setMessage(categoryEntity.getName() + " Category Associted FoodItem is Available");
		}
		responseDto.setStatus(200);
		return responseDto;
	}

}
