package vn.laptop88.payment;

import jakarta.persistence.*;

@Entity
@Table(name = "PhuongThucTT")
public class PaymentMethod {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "maPTTT")
    private Long id;

    @Column(name = "tenPTTT", nullable = false, unique = true, length = 50)
    private String name; // COD | VNPAY

    @Column(name = "moTa", length = 255)
    private String description;

    @Column(name = "trangThaiPT", nullable = false, length = 20)
    private String status = "ACTIVE";

    public PaymentMethod() {}

    public PaymentMethod(String name, String description) {
        this.name = name;
        this.description = description;
        this.status = "ACTIVE";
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
