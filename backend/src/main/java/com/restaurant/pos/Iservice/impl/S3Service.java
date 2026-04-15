package com.restaurant.pos.Iservice.impl;

import java.io.IOException;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.restaurant.pos.CustomException.ImageDeleteException;
import com.restaurant.pos.CustomException.ImageUploadException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

@Service
public class S3Service {

	private final S3Client s3Client;

	@Value("${aws.s3.bucket.name}")
	private String bucketName;

	@Value("${aws.region}")
	private String region;

	public S3Service(S3Client s3Client) {
		this.s3Client = s3Client;
	}

	// UPLOAD — returns the public URL of uploaded image
	public String uploadFile(MultipartFile file) {
		return uploadFile(file, "food-items");
	}

	// UPLOAD with custom folder prefix — e.g., "staff-avatars"
	public String uploadFile(MultipartFile file, String folder) {
		// Generate unique filename to avoid overwriting
		String fileName = folder + "/" + UUID.randomUUID() + "_" + file.getOriginalFilename();

		try {
			PutObjectRequest putRequest = PutObjectRequest.builder().bucket(bucketName).key(fileName)
					.contentType(file.getContentType()) // e.g., "image/jpeg"
					.build();

			s3Client.putObject(putRequest, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));

			// Return the public URL
			return "https://" + bucketName + ".s3." + region.split("#")[0].trim() + ".amazonaws.com/" + fileName;

		} catch (IOException e) {
			throw new ImageUploadException("Failed to upload image to S3: " + e.getMessage());
		}
	}

	// DELETE — deletes old image using its URL
	public void deleteFile(String imageUrl) {

		// Guard check — if no image URL exists, nothing to delete, just return
		if (imageUrl == null || imageUrl.isEmpty())
			return;

		// Extract the S3 key (file path) from the full URL
		// Full URL looks like:
		// https://my-bucket.s3.ap-south-1.amazonaws.com/food-items/uuid_filename.jpg
		// or https://my-bucket.s3.ap-south-1.amazonaws.com/staff-avatars/uuid_filename.jpg
		// We extract everything after .amazonaws.com/
		String key = imageUrl.substring(imageUrl.indexOf(".amazonaws.com/") + ".amazonaws.com/".length());

		try {
			// Build the delete request with bucket name and file key
			DeleteObjectRequest deleteRequest = DeleteObjectRequest.builder().bucket(bucketName) // which bucket
					.key(key) // which file inside that bucket
					.build();

			// Actually delete the file from S3 bucket
			s3Client.deleteObject(deleteRequest);

		} catch (S3Exception e) {
			// S3 specific error — bucket not found, permission denied etc.
			throw new ImageDeleteException("Failed to delete image from S3: " + e.getMessage());

		} catch (Exception e) {
			// Any other unexpected error
			throw new ImageDeleteException("Unexpected error while deleting image: " + e.getMessage());
		}
	}

}
