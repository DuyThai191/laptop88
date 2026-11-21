package vn.laptop88.catalog;

import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.common.ApiResponse;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ProductController {

    private final ProductRepository productRepository;
    private final ParentCategoryRepository parentCategoryRepository;

    public ProductController(ProductRepository productRepository, ParentCategoryRepository parentCategoryRepository) {
        this.productRepository = productRepository;
        this.parentCategoryRepository = parentCategoryRepository;
    }

    @GetMapping("/products")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProducts(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) Long category,
            @RequestParam(required = false) Long parentCategory,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "id,desc") String sort
    ) {
        int boundedSize = Math.min(size, 48);

        Sort sortObj = Sort.by("id").descending();
        if (sort != null && sort.contains(",")) {
            String[] parts = sort.split(",");
            if (parts.length == 2) {
                sortObj = parts[1].equalsIgnoreCase("asc") ? Sort.by(parts[0]).ascending() : Sort.by(parts[0]).descending();
            }
        }

        Pageable pageable = PageRequest.of(page, boundedSize, sortObj);

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("status"), "ACTIVE"));

            if (q != null && !q.trim().isEmpty()) {
                String like = "%" + q.trim().toLowerCase() + "%";
                jakarta.persistence.criteria.Join<Product, ProductSpec> specJoin = root.join("specs", jakarta.persistence.criteria.JoinType.LEFT);
                query.distinct(true);
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(root.get("brand")), like),
                        cb.like(cb.lower(root.get("description")), like),
                        cb.like(cb.lower(specJoin.get("value")), like)
                ));
            }

            if (brand != null && !brand.trim().isEmpty()) {
                List<String> brands = Arrays.stream(brand.split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList();
                if (!brands.isEmpty()) {
                    predicates.add(root.get("brand").in(brands));
                }
            }

            if (category != null) {
                predicates.add(cb.equal(root.get("category").get("id"), category));
            }

            if (parentCategory != null) {
                predicates.add(cb.equal(root.get("category").get("parentCategory").get("id"), parentCategory));
            }

            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }

            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Product> productPage = productRepository.findAll(spec, pageable);
        List<ProductDTO> items = productPage.getContent().stream().map(ProductDTO::fromEntity).toList();

        Map<String, Object> responseData = new HashMap<>();
        responseData.put("items", items);
        responseData.put("page", productPage.getNumber());
        responseData.put("size", productPage.getSize());
        responseData.put("totalItems", productPage.getTotalElements());
        responseData.put("totalPages", productPage.getTotalPages());

        return ResponseEntity.ok(ApiResponse.ok(responseData));
    }

    @GetMapping("/products/{idOrSlug}")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<ProductDTO>> getProductByIdOrSlug(@PathVariable String idOrSlug) {
        Optional<Product> productOpt;
        try {
            Long id = Long.parseLong(idOrSlug);
            productOpt = productRepository.findById(id);
        } catch (NumberFormatException e) {
            productOpt = productRepository.findBySlug(idOrSlug);
        }

        return productOpt
                .map(product -> ResponseEntity.ok(ApiResponse.ok(ProductDTO.fromEntity(product))))
                .orElseGet(() -> ResponseEntity.status(404).body(ApiResponse.error("NOT_FOUND", "Sản phẩm không tồn tại", List.of())));
    }

    @GetMapping("/brands")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<List<String>>> getBrands(
            @RequestParam(required = false) Long category,
            @RequestParam(required = false) Long parentCategory
    ) {
        List<String> brands;
        if (category != null) {
            brands = productRepository.findDistinctBrandsByCategoryId(category);
        } else if (parentCategory != null) {
            brands = productRepository.findDistinctBrandsByParentCategoryId(parentCategory);
        } else {
            brands = productRepository.findDistinctBrands();
        }
        return ResponseEntity.ok(ApiResponse.ok(brands));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<ParentCategory>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.ok(parentCategoryRepository.findAllWithCategories()));
    }
}
