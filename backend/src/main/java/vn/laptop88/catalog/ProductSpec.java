package vn.laptop88.catalog;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "ThongSoKyThuat")
public class ProductSpec {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "maThongSo")
    private Long id;

    @Column(name = "tenThongSo", nullable = false, length = 100)
    private String name;

    @Column(name = "giaTri", nullable = false, length = 255)
    private String value;

    @Column(name = "value_number", precision = 10, scale = 2)
    private BigDecimal valueNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "maSanPham", nullable = false)
    @JsonIgnore
    private Product product;

    public ProductSpec() {}

    public ProductSpec(Product product, String name, String value, BigDecimal valueNumber) {
        this.product = product;
        this.name = name;
        this.value = value;
        this.valueNumber = valueNumber;
    }

    public ProductSpec(Long id, String name, String value, BigDecimal valueNumber, Product product) {
        this.id = id;
        this.name = name;
        this.value = value;
        this.valueNumber = valueNumber;
        this.product = product;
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

    public String getValue() {
        return value;
    }

    public void setValue(String value) {
        this.value = value;
    }

    public BigDecimal getValueNumber() {
        return valueNumber;
    }

    public void setValueNumber(BigDecimal valueNumber) {
        this.valueNumber = valueNumber;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }
}
