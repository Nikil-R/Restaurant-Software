package com.restaurant.pos;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.restaurant.pos.Iservice.impl.Ifood_itemServiceimp22;
import com.restaurant.pos.RequestDto.FoodItemRequestDto;
import com.restaurant.pos.entity.Category;
import com.restaurant.pos.entity.FoodItem;
import com.restaurant.pos.entity.FoodItemVariant;
import com.restaurant.pos.repository.CategoryRepository;
import com.restaurant.pos.repository.FoodItemRepository;

@ExtendWith(MockitoExtension.class)
public class Ifood_itemServiceimp22Test {

	@Mock
	private FoodItemRepository foodItemRepo;
	@Mock
	private CategoryRepository categoryRepo;
	@Mock
	private ModelMapper modelMapper;
	@Spy
	private ObjectMapper objectMapper = new ObjectMapper();

	@InjectMocks
	private Ifood_itemServiceimp22 foodItemService;

	private FoodItem existingFoodItem;
	private Category category;

	@BeforeEach
	public void setUp() {
		category = new Category();
		category.setCategoryId(1);
		category.setName("Pizzas");

		existingFoodItem = new FoodItem();
		existingFoodItem.setFoodItemId(3);
		existingFoodItem.setName("Chicken Pizza");
		existingFoodItem.setPrice(100.0);
		existingFoodItem.setMrp(105.0);
		existingFoodItem.setStockQuantity(0.0);
		existingFoodItem.setLowStockAlertQuantity(8.0);
		existingFoodItem.setCategory(category);

		List<FoodItemVariant> variants = new ArrayList<>();
		FoodItemVariant variant1 = new FoodItemVariant();
		variant1.setVariantId(10);
		variant1.setVariantName("Small");
		variant1.setPrice(80.0);
		variant1.setMrp(80.0);
		variant1.setFoodItem(existingFoodItem);
		variants.add(variant1);

		existingFoodItem.setVariants(variants);
	}

	@Test
	public void testUpdateFoodItem_InPlaceVariantUpdate() {
		FoodItemRequestDto requestDto = new FoodItemRequestDto();
		requestDto.setCategoryId(1);
		requestDto.setName("Chicken Pizza");
		requestDto.setPrice(100.0);
		requestDto.setMrp(105.0);
		requestDto.setStockQuantity(10.0); // Updating stock from 0 to 10
		requestDto.setLowStockAlertQuantity(8.0);
		requestDto.setAvailableDelivery(true);
		requestDto.setAvailableTakeaway(false);
		requestDto.setAvailableDineIn(true);
		
		// Send the same variant name but with updated price
		requestDto.setVariantsJson("[{\"variantId\":10,\"variantName\":\"Small\",\"price\":90.0,\"mrp\":90.0}]");

		when(foodItemRepo.findById(3)).thenReturn(Optional.of(existingFoodItem));
		when(categoryRepo.findById(1)).thenReturn(Optional.of(category));

		foodItemService.updateFoodItem(3, requestDto);

		// Verify stock was updated
		assertEquals(10.0, existingFoodItem.getStockQuantity());

		// Verify variant list contains exactly 1 item
		assertEquals(1, existingFoodItem.getVariants().size());
		FoodItemVariant updatedVar = existingFoodItem.getVariants().get(0);
		
		// Verify it updated the existing instance in place (retaining variantId 10)
		assertEquals(10, updatedVar.getVariantId());
		assertEquals("Small", updatedVar.getVariantName());
		assertEquals(90.0, updatedVar.getPrice());
		assertEquals(90.0, updatedVar.getMrp());
	}
}
