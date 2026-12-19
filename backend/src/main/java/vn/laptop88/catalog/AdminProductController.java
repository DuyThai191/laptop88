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
    private final ProductColorRepository productColorRepository;

    public AdminProductController(ProductRepository productRepository,
                                  CategoryRepository categoryRepository,
                                  ProductColorRepository productColorRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.productColorRepository = productColorRepository;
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

        // Khởi tạo danh sách màu sắc kèm tồn kho riêng (bắt buộc tối thiểu 1 màu)
        Set<String> seenColorNames = new HashSet<>();
        if (req.getColorVariants() != null && !req.getColorVariants().isEmpty()) {
            for (ProductRequestDTO.ColorVariantItem cv : req.getColorVariants()) {
                if (cv == null || cv.getName() == null || cv.getName().trim().isEmpty()) {
                    continue;
                }
                String trimmedName = cv.getName().trim();
                String key = trimmedName.toLowerCase();
                if (!seenColorNames.add(key)) {
                    throw new IllegalArgumentException("Tên màu '" + trimmedName + "' bị trùng lặp trong cùng sản phẩm");
                }
                int qty = cv.getStock() != null ? cv.getStock() : 0;
                if (qty < 0) {
                    throw new IllegalArgumentException("Tồn kho màu '" + trimmedName + "' không thể âm");
                }
                product.getColors().add(new ProductColor(product, trimmedName, qty));
            }
        } else if (req.getColors() != null && !req.getColors().isEmpty()) {
            int fallbackStock = req.getStock() != null ? req.getStock() : 0;
            boolean assignedStock = false;
            for (String colorName : req.getColors()) {
                if (colorName != null && !colorName.trim().isEmpty()) {
                    String trimmedName = colorName.trim();
                    if (seenColorNames.add(trimmedName.toLowerCase())) {
                        int qty = !assignedStock ? fallbackStock : 0;
                        assignedStock = true;
                        product.getColors().add(new ProductColor(product, trimmedName, qty));
                    }
                }
            }
        }
        if (product.getColors().isEmpty()) {
            int fallbackStock = req.getStock() != null ? req.getStock() : 0;
            product.getColors().add(new ProductColor(product, "Mặc định", fallbackStock));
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

        // Update colors in-place để bảo toàn maMau đang được ChiTietDH / ChiTietGH tham chiếu
        if (req.getColorVariants() != null && !req.getColorVariants().isEmpty()) {
            List<ProductRequestDTO.ColorVariantItem> validVariants = req.getColorVariants().stream()
                    .filter(cv -> cv != null && cv.getName() != null && !cv.getName().trim().isEmpty())
                    .toList();
            if (validVariants.isEmpty()) {
                throw new IllegalArgumentException("Sản phẩm phải có ít nhất một màu sắc");
            }

            Set<String> seenNames = new HashSet<>();
            for (ProductRequestDTO.ColorVariantItem cv : validVariants) {
                String trimmedName = cv.getName().trim();
                if (!seenNames.add(trimmedName.toLowerCase())) {
                    throw new IllegalArgumentException("Tên màu '" + trimmedName + "' bị trùng lặp trong cùng sản phẩm");
                }
                if (cv.getStock() != null && cv.getStock() < 0) {
                    throw new IllegalArgumentException("Tồn kho màu '" + trimmedName + "' không thể âm");
                }
            }

            Map<Long, ProductColor> existingById = new HashMap<>();
            Map<String, ProductColor> existingByName = new HashMap<>();
            for (ProductColor existing : product.getColors()) {
                if (existing.getId() != null) {
                    existingById.put(existing.getId(), existing);
                }
                if (existing.getName() != null) {
                    existingByName.put(existing.getName().trim().toLowerCase(), existing);
                }
            }

            // Bước 1: Ghép danh sách màu cần giữ lại vs màu cần thêm mới (chưa mutate tên ngay để tránh đụng UNIQUE)
            Map<ProductColor, ProductRequestDTO.ColorVariantItem> matchedUpdates = new LinkedHashMap<>();
            List<ProductRequestDTO.ColorVariantItem> toCreate = new ArrayList<>();
            for (ProductRequestDTO.ColorVariantItem cv : validVariants) {
                String trimmedName = cv.getName().trim();
                ProductColor matched = (cv.getId() != null) ? existingById.get(cv.getId()) : null;
                if (matched == null) {
                    matched = existingByName.get(trimmedName.toLowerCase());
                }
                if (matched != null && !matchedUpdates.containsKey(matched)) {
                    matchedUpdates.put(matched, cv);
                } else {
                    toCreate.add(cv);
                }
            }

            // Bước 2: Kiểm tra & xóa màu cũ trước, sau đó flush() để tránh đụng UNIQUE(maSanPham, tenMau)
            List<ProductColor> toRemove = new ArrayList<>();
            for (ProductColor existing : product.getColors()) {
                if (!matchedUpdates.containsKey(existing)) {
                    if (existing.getId() != null &&
                            (productColorRepository.existsInOrders(existing.getId())
                                    || productColorRepository.existsInCarts(existing.getId()))) {
                        throw new IllegalArgumentException(
                                "Không thể xóa màu '" + existing.getName()
                                        + "' vì đã phát sinh trong đơn hàng hoặc giỏ hàng. Hãy đặt tồn kho màu này về 0.");
                    }
                    toRemove.add(existing);
                }
            }
            if (!toRemove.isEmpty()) {
                product.getColors().removeAll(toRemove);
                productRepository.flush();
            }

            // Bước 3: Nếu có đổi tên trùng chéo với tên cũ của màu khác đang giữ lại, đổi tạm trước rồi flush()
            Set<String> remainingOldNames = new HashSet<>();
            for (ProductColor existing : matchedUpdates.keySet()) {
                if (existing.getName() != null) {
                    remainingOldNames.add(existing.getName().trim().toLowerCase());
                }
            }
            boolean needsTempRename = false;
            for (Map.Entry<ProductColor, ProductRequestDTO.ColorVariantItem> entry : matchedUpdates.entrySet()) {
                ProductColor existing = entry.getKey();
                String oldKey = existing.getName() != null ? existing.getName().trim().toLowerCase() : "";
                String newKey = entry.getValue().getName().trim().toLowerCase();
                if (!oldKey.equals(newKey) && remainingOldNames.contains(newKey)) {
                    existing.setName("__tmp_" + existing.getId());
                    needsTempRename = true;
                }
            }
            if (needsTempRename) {
                productRepository.flush();
            }

            // Bước 4: Áp dụng tên & tồn kho cuối cùng cho các màu giữ lại và thêm màu mới
            for (Map.Entry<ProductColor, ProductRequestDTO.ColorVariantItem> entry : matchedUpdates.entrySet()) {
                ProductColor existing = entry.getKey();
                ProductRequestDTO.ColorVariantItem cv = entry.getValue();
                existing.setName(cv.getName().trim());
                existing.setStock(cv.getStock() != null ? cv.getStock() : 0);
            }
            for (ProductRequestDTO.ColorVariantItem cv : toCreate) {
                int qty = cv.getStock() != null ? cv.getStock() : 0;
                product.getColors().add(new ProductColor(product, cv.getName().trim(), qty));
            }
        } else if (req.getStock() != null && !product.getColors().isEmpty()) {
            product.getColors().get(0).setStock(req.getStock());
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
    public ResponseEntity<ApiResponse<ProductDTO>> updateStock(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với ID: " + id));

        Object stockObj = body.get("stock");
        Integer stock = stockObj instanceof Number ? ((Number) stockObj).intValue() : null;
        if (stock == null || stock < 0) {
            throw new IllegalArgumentException("Số lượng tồn kho không hợp lệ");
        }

        Object colorIdObj = body.get("colorId");
        Long colorId = colorIdObj instanceof Number ? ((Number) colorIdObj).longValue() : null;

        if (colorId != null) {
            ProductColor target = product.getColors().stream()
                    .filter(c -> colorId.equals(c.getId()))
                    .findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy màu sắc với ID: " + colorId));
            target.setStock(stock);
        } else if (!product.getColors().isEmpty()) {
            product.getColors().get(0).setStock(stock);
        } else {
            product.getColors().add(new ProductColor(product, "Mặc định", stock));
        }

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
