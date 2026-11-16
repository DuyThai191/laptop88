package vn.laptop88.cart.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartDTO {

    @Builder.Default
    private List<CartItemDTO> items = new ArrayList<>();

    @Builder.Default
    private int totalQuantity = 0;

    @Builder.Default
    private BigDecimal totalAmount = BigDecimal.ZERO;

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

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CartItemDTO {
        private Long productId;
        private String productName;
        private String productSlug;
        private String imageUrl;
        private BigDecimal unitPrice;
        private Integer quantity;
        private BigDecimal totalPrice;
        private Long colorId;
        private String colorName;
    }
}
