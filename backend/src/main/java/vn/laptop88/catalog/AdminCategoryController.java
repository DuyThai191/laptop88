package vn.laptop88.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.common.ApiResponse;

import java.util.*;

@RestController
@RequestMapping("/api/admin/categories")
public class AdminCategoryController {

    private final ParentCategoryRepository parentCategoryRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public AdminCategoryController(ParentCategoryRepository parentCategoryRepository,
                                   CategoryRepository categoryRepository,
                                   ProductRepository productRepository) {
        this.parentCategoryRepository = parentCategoryRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    public static class ParentCategoryResponseDTO {
        private Long id;
        private String name;
        private int subcategoryCount;
        private long productCount;
        private List<CategoryResponseDTO> categories = new ArrayList<>();

        public ParentCategoryResponseDTO() {}

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public int getSubcategoryCount() { return subcategoryCount; }
        public void setSubcategoryCount(int subcategoryCount) { this.subcategoryCount = subcategoryCount; }
        public long getProductCount() { return productCount; }
        public void setProductCount(long productCount) { this.productCount = productCount; }
        public List<CategoryResponseDTO> getCategories() { return categories; }
        public void setCategories(List<CategoryResponseDTO> categories) { this.categories = categories; }
    }

    public static class CategoryResponseDTO {
        private Long id;
        private String name;
        private Long parentCategoryId;
        private String parentCategoryName;
        private long productCount;

        public CategoryResponseDTO() {}

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Long getParentCategoryId() { return parentCategoryId; }
        public void setParentCategoryId(Long parentCategoryId) { this.parentCategoryId = parentCategoryId; }
        public String getParentCategoryName() { return parentCategoryName; }
        public void setParentCategoryName(String parentCategoryName) { this.parentCategoryName = parentCategoryName; }
        public long getProductCount() { return productCount; }
        public void setProductCount(long productCount) { this.productCount = productCount; }
    }

    public static class ParentCategoryRequestDTO {
        @NotBlank(message = "Tên danh mục cha không được để trống")
        @Size(max = 100, message = "Tên danh mục cha không được vượt quá 100 ký tự")
        private String name;

        public ParentCategoryRequestDTO() {}

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }

    public static class CategoryRequestDTO {
        @NotBlank(message = "Tên danh mục con không được để trống")
        @Size(max = 100, message = "Tên danh mục con không được vượt quá 100 ký tự")
        private String name;

        @NotNull(message = "Danh mục cha không được để trống")
        private Long parentCategoryId;

        public CategoryRequestDTO() {}

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Long getParentCategoryId() { return parentCategoryId; }
        public void setParentCategoryId(Long parentCategoryId) { this.parentCategoryId = parentCategoryId; }
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<List<ParentCategoryResponseDTO>>> getAllCategories() {
        List<ParentCategory> parents = parentCategoryRepository.findAllWithCategories();
        List<ParentCategoryResponseDTO> dtos = new ArrayList<>();

        for (ParentCategory parent : parents) {
            ParentCategoryResponseDTO parentDTO = new ParentCategoryResponseDTO();
            parentDTO.setId(parent.getId());
            parentDTO.setName(parent.getName());
            parentDTO.setProductCount(productRepository.countByParentCategoryId(parent.getId()));

            List<CategoryResponseDTO> subDTOs = new ArrayList<>();
            if (parent.getCategories() != null) {
                for (Category sub : parent.getCategories()) {
                    CategoryResponseDTO subDTO = new CategoryResponseDTO();
                    subDTO.setId(sub.getId());
                    subDTO.setName(sub.getName());
                    subDTO.setParentCategoryId(parent.getId());
                    subDTO.setParentCategoryName(parent.getName());
                    subDTO.setProductCount(productRepository.countByCategoryId(sub.getId()));
                    subDTOs.add(subDTO);
                }
            }
            parentDTO.setCategories(subDTOs);
            parentDTO.setSubcategoryCount(subDTOs.size());
            dtos.add(parentDTO);
        }

        return ResponseEntity.ok(ApiResponse.ok(dtos));
    }

    @PostMapping("/parent")
    @Transactional
    public ResponseEntity<ApiResponse<ParentCategory>> createParentCategory(@Valid @RequestBody ParentCategoryRequestDTO req) {
        if (req.getName() == null || req.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Tên danh mục cha không được để trống");
        }
        ParentCategory parent = new ParentCategory(req.getName().trim());
        ParentCategory saved = parentCategoryRepository.save(parent);
        return ResponseEntity.ok(ApiResponse.ok(saved, "Thêm danh mục cha thành công"));
    }

    @PutMapping("/parent/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<ParentCategory>> updateParentCategory(@PathVariable Long id, @Valid @RequestBody ParentCategoryRequestDTO req) {
        ParentCategory parent = parentCategoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục cha với ID: " + id));

        if (req.getName() == null || req.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Tên danh mục cha không được để trống");
        }
        parent.setName(req.getName().trim());
        ParentCategory saved = parentCategoryRepository.save(parent);
        return ResponseEntity.ok(ApiResponse.ok(saved, "Cập nhật danh mục cha thành công"));
    }

    @DeleteMapping("/parent/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> deleteParentCategory(@PathVariable Long id) {
        ParentCategory parent = parentCategoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục cha với ID: " + id));

        long productCount = productRepository.countByParentCategoryId(id);
        if (productCount > 0) {
            throw new IllegalArgumentException("Không thể xóa danh mục cha vì đang có " + productCount + " sản phẩm liên kết!");
        }

        parentCategoryRepository.delete(parent);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đã xóa danh mục cha thành công"));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<CategoryResponseDTO>> createCategory(@Valid @RequestBody CategoryRequestDTO req) {
        if (req.getName() == null || req.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Tên danh mục con không được để trống");
        }
        if (req.getParentCategoryId() == null) {
            throw new IllegalArgumentException("Vui lòng chọn danh mục cha");
        }

        ParentCategory parent = parentCategoryRepository.findById(req.getParentCategoryId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục cha với ID: " + req.getParentCategoryId()));

        Category category = new Category(req.getName().trim(), parent);
        Category saved = categoryRepository.save(category);

        CategoryResponseDTO dto = new CategoryResponseDTO();
        dto.setId(saved.getId());
        dto.setName(saved.getName());
        dto.setParentCategoryId(parent.getId());
        dto.setParentCategoryName(parent.getName());
        dto.setProductCount(0);

        return ResponseEntity.ok(ApiResponse.ok(dto, "Thêm danh mục con thành công"));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<CategoryResponseDTO>> updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequestDTO req) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục con với ID: " + id));

        if (req.getName() == null || req.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Tên danh mục con không được để trống");
        }

        if (req.getParentCategoryId() != null && !req.getParentCategoryId().equals(category.getParentCategory().getId())) {
            ParentCategory newParent = parentCategoryRepository.findById(req.getParentCategoryId())
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục cha mới với ID: " + req.getParentCategoryId()));
            category.setParentCategory(newParent);
        }

        category.setName(req.getName().trim());
        Category saved = categoryRepository.save(category);

        CategoryResponseDTO dto = new CategoryResponseDTO();
        dto.setId(saved.getId());
        dto.setName(saved.getName());
        dto.setParentCategoryId(saved.getParentCategory().getId());
        dto.setParentCategoryName(saved.getParentCategory().getName());
        dto.setProductCount(productRepository.countByCategoryId(saved.getId()));

        return ResponseEntity.ok(ApiResponse.ok(dto, "Cập nhật danh mục con thành công"));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục con với ID: " + id));

        long productCount = productRepository.countByCategoryId(id);
        if (productCount > 0) {
            throw new IllegalArgumentException("Không thể xóa danh mục con vì đang có " + productCount + " sản phẩm liên kết!");
        }

        categoryRepository.delete(category);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đã xóa danh mục con thành công"));
    }
}
