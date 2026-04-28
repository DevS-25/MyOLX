package com.bs.marketplace.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.util.List;

@Data
public class ProductRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 120)
    private String title;

    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 2000)
    private String description;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "1.0", message = "Price must be at least ₹1")
    private Double price;

    @NotBlank(message = "Category is required")
    private String category;

    private List<String> images;

    @Size(max = 100)
    private String location;
}
