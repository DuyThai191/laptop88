package vn.laptop88.cart.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class CartDTO {

    private List<CartItemDTO> items = new ArrayList<>();
    private int totalQuantity = 0;
    private BigDecimal totalAmount = BigDecimal.ZERO;

    public CartDTO() {
    }

    public CartDTO(List<CartItemDTO> items) {
        this.items = items != null ? items : new ArrayList<>();
        this.totalQuantity = this.items.stream()
                .mapToInt(item -> item.getQuantity() != null ? item.getQuantity() : 0)
                .sum();
        this.totalAmount = this.items.stream()
                .map(CartItemDTO::getTotalPrice)
                .filter(java.util.Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public CartDTO(List<CartItemDTO> items, int totalQuantity, BigDecimal totalAmount) {
        this.items = items;
        this.totalQuantity = totalQuantity;
        this.totalAmount = totalAmount;
    }

    public List<CartItemDTO> getItems() {
        return items;
    }

    public void setItems(List<CartItemDTO> items) {
        this.items = items;
    }

    public int getTotalQuantity() {
        return totalQuantity;
    }

    public void setTotalQuantity(int totalQuantity) {
        this.totalQuantity = totalQuantity;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public static class CartItemDTO {
        private Long productId;
        private String productName;
        private String productSlug;
        private String imageUrl;
        private BigDecimal unitPrice;
        private BigDecimal originalPrice;
        private Integer discountPercent;
        private String promotionName;
        private Integer quantity;
        private Integer stock;
        private BigDecimal totalPrice;
        private Long colorId;
        private String colorName;

        public CartItemDTO() {
        }

        public CartItemDTO(Long productId, String productName, String productSlug, String imageUrl,
                           BigDecimal unitPrice, Integer quantity, Integer stock, BigDecimal totalPrice,
                           Long colorId, String colorName) {
            this.productId = productId;
            this.productName = productName;
            this.productSlug = productSlug;
            this.imageUrl = imageUrl;
            this.unitPrice = unitPrice;
            this.quantity = quantity;
            this.stock = stock;
            this.totalPrice = totalPrice;
            this.colorId = colorId;
            this.colorName = colorName;
        }

        public static CartItemDTOBuilder builder() {
            return new CartItemDTOBuilder();
        }

        public static class CartItemDTOBuilder {
            private Long productId;
            private String productName;
            private String productSlug;
            private String imageUrl;
            private BigDecimal unitPrice;
            private BigDecimal originalPrice;
            private Integer discountPercent;
            private String promotionName;
            private Integer quantity;
            private Integer stock;
            private BigDecimal totalPrice;
            private Long colorId;
            private String colorName;

            CartItemDTOBuilder() {
            }

            public CartItemDTOBuilder productId(Long productId) {
                this.productId = productId;
                return this;
            }

            public CartItemDTOBuilder productName(String productName) {
                this.productName = productName;
                return this;
            }

            public CartItemDTOBuilder productSlug(String productSlug) {
                this.productSlug = productSlug;
                return this;
            }

            public CartItemDTOBuilder imageUrl(String imageUrl) {
                this.imageUrl = imageUrl;
                return this;
            }

            public CartItemDTOBuilder unitPrice(BigDecimal unitPrice) {
                this.unitPrice = unitPrice;
                return this;
            }

            public CartItemDTOBuilder originalPrice(BigDecimal originalPrice) {
                this.originalPrice = originalPrice;
                return this;
            }

            public CartItemDTOBuilder discountPercent(Integer discountPercent) {
                this.discountPercent = discountPercent;
                return this;
            }

            public CartItemDTOBuilder promotionName(String promotionName) {
                this.promotionName = promotionName;
                return this;
            }

            public CartItemDTOBuilder quantity(Integer quantity) {
                this.quantity = quantity;
                return this;
            }

            public CartItemDTOBuilder stock(Integer stock) {
                this.stock = stock;
                return this;
            }

            public CartItemDTOBuilder totalPrice(BigDecimal totalPrice) {
                this.totalPrice = totalPrice;
                return this;
            }

            public CartItemDTOBuilder colorId(Long colorId) {
                this.colorId = colorId;
                return this;
            }

            public CartItemDTOBuilder colorName(String colorName) {
                this.colorName = colorName;
                return this;
            }

            public CartItemDTO build() {
                CartItemDTO dto = new CartItemDTO(productId, productName, productSlug, imageUrl, unitPrice, quantity, stock, totalPrice, colorId, colorName);
                dto.setOriginalPrice(originalPrice);
                dto.setDiscountPercent(discountPercent);
                dto.setPromotionName(promotionName);
                return dto;
            }
        }

        public Long getProductId() {
            return productId;
        }

        public void setProductId(Long productId) {
            this.productId = productId;
        }

        public String getProductName() {
            return productName;
        }

        public void setProductName(String productName) {
            this.productName = productName;
        }

        public String getProductSlug() {
            return productSlug;
        }

        public void setProductSlug(String productSlug) {
            this.productSlug = productSlug;
        }

        public String getImageUrl() {
            return imageUrl;
        }

        public void setImageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
        }

        public BigDecimal getUnitPrice() {
            return unitPrice;
        }

        public void setUnitPrice(BigDecimal unitPrice) {
            this.unitPrice = unitPrice;
        }

        public BigDecimal getOriginalPrice() {
            return originalPrice;
        }

        public void setOriginalPrice(BigDecimal originalPrice) {
            this.originalPrice = originalPrice;
        }

        public Integer getDiscountPercent() {
            return discountPercent;
        }

        public void setDiscountPercent(Integer discountPercent) {
            this.discountPercent = discountPercent;
        }

        public String getPromotionName() {
            return promotionName;
        }

        public void setPromotionName(String promotionName) {
            this.promotionName = promotionName;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }

        public Integer getStock() {
            return stock;
        }

        public void setStock(Integer stock) {
            this.stock = stock;
        }

        public BigDecimal getTotalPrice() {
            return totalPrice;
        }

        public void setTotalPrice(BigDecimal totalPrice) {
            this.totalPrice = totalPrice;
        }

        public Long getColorId() {
            return colorId;
        }

        public void setColorId(Long colorId) {
            this.colorId = colorId;
        }

        public String getColorName() {
            return colorName;
        }

        public void setColorName(String colorName) {
            this.colorName = colorName;
        }
    }
}
