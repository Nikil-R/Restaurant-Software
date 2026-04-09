package com.restaurant.pos.controller;

import com.restaurant.pos.Iservice.IImageUploadService;
import com.restaurant.pos.entity.ImageFile;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/images")
public class ImageUploadController {

    private final IImageUploadService imageUploadService;

    @Autowired
    public ImageUploadController(IImageUploadService imageUploadService) {
        this.imageUploadService = imageUploadService;
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadImage(@RequestParam("file") MultipartFile file) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (file.isEmpty()) {
                response.put("status", HttpStatus.BAD_REQUEST.value());
                response.put("message", "Please select a file to upload.");
                return ResponseEntity.badRequest().body(response);
            }

            ImageFile uploadedFile = imageUploadService.uploadImage(file);
            
            response.put("status", HttpStatus.OK.value());
            response.put("message", "File uploaded successfully to S3 and saved in database.");
            response.put("data", uploadedFile);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
            response.put("message", "Could not upload file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<Map<String, Object>> updateImage(@PathVariable("id") Long id, @RequestParam("file") MultipartFile file) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (file.isEmpty()) {
                response.put("status", HttpStatus.BAD_REQUEST.value());
                response.put("message", "Please select a file to upload.");
                return ResponseEntity.badRequest().body(response);
            }

            ImageFile updatedFile = imageUploadService.updateImage(id, file);

            response.put("status", HttpStatus.OK.value());
            response.put("message", "File updated successfully in S3 and database.");
            response.put("data", updatedFile);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
            response.put("message", "Could not update file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
