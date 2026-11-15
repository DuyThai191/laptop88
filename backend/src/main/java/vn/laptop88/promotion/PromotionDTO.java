package vn.laptop88.promotion;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class PromotionDTO {
    private Long id;
    private String name;
    private Integer discountPercent;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private String status; // ACTIVE, UPCOMING, EXPIRED
    private int productsCount;
    private List<Long> productIds = new ArrayList<>();

    public PromotionDTO() {}

    public static PromotionDTO fromEntity(Promotion p) {
        if (p == null) return null;

        PromotionDTO dto = new PromotionDTO();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setDiscountPercent(p.getDiscountPercent());
        dto.setStartDate(p.getStartDate());
        dto.setEndDate(p.getEndDate());

        LocalDateTime now = LocalDateTime.now();
        if (p.getStartDate() != null && now.isBefore(p.getStartDate())) {
            dto.setStatus("UPCOMING");
        } else if (p.getEndDate() != null && now.isAfter(p.getEndDate())) {
            dto.setStatus("EXPIRED");
        } else {
            dto.setStatus("ACTIVE");
        }

        if (p.getProducts() != null) {
            dto.setProductsCount(p.getProducts().size());
            dto.setProductIds(p.getProducts().stream().map(pr -> pr.getId()).toList());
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

    public Integer getDiscountPercent() {
        return discountPercent;
    }

    public void setDiscountPercent(Integer discountPercent) {
        this.discountPercent = discountPercent;
    }

    public LocalDateTime getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDateTime startDate) {
        this.startDate = startDate;
    }

    public LocalDateTime getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDateTime endDate) {
        this.endDate = endDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public int getProductsCount() {
        return productsCount;
    }

    public void setProductsCount(int productsCount) {
        this.productsCount = productsCount;
    }

    public List<Long> getProductIds() {
        return productIds;
    }

    public void setProductIds(List<Long> productIds) {
        this.productIds = productIds;
    }
}
