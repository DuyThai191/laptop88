package vn.laptop88.catalog;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class ProductDTO {
    private Long id;
    private String name;
    private String slug;
    private BigDecimal originalPrice;
    private BigDecimal price;
    private Integer stock;
    private String description;
    private String brand;
    private Long categoryId;
    private String categoryName;
    private String compareGroup;
    private String compareGroupLabel;
    private String status;
    private List<String> images;
    private List<String> colors;
    private List<ColorVariantDTO> colorVariants;
    private Map<String, String> specs;
    private String promotionName;
    private Integer promotionDiscount;
    private BigDecimal promotionalPrice;

    public static class ColorVariantDTO {
        private Long id;
        private String name;
        private Integer stock;

        public ColorVariantDTO() {}

        public ColorVariantDTO(Long id, String name, Integer stock) {
            this.id = id;
            this.name = name;
            this.stock = stock != null ? stock : 0;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Integer getStock() { return stock; }
        public void setStock(Integer stock) { this.stock = stock; }
    }

    public ProductDTO() {}

    public ProductDTO(Long id, String name, String slug, BigDecimal originalPrice, BigDecimal price, Integer stock,
                      String description, String brand, Long categoryId, String categoryName, String status,
                      List<String> images, List<String> colors, Map<String, String> specs) {
        this.id = id;
        this.name = name;
        this.slug = slug;
        this.originalPrice = originalPrice;
        this.price = price;
        this.stock = stock;
        this.description = description;
        this.brand = brand;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.status = status;
        this.images = images;
        this.colors = colors;
        this.specs = specs;
    }

    public static ProductDTO fromEntity(Product p) {
        ProductDTO dto = new ProductDTO();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setSlug(p.getSlug());
        dto.setOriginalPrice(p.getOriginalPrice());
        dto.setPrice(p.getPrice());
        dto.setStock(p.getStock());
        dto.setDescription(p.getDescription());
        dto.setBrand(p.getBrand());
        dto.setCategoryId(p.getCategory() != null ? p.getCategory().getId() : null);
        dto.setCategoryName(p.getCategory() != null ? p.getCategory().getName() : null);
        CompareGroupResolver.CompareGroup group = CompareGroupResolver.resolve(p.getCategory());
        dto.setCompareGroup(group.key());
        dto.setCompareGroupLabel(group.label());
        dto.setStatus(p.getStatus());
        dto.setImages(p.getImages() != null ? p.getImages().stream().map(ProductImage::getUrl).toList() : List.of());
        dto.setColors(p.getColors() != null ? p.getColors().stream().map(ProductColor::getName).toList() : List.of());
        dto.setColorVariants(p.getColors() != null ? p.getColors().stream()
                .map(c -> new ColorVariantDTO(c.getId(), c.getName(), c.getStock()))
                .toList() : List.of());
        dto.setSpecs(p.getSpecs() != null ? p.getSpecs().stream().collect(
                Collectors.toMap(ProductSpec::getName, ProductSpec::getValue, (v1, v2) -> v1)
        ) : Map.of());

        // Áp dụng công thức tính giá sau khuyến mãi thống nhất (Asia/Ho_Chi_Minh, chọn mức giảm cao nhất)
        vn.laptop88.promotion.PromotionPricing.ResolvedPrice pricing =
                vn.laptop88.promotion.PromotionPricing.resolve(p);
        if (pricing.hasPromotion()) {
            dto.setPromotionName(pricing.promotionName());
            dto.setPromotionDiscount(pricing.discountPercent());
            dto.setPromotionalPrice(pricing.effectivePrice());
        }

        return dto;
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

    public List<ColorVariantDTO> getColorVariants() {
        return colorVariants;
    }

    public void setColorVariants(List<ColorVariantDTO> colorVariants) {
        this.colorVariants = colorVariants;
    }

    public Map<String, String> getSpecs() {
        return specs;
    }

    public void setSpecs(Map<String, String> specs) {
        this.specs = specs;
    }

    public String getPromotionName() {
        return promotionName;
    }

    public void setPromotionName(String promotionName) {
        this.promotionName = promotionName;
    }

    public Integer getPromotionDiscount() {
        return promotionDiscount;
    }

    public void setPromotionDiscount(Integer promotionDiscount) {
        this.promotionDiscount = promotionDiscount;
    }

    public BigDecimal getPromotionalPrice() {
        return promotionalPrice;
    }

    public void setPromotionalPrice(BigDecimal promotionalPrice) {
        this.promotionalPrice = promotionalPrice;
    }
}
