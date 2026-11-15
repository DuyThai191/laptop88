package vn.laptop88.order;

import jakarta.persistence.*;
import vn.laptop88.catalog.Product;
import vn.laptop88.catalog.ProductColor;

import java.math.BigDecimal;

@Entity
@Table(name = "ChiTietDH")
public class OrderItem {

    @EmbeddedId
    private OrderItemId id = new OrderItemId();

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("orderId")
    @JoinColumn(name = "maDH")
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("productId")
    @JoinColumn(name = "maSanPham")
    private Product product;

    @Column(name = "product_name", nullable = false)
    private String productName;

    @Column(name = "soLuong", nullable = false)
    private Integer quantity;

    @Column(name = "donGia", nullable = false, precision = 12, scale = 0)
    private BigDecimal unitPrice;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "maMau")
    private ProductColor color;

    public OrderItem() {}

    public OrderItem(Order order, Product product, String productName, Integer quantity, BigDecimal unitPrice, ProductColor color) {
        this.order = order;
        this.product = product;
        this.productName = productName;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.color = color;
        this.id = new OrderItemId(order.getId(), product.getId());
    }

    public OrderItemId getId() {
        return id;
    }

    public void setId(OrderItemId id) {
        this.id = id;
    }

    public Order getOrder() {
        return order;
    }

    public void setOrder(Order order) {
        this.order = order;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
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
