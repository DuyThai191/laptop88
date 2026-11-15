package vn.laptop88.promotion;

import jakarta.persistence.*;
import vn.laptop88.catalog.Product;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "KhuyenMai")
public class Promotion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "maKM")
    private Long id;

    @Column(name = "tenKM", nullable = false, length = 150)
    private String name;

    @Column(name = "discount_percent", nullable = false, columnDefinition = "TINYINT")
    private Integer discountPercent;

    @Column(name = "ngayBD", nullable = false)
    private LocalDateTime startDate;

    @Column(name = "ngayKT", nullable = false)
    private LocalDateTime endDate;

    @ManyToMany
    @JoinTable(
        name = "ChiTietKM",
        joinColumns = @JoinColumn(name = "maKM"),
        inverseJoinColumns = @JoinColumn(name = "maSanPham")
    )
    private List<Product> products = new ArrayList<>();

    public Promotion() {}

    public Promotion(Long id, String name, Integer discountPercent, LocalDateTime startDate, LocalDateTime endDate) {
        this.id = id;
        this.name = name;
        this.discountPercent = discountPercent;
        this.startDate = startDate;
        this.endDate = endDate;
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

    public List<Product> getProducts() {
        return products;
    }

    public void setProducts(List<Product> products) {
        this.products = products;
    }
}
