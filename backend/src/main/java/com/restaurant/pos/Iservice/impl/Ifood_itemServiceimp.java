//package com.restaurant.pos.Iservice.impl;
//
//import java.util.List;
//
//import org.modelmapper.ModelMapper;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//
//import com.restaurant.pos.CustomException.CategoryNotFoundException;
//import com.restaurant.pos.CustomException.FoodItemNotFoundException;
//import com.restaurant.pos.Iservice.IImageUploadService;
//import com.restaurant.pos.Iservice.Ifood_itemService;
//import com.restaurant.pos.RequestDto.FoodItemRequestDto;
//import com.restaurant.pos.ResponseDto.FoodItemResponseWithMessDto;
//import com.restaurant.pos.entity.Category;
//import com.restaurant.pos.entity.FoodItem;
//import com.restaurant.pos.entity.ImageFile;
//import com.restaurant.pos.repository.CategoryRepository;
//import com.restaurant.pos.repository.FoodItemRepository;
//
////@Service
//public class Ifood_itemServiceimp implements Ifood_itemService {
//
//    private final FoodItemRepository foodItemRepository;
//    private final CategoryRepository categoryRepository;
//    private final ModelMapper modelMapper;
//    private final IImageUploadService imageUploadService;
//
//    @Autowired
//    public Ifood_itemServiceimp(FoodItemRepository foodItemRepository, CategoryRepository categoryRepository, ModelMapper modelMapper, com.restaurant.pos.Iservice.IImageUploadService imageUploadService) {
//        this.foodItemRepository = foodItemRepository;
//        this.categoryRepository = categoryRepository;
//        this.modelMapper = modelMapper;
//        this.imageUploadService = imageUploadService;
//    }
//
//    @Override
//    public FoodItem createFoodItem(FoodItemRequestDto foodItemDto) {
//        Category category = categoryRepository.findById(foodItemDto.getCategoryId())
//                .orElseThrow(() -> new CategoryNotFoundException("Category not found with ID: " + foodItemDto.getCategoryId()));
//        
//        FoodItem foodItem = modelMapper.map(foodItemDto, FoodItem.class);
//        
//        // Handle direct file upload if present
//        if (foodItemDto.getImageFile() != null && !foodItemDto.getImageFile().isEmpty()) {
//            try {
//                ImageFile uploaded = imageUploadService.uploadImage(foodItemDto.getImageFile());
////                foodItem.setImageUrl(uploaded.getS3Url());
////                foodItem.setS3Key(uploaded.getS3Key()); // remove the s3Key in response
//            } catch (java.io.IOException e) {
//                throw new RuntimeException("Image upload failed: " + e.getMessage());
//            }
//        }
//
//        foodItem.setFoodItemId(null); // Ensure this is treated as a new record
//        foodItem.setCategory(category);
//        return foodItemRepository.save(foodItem);
//    }
//
//    @Override
//    public List<FoodItem> getAllFoodItems() {
//        return foodItemRepository.findAll();
//    }
//
//    @Override
//    public FoodItem getFoodItemById(Integer id) {
//        return foodItemRepository.findById(id)
//                .orElseThrow(() -> new FoodItemNotFoundException("FoodItem not found with ID: " + id));
//    }
//
//    @Override
//    public FoodItemResponseWithMessDto updateFoodItem(Integer id, FoodItemRequestDto foodItemDto) {
//        FoodItem existingItem = getFoodItemById(id);
//
//        if (foodItemDto.getCategoryId() != null) {
//            Category category = categoryRepository.findById(foodItemDto.getCategoryId())
//                    .orElseThrow(() -> new CategoryNotFoundException("Category not found with ID: " + foodItemDto.getCategoryId()));
//            existingItem.setCategory(category);
//        }
//
//        if (foodItemDto.getName() != null) existingItem.setName(foodItemDto.getName());
//        if (foodItemDto.getDescription() != null) existingItem.setDescription(foodItemDto.getDescription());
//        if (foodItemDto.getSku() != null) existingItem.setSku(foodItemDto.getSku());
//        if (foodItemDto.getMrp() != null) existingItem.setMrp(foodItemDto.getMrp());
//        if (foodItemDto.getPrice() != null) existingItem.setPrice(foodItemDto.getPrice());
//        
//        // Handle direct file upload / update if present
//        if (foodItemDto.getImageFile() != null && !foodItemDto.getImageFile().isEmpty()) {
//            try {
//                // Delete OLD image from S3 if it exists before uploading new one
////                if (existingItem.getS3Key() != null) {
////                    imageUploadService.deleteImage(existingItem.getS3Key());
////                }
//                
//                com.restaurant.pos.entity.ImageFile uploaded = imageUploadService.uploadImage(foodItemDto.getImageFile());
////                existingItem.setImageUrl(uploaded.getS3Url());
////                existingItem.setS3Key(uploaded.getS3Key());
//            } catch (java.io.IOException e) {
//                throw new RuntimeException("Image upload failed: " + e.getMessage());
//            }
//        }
//
//        if (foodItemDto.getType() != null) existingItem.setType(foodItemDto.getType());
//        if (foodItemDto.getAvailableDineIn() != null) existingItem.setAvailableDineIn(foodItemDto.getAvailableDineIn());
//        if (foodItemDto.getAvailableTakeaway() != null) existingItem.setAvailableTakeaway(foodItemDto.getAvailableTakeaway());
//        if (foodItemDto.getAvailableDelivery() != null) existingItem.setAvailableDelivery(foodItemDto.getAvailableDelivery());
//
//        foodItemRepository.save(existingItem);
//        
//        FoodItemResponseWithMessDto response = new FoodItemResponseWithMessDto();
//        response.setMessage("Successfully FoodItem Updated With id : " + id);
//        response.setStatus(200);
//        return response;
//    }
//
//    @Override
//    public FoodItemResponseWithMessDto deleteFoodItem(Integer id) {
//        FoodItem item = getFoodItemById(id);
//        
//        // Delete image from S3 if it exists
////        if (item.getS3Key() != null) {
////            imageUploadService.deleteImage(item.getS3Key());
////        }
//        
//        foodItemRepository.delete(item);
//        
//        FoodItemResponseWithMessDto response = new FoodItemResponseWithMessDto();
//        response.setMessage("Successfully FoodItem Deleted with id : " + id);
//        response.setStatus(200);
//        return response;
//    }
//}
