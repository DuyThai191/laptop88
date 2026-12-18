package vn.laptop88.cart;

import jakarta.persistence.*;
import vn.laptop88.catalog.Product;
import vn.laptop88.catalog.ProductColor;

import java.math.BigDecimal;

@Entity
@Table(name = "ChiTietGH")
public class CartItem {

    @EmbeddedId
    private CartItemId id = new CartItemId();

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("cartId")
    @JoinColumn(name = "maGH", nullable = false)
    private Cart cart;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("colorId")
    @JoinColumn(name = "maMau", nullable = false)
    private ProductColor color;

    @Column(name = "soLuong", nullable = false)
    private Integer quantity;

    @Column(name = "donGia", precision = 12, scale = 0)
    private BigDecimal unitPrice;

    public CartItem() {
    }

    public CartItem(Cart cart, ProductColor color, Integer quantity, BigDecimal unitPrice) {
        this.cart = cart;
        this.color = color;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.id = new CartItemId(
                cart != null ? cart.getId() : null,
                color != null ? color.getId() : null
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

    public ProductColor getColor() {
        return color;
    }

    public void setColor(ProductColor color) {
        this.color = color;
    }

    @Transient
    public Product getProduct() {
        return color != null ? color.getProduct() : null;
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
}
