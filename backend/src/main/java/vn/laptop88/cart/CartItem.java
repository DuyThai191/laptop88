package vn.laptop88.cart;

import jakarta.persistence.*;
import lombok.*;
import vn.laptop88.catalog.Product;
import vn.laptop88.catalog.ProductColor;

import java.math.BigDecimal;

@Entity
@Table(name = "ChiTietGH")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartItem {

    @EmbeddedId
    @Builder.Default
    private CartItemId id = new CartItemId();

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("cartId")
    @JoinColumn(name = "maGH")
    private Cart cart;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("productId")
    @JoinColumn(name = "maSanPham")
    private Product product;

    @Column(name = "soLuong", nullable = false)
    private Integer quantity;

    @Column(name = "donGia", nullable = false, precision = 12, scale = 0)
    private BigDecimal unitPrice;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "maMau")
    private ProductColor color;

    public CartItem(Cart cart, Product product, Integer quantity, BigDecimal unitPrice, ProductColor color) {
        this.cart = cart;
        this.product = product;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.color = color;
        this.id = new CartItemId(
                cart != null ? cart.getId() : null,
                product != null ? product.getId() : null
        );
    }
}
