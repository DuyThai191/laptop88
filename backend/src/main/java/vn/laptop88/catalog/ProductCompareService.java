package vn.laptop88.catalog;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.laptop88.catalog.dto.CompareProductDTO;
import vn.laptop88.catalog.dto.CompareSpecRowDTO;
import vn.laptop88.catalog.dto.CompareSuggestionDTO;
import vn.laptop88.catalog.dto.ProductCompareResponseDTO;
import vn.laptop88.promotion.Promotion;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class ProductCompareService {

    public static final int MAX_COMPARE_ITEMS = 2;
    public static final int MAX_SUGGESTIONS = 8;

    private final ProductRepository productRepository;

    public ProductCompareService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<CompareSuggestionDTO> getSuggestions(Long baseProductId, String keyword, Integer limit) {
        if (baseProductId == null) {
            throw new CompareException(HttpStatus.BAD_REQUEST, "INVALID_BASE_PRODUCT", "Thiếu mã sản phẩm gốc để gợi ý so sánh");
        }

        Product baseProduct = productRepository.findById(baseProductId)
                .orElseThrow(() -> new CompareException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Không tìm thấy sản phẩm gốc để so sánh"));

        CompareGroupResolver.CompareGroup baseGroup = CompareGroupResolver.resolve(baseProduct.getCategory());
        String normalizedQuery = CompareGroupResolver.normalizeText(keyword);
        int maxResults = (limit == null || limit <= 0) ? MAX_SUGGESTIONS : Math.min(limit, MAX_SUGGESTIONS);

        List<Product> activeProducts = productRepository.findAllActiveWithCategory();
        List<Product> matched = new ArrayList<>();

        for (Product candidate : activeProducts) {
            if (candidate.getId() == null || candidate.getId().equals(baseProductId)) {
                continue;
            }
            if (!"ACTIVE".equalsIgnoreCase(candidate.getStatus())) {
                continue;
            }
            CompareGroupResolver.CompareGroup candidateGroup = CompareGroupResolver.resolve(candidate.getCategory());
            if (!baseGroup.key().equals(candidateGroup.key())) {
                continue;
            }
            if (!normalizedQuery.isEmpty()) {
                String normalizedName = CompareGroupResolver.normalizeText(candidate.getName());
                if (!normalizedName.contains(normalizedQuery)) {
                    continue;
                }
            }
            matched.add(candidate);
        }

        // Ưu tiên tên bắt đầu bằng từ khóa, sau đó mới nhất (id giảm dần)
        matched.sort((a, b) -> {
            if (!normalizedQuery.isEmpty()) {
                boolean aStarts = CompareGroupResolver.normalizeText(a.getName()).startsWith(normalizedQuery);
                boolean bStarts = CompareGroupResolver.normalizeText(b.getName()).startsWith(normalizedQuery);
                if (aStarts != bStarts) {
                    return aStarts ? -1 : 1;
                }
            }
            return Long.compare(
                    b.getId() != null ? b.getId() : 0L,
                    a.getId() != null ? a.getId() : 0L
            );
        });

        List<CompareSuggestionDTO> results = new ArrayList<>();
        int count = Math.min(matched.size(), maxResults);
        for (int i = 0; i < count; i++) {
            results.add(toSuggestionDTO(matched.get(i), baseGroup));
        }
        return results;
    }

    @Transactional(readOnly = true)
    public ProductCompareResponseDTO compareProducts(List<Long> ids) {
        if (ids == null || ids.size() < MAX_COMPARE_ITEMS) {
            throw new CompareException(HttpStatus.BAD_REQUEST, "INVALID_COMPARE_COUNT", "Cần chọn đúng 2 sản phẩm để so sánh");
        }
        if (ids.size() > MAX_COMPARE_ITEMS) {
            throw new CompareException(
                    HttpStatus.BAD_REQUEST,
                    "COMPARE_LIMIT_EXCEEDED",
                    "Chỉ có thể so sánh tối đa 2 sản phẩm. Hãy xóa một sản phẩm khỏi khung so sánh."
            );
        }

        Long firstId = ids.get(0);
        Long secondId = ids.get(1);
        if (firstId == null || secondId == null) {
            throw new CompareException(HttpStatus.BAD_REQUEST, "INVALID_PRODUCT_ID", "Mã sản phẩm không hợp lệ");
        }
        if (firstId.equals(secondId)) {
            throw new CompareException(HttpStatus.BAD_REQUEST, "DUPLICATE_COMPARE_PRODUCT", "Không thể so sánh cùng một sản phẩm với chính nó");
        }

        List<Product> fetched = productRepository.findAllByIdWithCategory(List.of(firstId, secondId));
        Map<Long, Product> byId = new HashMap<>();
        for (Product p : fetched) {
            byId.put(p.getId(), p);
        }

        Product first = byId.get(firstId);
        Product second = byId.get(secondId);
        if (first == null || second == null) {
            throw new CompareException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Không tìm thấy sản phẩm để so sánh");
        }

        CompareGroupResolver.CompareGroup group1 = CompareGroupResolver.resolve(first.getCategory());
        CompareGroupResolver.CompareGroup group2 = CompareGroupResolver.resolve(second.getCategory());
        if (!group1.key().equals(group2.key())) {
            throw new CompareException(
                    HttpStatus.BAD_REQUEST,
                    "COMPARE_GROUP_MISMATCH",
                    "Chỉ có thể so sánh các sản phẩm cùng loại"
            );
        }

        CompareProductDTO dto1 = toCompareProductDTO(first, group1);
        CompareProductDTO dto2 = toCompareProductDTO(second, group2);
        List<CompareSpecRowDTO> specRows = CompareGroupResolver.buildAlignedSpecRows(group1.key(), first, second);

        return new ProductCompareResponseDTO(
                group1.key(),
                group1.label(),
                List.of(dto1, dto2),
                specRows
        );
    }

    private CompareSuggestionDTO toSuggestionDTO(Product p, CompareGroupResolver.CompareGroup group) {
        Promotion activePromo = findBestActivePromotion(p);
        BigDecimal effectivePrice = resolveEffectivePrice(p.getPrice(), activePromo);
        String imageUrl = (p.getImages() != null && !p.getImages().isEmpty())
                ? p.getImages().get(0).getUrl()
                : null;

        return new CompareSuggestionDTO(
                p.getId(),
                p.getName(),
                p.getSlug(),
                p.getOriginalPrice(),
                effectivePrice,
                imageUrl,
                p.getBrand(),
                p.getCategory() != null ? p.getCategory().getId() : null,
                p.getCategory() != null ? p.getCategory().getName() : null,
                group.key(),
                group.label()
        );
    }

    private CompareProductDTO toCompareProductDTO(Product p, CompareGroupResolver.CompareGroup group) {
        Promotion activePromo = findBestActivePromotion(p);
        BigDecimal effectivePrice = resolveEffectivePrice(p.getPrice(), activePromo);
        List<String> images = p.getImages() != null
                ? p.getImages().stream().map(ProductImage::getUrl).toList()
                : List.of();

        CompareProductDTO dto = new CompareProductDTO();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setSlug(p.getSlug());
        dto.setBrand(p.getBrand());
        dto.setOriginalPrice(p.getOriginalPrice());
        dto.setBasePrice(p.getPrice());
        dto.setPrice(effectivePrice);
        if (activePromo != null) {
            dto.setPromotionName(activePromo.getName());
            dto.setPromotionDiscount(activePromo.getDiscountPercent());
        }
        dto.setStock(p.getStock() != null ? p.getStock() : 0);
        dto.setStatus(p.getStatus() != null ? p.getStatus() : "HIDDEN");
        dto.setDescription(stripHtmlToPlainText(p.getDescription()));
        dto.setImages(images);
        dto.setImageUrl(!images.isEmpty() ? images.get(0) : null);
        dto.setCategoryId(p.getCategory() != null ? p.getCategory().getId() : null);
        dto.setCategoryName(p.getCategory() != null ? p.getCategory().getName() : null);
        dto.setCompareGroup(group.key());
        dto.setCompareGroupLabel(group.label());
        return dto;
    }

    private Promotion findBestActivePromotion(Product p) {
        if (p.getPromotions() == null || p.getPromotions().isEmpty()) {
            return null;
        }
        LocalDateTime now = LocalDateTime.now();
        return p.getPromotions().stream()
                .filter(pr -> pr.getStartDate() != null && pr.getEndDate() != null
                        && !now.isBefore(pr.getStartDate()) && !now.isAfter(pr.getEndDate())
                        && pr.getDiscountPercent() != null && pr.getDiscountPercent() > 0)
                .max(Comparator.comparingInt(Promotion::getDiscountPercent))
                .orElse(null);
    }

    private BigDecimal resolveEffectivePrice(BigDecimal basePrice, Promotion activePromo) {
        if (basePrice == null) {
            return BigDecimal.ZERO;
        }
        if (activePromo == null || activePromo.getDiscountPercent() == null) {
            return basePrice;
        }
        return basePrice
                .multiply(BigDecimal.valueOf(100 - activePromo.getDiscountPercent()))
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.DOWN);
    }

    private String stripHtmlToPlainText(String raw) {
        if (raw == null) {
            return "";
        }
        return raw.replaceAll("<[^>]*>", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }
}
