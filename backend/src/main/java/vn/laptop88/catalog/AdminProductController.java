package vn.laptop88.catalog;

import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.common.ApiResponse;

import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public AdminProductController(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAllProductsAdmin(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        Page<Product> productPage = productRepository.findAll(pageable);

        Map<String, Object> data = new HashMap<>();
        data.put("items", productPage.getContent().stream().map(ProductDTO::fromEntity).toList());
        data.put("page", productPage.getNumber());
        data.put("size", productPage.getSize());
        data.put("totalItems", productPage.getTotalElements());
        data.put("totalPages", productPage.getTotalPages());

        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<ProductDTO>> createProduct(@Valid @RequestBody ProductRequestDTO req) {
        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục với ID: " + req.getCategoryId()));

        Product product = new Product();
        product.setName(req.getName());
        product.setOriginalPrice(req.getOriginalPrice());
        product.setPrice(req.getPrice());
        product.setStock(req.getStock());
        product.setDescription(req.getDescription());
        product.setBrand(req.getBrand());
        product.setCategory(category);
        product.setStatus(req.getStatus() != null ? req.getStatus() : "ACTIVE");

        String slug = req.getSlug();
        if (slug == null || slug.trim().isEmpty()) {
            slug = toSlug(req.getName()) + "-" + (System.currentTimeMillis() % 100000);
        } else if (productRepository.findBySlug(slug).isPresent()) {
            slug = slug + "-" + (System.currentTimeMillis() % 10000);
        }
        product.setSlug(slug);

        if (req.getImages() != null) {
            for (String imgUrl : req.getImages()) {
                if (imgUrl != null && !imgUrl.trim().isEmpty()) {
                    ProductImage img = new ProductImage(product, imgUrl.trim());
                    product.getImages().add(img);
                }
            }
        }

        if (req.getColors() != null) {
            for (String colorName : req.getColors()) {
                if (colorName != null && !colorName.trim().isEmpty()) {
                    ProductColor color = new ProductColor(product, colorName.trim());
                    product.getColors().add(color);
                }
            }
        }

        if (req.getSpecs() != null) {
            Set<String> seenSpecNames = new HashSet<>();
            for (ProductRequestDTO.SpecItem specItem : req.getSpecs()) {
                if (specItem != null && specItem.getName() != null && specItem.getValue() != null && !specItem.getValue().trim().isEmpty()) {
                    String specKey = specItem.getName().trim().toLowerCase();
                    if (!seenSpecNames.contains(specKey)) {
                        seenSpecNames.add(specKey);
                        ProductSpec spec = new ProductSpec(product, specItem.getName().trim(), specItem.getValue().trim(), specItem.getValueNumber());
                        product.getSpecs().add(spec);
                    }
                }
            }
        }

        Product saved = productRepository.save(product);
        return ResponseEntity.ok(ApiResponse.ok(ProductDTO.fromEntity(saved), "Tạo sản phẩm thành công"));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<ProductDTO>> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductRequestDTO req) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với ID: " + id));

        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục với ID: " + req.getCategoryId()));

        product.setName(req.getName());
        product.setOriginalPrice(req.getOriginalPrice());
        product.setPrice(req.getPrice());
        product.setStock(req.getStock());
        product.setDescription(req.getDescription());
        product.setBrand(req.getBrand());
        product.setCategory(category);
        if (req.getStatus() != null) {
            product.setStatus(req.getStatus());
        }

        if (req.getSlug() != null && !req.getSlug().trim().isEmpty()) {
            product.setSlug(req.getSlug());
        }

        // Update images
        if (req.getImages() != null) {
            List<String> validUrls = req.getImages().stream()
                    .filter(u -> u != null && !u.trim().isEmpty())
                    .map(String::trim)
                    .toList();

            if (!validUrls.isEmpty() && product.getImages().size() == 1 && validUrls.size() == 1) {
                product.getImages().get(0).setUrl(validUrls.get(0));
            } else if (!validUrls.isEmpty()) {
                product.getImages().clear();
                for (String imgUrl : validUrls) {
                    product.getImages().add(new ProductImage(product, imgUrl));
                }
            }
        }

        // Update colors
        if (req.getColors() != null) {
            product.getColors().clear();
            for (String colorName : req.getColors()) {
                if (colorName != null && !colorName.trim().isEmpty()) {
                    product.getColors().add(new ProductColor(product, colorName.trim()));
                }
            }
        }

        // Update specs: in-place update to prevent duplicate key constraint violations in Hibernate
        if (req.getSpecs() != null) {
            Map<String, ProductSpec> existingSpecsMap = new HashMap<>();
            for (ProductSpec s : product.getSpecs()) {
                if (s.getName() != null) {
                    existingSpecsMap.put(s.getName().trim().toLowerCase(), s);
                }
            }

            Set<String> updatedSpecKeys = new HashSet<>();
            for (ProductRequestDTO.SpecItem specItem : req.getSpecs()) {
                if (specItem != null && specItem.getName() != null && specItem.getValue() != null && !specItem.getValue().trim().isEmpty()) {
                    String specKey = specItem.getName().trim().toLowerCase();
                    updatedSpecKeys.add(specKey);
                    ProductSpec existing = existingSpecsMap.get(specKey);
                    if (existing != null) {
                        existing.setName(specItem.getName().trim());
                        existing.setValue(specItem.getValue().trim());
                        existing.setValueNumber(specItem.getValueNumber());
                    } else {
                        product.getSpecs().add(new ProductSpec(product, specItem.getName().trim(), specItem.getValue().trim(), specItem.getValueNumber()));
                    }
                }
            }

            // Remove specs that are no longer in the request
            product.getSpecs().removeIf(s -> s.getName() != null && !updatedSpecKeys.contains(s.getName().trim().toLowerCase()));
        }

        Product saved = productRepository.save(product);
        return ResponseEntity.ok(ApiResponse.ok(ProductDTO.fromEntity(saved), "Cập nhật sản phẩm thành công"));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> deleteProduct(@PathVariable Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với ID: " + id));

        boolean inOrders = productRepository.existsInOrders(id);
        boolean inCarts = productRepository.existsInCarts(id);

        if (inOrders || inCarts) {
            // Không xóa cứng để tránh lỗi khóa ngoại, chuyển sang trạng thái HIDDEN
            product.setStatus("HIDDEN");
            productRepository.save(product);

            String reason = inOrders
                    ? "Sản phẩm đã phát sinh trong đơn hàng nên không thể xóa vĩnh viễn. Đã chuyển sang trạng thái Ẩn (HIDDEN)."
                    : "Sản phẩm đang nằm trong giỏ hàng của khách nên không thể xóa vĩnh viễn. Đã chuyển sang trạng thái Ẩn (HIDDEN).";

            return ResponseEntity.ok(ApiResponse.ok(Map.of("action", "SOFT_DELETED"), reason));
        }

        // Gỡ liên kết khuyến mãi (nếu có) ở owning side trước khi xóa cứng để tránh lỗi FK bảng trung gian
        if (product.getPromotions() != null && !product.getPromotions().isEmpty()) {
            for (vn.laptop88.promotion.Promotion promo : new ArrayList<>(product.getPromotions())) {
                promo.getProducts().remove(product);
            }
            product.getPromotions().clear();
        }

        // Xóa cứng khỏi bảng SanPham (images, colors, specs tự xóa theo CascadeType.ALL)
        productRepository.delete(product);
        productRepository.flush();

        return ResponseEntity.ok(ApiResponse.ok(
                Map.of("action", "HARD_DELETED"),
                "Đã xóa vĩnh viễn sản phẩm khỏi cơ sở dữ liệu"
        ));
    }

    @PatchMapping("/{id}/stock")
    @Transactional
    public ResponseEntity<ApiResponse<ProductDTO>> updateStock(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với ID: " + id));

        Integer stock = body.get("stock");
        if (stock == null || stock < 0) {
            throw new IllegalArgumentException("Số lượng tồn kho không hợp lệ");
        }

        product.setStock(stock);
        Product saved = productRepository.save(product);

        return ResponseEntity.ok(ApiResponse.ok(ProductDTO.fromEntity(saved), "Cập nhật tồn kho thành công"));
    }

    @PatchMapping("/{id}/status")
    @Transactional
    public ResponseEntity<ApiResponse<ProductDTO>> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với ID: " + id));

        String status = body.get("status");
        if (status == null || (!status.equals("ACTIVE") && !status.equals("HIDDEN"))) {
            throw new IllegalArgumentException("Trạng thái không hợp lệ. Chỉ chấp nhận ACTIVE hoặc HIDDEN");
        }

        product.setStatus(status);
        Product saved = productRepository.save(product);

        return ResponseEntity.ok(ApiResponse.ok(ProductDTO.fromEntity(saved), "Cập nhật trạng thái thành công"));
    }

    private String toSlug(String input) {
        String nfdNormalizedString = Normalizer.normalize(input, Normalizer.Form.NFD);
        Pattern pattern = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
        return pattern.matcher(nfdNormalizedString)
                .replaceAll("")
                .toLowerCase()
                .replaceAll("đ", "d")
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-");
    }
}
