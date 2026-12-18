package vn.laptop88.catalog;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "MauSac")
public class ProductColor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "maMau")
    private Long id;

    @Column(name = "tenMau", nullable = false, length = 50)
    private String name;

    @Column(name = "soLuongTon", nullable = false)
    private Integer stock = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "maSanPham", nullable = false)
    @JsonIgnore
    private Product product;

    public ProductColor() {}

    public ProductColor(Product product, String name) {
        this.product = product;
        this.name = name;
        this.stock = 0;
    }

    public ProductColor(Product product, String name, Integer stock) {
        this.product = product;
        this.name = name;
        this.stock = stock != null ? stock : 0;
    }

    public ProductColor(Long id, String name, Product product) {
        this.id = id;
        this.name = name;
        this.product = product;
        this.stock = 0;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock != null ? stock : 0;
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

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }
}
