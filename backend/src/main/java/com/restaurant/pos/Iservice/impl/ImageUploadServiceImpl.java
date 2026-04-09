package com.restaurant.pos.Iservice.impl;

import com.restaurant.pos.Iservice.IImageUploadService;
import com.restaurant.pos.entity.ImageFile;
import com.restaurant.pos.repository.ImageFileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.util.UUID;

@Service
public class ImageUploadServiceImpl implements IImageUploadService {

    private final S3Client s3Client;
    private final ImageFileRepository imageFileRepository;

    @Value("${aws.s3.bucket.name}")
    private String bucketName;

    @Autowired
    public ImageUploadServiceImpl(S3Client s3Client, ImageFileRepository imageFileRepository) {
        this.s3Client = s3Client;
        this.imageFileRepository = imageFileRepository;
    }

    @Override
    public ImageFile uploadImage(MultipartFile file) throws IOException {
        String originalFileName = file.getOriginalFilename();
        String uniqueFileName = generateUniqueFileName(originalFileName);

        uploadToS3(file, uniqueFileName);

        String s3Url = s3Client.utilities().getUrl(builder -> builder.bucket(bucketName).key(uniqueFileName)).toExternalForm();

        ImageFile imageFile = new ImageFile(originalFileName, s3Url, uniqueFileName);
        return imageFileRepository.save(imageFile);
    }

    @Override
    public ImageFile updateImage(Long imageId, MultipartFile file) throws IOException {
        ImageFile existingImage = imageFileRepository.findById(imageId)
                .orElseThrow(() -> new RuntimeException("Image not found with id: " + imageId));

        // Delete old file from S3 if key exists
        if (existingImage.getS3Key() != null) {
            deleteImage(existingImage.getS3Key());
        }

        String originalFileName = file.getOriginalFilename();
        String uniqueFileName = generateUniqueFileName(originalFileName);

        uploadToS3(file, uniqueFileName);

        String s3Url = s3Client.utilities().getUrl(builder -> builder.bucket(bucketName).key(uniqueFileName)).toExternalForm();

        existingImage.setOriginalFileName(originalFileName);
        existingImage.setS3Url(s3Url);
        existingImage.setS3Key(uniqueFileName);
        
        return imageFileRepository.save(existingImage);
    }

    private void uploadToS3(MultipartFile file, String key) throws IOException {
        String contentType = file.getContentType();
        String fileName = file.getOriginalFilename();
        
        // Good Backend Practice: Validate Content-Type
        boolean isValidType = contentType != null && 
                             (contentType.equals("image/jpeg") || 
                              contentType.equals("image/png") || 
                              contentType.equals("image/jfif") || 
                              contentType.equals("image/webp"));

        // Fallback: If Postman sends octet-stream, check the file extension
        if (!isValidType && contentType != null && contentType.equals("application/octet-stream")) {
            if (fileName != null && (fileName.toLowerCase().endsWith(".jpg") || 
                                     fileName.toLowerCase().endsWith(".jpeg") || 
                                     fileName.toLowerCase().endsWith(".png") ||
                                     fileName.toLowerCase().endsWith(".jfif") ||
                                     fileName.toLowerCase().endsWith(".webp"))) {
                isValidType = true;
                // Override content type based on extension for S3 metadata
                if (fileName.toLowerCase().endsWith(".png")) contentType = "image/png";
                else if (fileName.toLowerCase().endsWith(".webp")) contentType = "image/webp";
                else contentType = "image/jpeg";
            }
        }

        if (!isValidType) {
            System.out.println("REJECTED CONTENT-TYPE: " + contentType + " for file: " + fileName);
            throw new com.restaurant.pos.CustomException.InvalidImageFormatException(
                "Invalid file format [" + contentType + "]. Please upload a valid image (JPG, PNG, WEBP). " +
                "Tip: Check if the file is selected correctly in Postman.");
        }

        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(key)
                .contentType(contentType) // Sets the Content-Type in S3 metadata
                .build();

        s3Client.putObject(putObjectRequest, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));
    }

    @Override
    public void deleteImage(String key) {
        DeleteObjectRequest deleteObjectRequest = DeleteObjectRequest.builder()
                .bucket(bucketName)
                .key(key)
                .build();
        s3Client.deleteObject(deleteObjectRequest);
    }

    private String generateUniqueFileName(String originalFileName) {
        if (originalFileName == null || originalFileName.isEmpty()) {
            originalFileName = "unnamed_file";
        }

        String extension = "";
        int dotIndex = originalFileName.lastIndexOf(".");
        if (dotIndex > 0) {
            extension = originalFileName.substring(dotIndex);
        }

        return UUID.randomUUID().toString() + extension;
    }
}
