package vn.laptop88.catalog;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class ProductRequestDTO {

    @NotBlank(message = "Tên sản phẩm không được để trống")
    @Size(max = 255, message = "Tên sản phẩm không được vượt quá 255 ký tự")
    private String name;

    private String slug;

    @NotNull(message = "Giá gốc không được để trống")
    @DecimalMin(value = "0", message = "Giá gốc không thể âm")
    private BigDecimal originalPrice;

    @NotNull(message = "Giá bán không được để trống")
    @DecimalMin(value = "0", inclusive = false, message = "Giá bán phải lớn hơn 0")
    private BigDecimal price;

    @Min(value = 0, message = "Tồn kho không thể âm")
    private Integer stock;

    private String description;

    @NotBlank(message = "Thương hiệu không được để trống")
    @Size(max = 100, message = "Thương hiệu không được vượt quá 100 ký tự")
    private String brand;

    @NotNull(message = "Danh mục không được để trống")
    private Long categoryId;

    private String status = "ACTIVE";

    private List<String> images = new ArrayList<>();
    private List<String> colors = new ArrayList<>();
    private List<ColorVariantItem> colorVariants = new ArrayList<>();
    private List<SpecItem> specs = new ArrayList<>();

    public static class ColorVariantItem {
        private Long id;
        private String name;
        @Min(value = 0, message = "Tồn kho theo màu không thể âm")
        private Integer stock;

        public ColorVariantItem() {}

        public ColorVariantItem(Long id, String name, Integer stock) {
            this.id = id;
            this.name = name;
            this.stock = stock;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Integer getStock() { return stock; }
        public void setStock(Integer stock) { this.stock = stock; }
    }

    public ProductRequestDTO() {}

    public static class SpecItem {
        private String name;
        private String value;
        private BigDecimal valueNumber;

        public SpecItem() {}

        public SpecItem(String name, String value, BigDecimal valueNumber) {
            this.name = name;
            this.value = value;
            this.valueNumber = valueNumber;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getValue() {
            return value;
        }

        public void setValue(String value) {
            this.value = value;
        }

        public BigDecimal getValueNumber() {
            return valueNumber;
        }

        public void setValueNumber(BigDecimal valueNumber) {
            this.valueNumber = valueNumber;
        }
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

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<String> getImages() {
        return images;
    }

    public void setImages(List<String> images) {
        this.images = images;
    }

    public List<String> getColors() {
        return colors;
    }

    public void setColors(List<String> colors) {
        this.colors = colors;
    }

    public List<ColorVariantItem> getColorVariants() {
        return colorVariants;
    }

    public void setColorVariants(List<ColorVariantItem> colorVariants) {
        this.colorVariants = colorVariants;
    }

    public List<SpecItem> getSpecs() {
        return specs;
    }

    public void setSpecs(List<SpecItem> specs) {
        this.specs = specs;
    }
}
