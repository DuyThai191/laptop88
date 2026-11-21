package vn.laptop88.catalog.dto;

import java.math.BigDecimal;

public class CompareSuggestionDTO {
    private Long id;
    private String name;
    private String slug;
    private BigDecimal originalPrice;
    private BigDecimal price;
    private String imageUrl;
    private String brand;
    private Long categoryId;
    private String categoryName;
    private String compareGroup;
    private String compareGroupLabel;

    public CompareSuggestionDTO() {
    }

    public CompareSuggestionDTO(Long id, String name, String slug, BigDecimal originalPrice, BigDecimal price,
                                String imageUrl, String brand, Long categoryId, String categoryName,
                                String compareGroup, String compareGroupLabel) {
        this.id = id;
        this.name = name;
        this.slug = slug;
        this.originalPrice = originalPrice;
        this.price = price;
        this.imageUrl = imageUrl;
        this.brand = brand;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.compareGroup = compareGroup;
        this.compareGroupLabel = compareGroupLabel;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public BigDecimal getOriginalPrice() {
        return originalPrice;
    }

    public void setOriginalPrice(BigDecimal originalPrice) {
        this.originalPrice = originalPrice;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public String getCompareGroup() {
        return compareGroup;
    }

    public void setCompareGroup(String compareGroup) {
        this.compareGroup = compareGroup;
    }

    public String getCompareGroupLabel() {
        return compareGroupLabel;
    }

    public void setCompareGroupLabel(String compareGroupLabel) {
        this.compareGroupLabel = compareGroupLabel;
    }
}
