package com.restaurant.pos.Iservice;

import com.restaurant.pos.entity.ImageFile;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

public interface IImageUploadService {
    ImageFile uploadImage(MultipartFile file) throws IOException;
    ImageFile updateImage(Long imageId, MultipartFile file) throws IOException;
    void deleteImage(String key);
}
