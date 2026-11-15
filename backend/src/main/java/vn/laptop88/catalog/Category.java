package vn.laptop88.catalog;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

@Entity
@Table(name = "DanhMucCon")
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "maDMCon")
    private Long id;

    @Column(name = "tenDMCon", nullable = false, length = 100)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "maDMCha", nullable = false)
    @JsonBackReference
    private ParentCategory parentCategory;

    public Category() {}

    public Category(String name, ParentCategory parentCategory) {
        this.name = name;
        this.parentCategory = parentCategory;
    }

    public Category(Long id, String name, ParentCategory parentCategory) {
        this.id = id;
        this.name = name;
        this.parentCategory = parentCategory;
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

    public ParentCategory getParentCategory() {
        return parentCategory;
    }

    public void setParentCategory(ParentCategory parentCategory) {
        this.parentCategory = parentCategory;
    }
}
