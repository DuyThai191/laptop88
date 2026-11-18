package vn.laptop88.cart;

import jakarta.persistence.*;
import vn.laptop88.catalog.Product;
import vn.laptop88.catalog.ProductColor;

import java.math.BigDecimal;

@Entity
@Table(name = "ChiTietGH")
<<<<<<< Updated upstream
=======
@Data
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
>>>>>>> Stashed changes
public class CartItem {

    @EmbeddedId
    private CartItemId id = new CartItemId();

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("cartId")
    @JoinColumn(name = "maGH", nullable = false)
    private Cart cart;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("productId")
    @JoinColumn(name = "maSanPham", nullable = false)
    private Product product;

    @Column(name = "soLuong", nullable = false)
    private Integer quantity;

    @Column(name = "donGia", precision = 12, scale = 0)
    private BigDecimal unitPrice;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "maMau")
    private ProductColor color;

    public CartItem() {
    }

    public CartItem(CartItemId id, Cart cart, Product product, Integer quantity, BigDecimal unitPrice, ProductColor color) {
        this.id = id;
        this.cart = cart;
        this.product = product;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.color = color;
    }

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

    public CartItemId getId() {
        return id;
    }

    public void setId(CartItemId id) {
        this.id = id;
    }

    public Cart getCart() {
        return cart;
    }

    public void setCart(Cart cart) {
        this.cart = cart;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }

    public ProductColor getColor() {
        return color;
    }

    public void setColor(ProductColor color) {
        this.color = color;
    }
}
