package vn.laptop88.promotion;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.catalog.Product;
import vn.laptop88.common.ApiResponse;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/promotions")
public class PromotionController {

    private final PromotionRepository promotionRepository;

    public PromotionController(PromotionRepository promotionRepository) {
        this.promotionRepository = promotionRepository;
    }

    @GetMapping("/active")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<List<PromotionDTO>>> getActivePromotions() {
        LocalDateTime now = LocalDateTime.now();
        List<Promotion> promotions = promotionRepository.findAllWithProducts().stream()
                .filter(p -> p.getStartDate() != null && p.getEndDate() != null
                        && !now.isBefore(p.getStartDate()) && !now.isAfter(p.getEndDate()))
                .toList();
        List<PromotionDTO> dtoList = promotions.stream().map(PromotionDTO::fromEntity).toList();
        return ResponseEntity.ok(ApiResponse.ok(dtoList));
    }

    /**
     * POST /api/promotions/validate
     * Kiểm tra mã khuyến mãi từ bảng KhuyenMai (khớp theo tenKM, KM<maKM>, hoặc maKM)
     * và tính số tiền giảm tương ứng cho giỏ hàng.
     */
    @PostMapping("/validate")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<Map<String, Object>>> validatePromotion(
            @RequestBody Map<String, Object> body
    ) {
        String rawCode = body != null && body.get("code") != null
                ? String.valueOf(body.get("code")).trim()
                : "";

        if (rawCode.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng nhập mã khuyến mãi");
        }

        List<Promotion> allPromotions = promotionRepository.findAllWithProducts();
        Promotion matched = allPromotions.stream()
                .filter(p -> {
                    String promoName = p.getName() != null ? p.getName().trim() : "";
                    String kmCode = "KM" + p.getId();
                    String idStr = String.valueOf(p.getId());
                    return promoName.equalsIgnoreCase(rawCode)
                            || kmCode.equalsIgnoreCase(rawCode)
                            || idStr.equalsIgnoreCase(rawCode);
                })
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Mã khuyến mãi không tồn tại hoặc không hợp lệ"));

        LocalDateTime now = LocalDateTime.now();
        if (matched.getStartDate() != null && now.isBefore(matched.getStartDate())) {
            throw new IllegalArgumentException("Mã khuyến mãi chưa đến thời gian áp dụng");
        }
        if (matched.getEndDate() != null && now.isAfter(matched.getEndDate())) {
            throw new IllegalArgumentException("Mã khuyến mãi đã hết hạn sử dụng");
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        if (body.get("subtotal") != null) {
            try {
                subtotal = new BigDecimal(String.valueOf(body.get("subtotal")));
            } catch (NumberFormatException ignored) {
                subtotal = BigDecimal.ZERO;
            }
        }

        Set<Long> eligibleProductIds = matched.getProducts() != null
                ? matched.getProducts().stream().map(Product::getId).collect(Collectors.toSet())
                : Collections.emptySet();

        BigDecimal eligibleSubtotal = BigDecimal.ZERO;
        if (eligibleProductIds.isEmpty()) {
            // Khuyến mãi áp dụng cho toàn bộ đơn hàng
            eligibleSubtotal = subtotal;
        } else {
            // Chỉ tính giảm giá trên các sản phẩm thuộc chương trình khuyến mãi
            Object rawItems = body.get("items");
            if (rawItems instanceof List<?> itemList) {
                for (Object itemObj : itemList) {
                    if (itemObj instanceof Map<?, ?> itemMap) {
                        Long prodId = itemMap.get("productId") != null
                                ? Long.valueOf(String.valueOf(itemMap.get("productId")))
                                : null;
                        if (prodId != null && eligibleProductIds.contains(prodId)) {
                            BigDecimal unitPrice = itemMap.get("unitPrice") != null
                                    ? new BigDecimal(String.valueOf(itemMap.get("unitPrice")))
                                    : BigDecimal.ZERO;
                            int qty = itemMap.get("quantity") != null
                                    ? Integer.parseInt(String.valueOf(itemMap.get("quantity")))
                                    : 1;
                            eligibleSubtotal = eligibleSubtotal.add(unitPrice.multiply(BigDecimal.valueOf(qty)));
                        }
                    }
                }
            }
            if (eligibleSubtotal.compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("Mã khuyến mãi không áp dụng cho các sản phẩm trong giỏ hàng");
            }
        }

        int discountPercent = matched.getDiscountPercent() != null ? matched.getDiscountPercent() : 0;
        BigDecimal discountAmount = eligibleSubtotal
                .multiply(BigDecimal.valueOf(discountPercent))
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);

        BigDecimal finalAmount = subtotal.subtract(discountAmount).max(BigDecimal.ZERO);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("promotionId", matched.getId());
        result.put("code", rawCode);
        result.put("name", matched.getName());
        result.put("discountPercent", discountPercent);
        result.put("discountAmount", discountAmount);
        result.put("finalAmount", finalAmount);

        return ResponseEntity.ok(ApiResponse.ok(result, "Áp dụng mã khuyến mãi thành công"));
    }
}
