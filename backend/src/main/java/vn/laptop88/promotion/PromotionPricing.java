package vn.laptop88.promotion;

import vn.laptop88.catalog.Product;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Comparator;

/**
 * Nguồn duy nhất tính giá bán thực tế sau khuyến mãi cho toàn hệ thống
 * (danh sách/chi tiết/so sánh sản phẩm, giỏ hàng, đơn hàng và thanh toán).
 */
public final class PromotionPricing {

    public static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private PromotionPricing() {}

    public static LocalDateTime nowVn() {
        return LocalDateTime.now(VN_ZONE);
    }

    public static boolean isActive(Promotion promotion, LocalDateTime now) {
        if (promotion == null || now == null) {
            return false;
        }
        if (promotion.getStartDate() == null || promotion.getEndDate() == null) {
            return false;
        }
        if (promotion.getDiscountPercent() == null || promotion.getDiscountPercent() <= 0) {
            return false;
        }
        return !now.isBefore(promotion.getStartDate()) && !now.isAfter(promotion.getEndDate());
    }

    public static Promotion findBestActivePromotion(Product product) {
        return findBestActivePromotion(product, nowVn());
    }

    public static Promotion findBestActivePromotion(Product product, LocalDateTime now) {
        if (product == null || product.getPromotions() == null || product.getPromotions().isEmpty()) {
            return null;
        }
        return product.getPromotions().stream()
                .filter(pr -> isActive(pr, now))
                .max(Comparator
                        .comparingInt(Promotion::getDiscountPercent)
                        .thenComparing(pr -> pr.getId() != null ? pr.getId() : 0L))
                .orElse(null);
    }

    public static BigDecimal calculateDiscountedPrice(BigDecimal basePrice, Integer discountPercent) {
        if (basePrice == null) {
            return BigDecimal.ZERO;
        }
        if (discountPercent == null || discountPercent <= 0) {
            return basePrice.setScale(0, RoundingMode.HALF_UP);
        }
        int clamped = Math.min(discountPercent, 100);
        return basePrice
                .multiply(BigDecimal.valueOf(100 - clamped))
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
    }

    public static ResolvedPrice resolve(Product product) {
        return resolve(product, nowVn());
    }

    public static ResolvedPrice resolve(Product product, LocalDateTime now) {
        BigDecimal basePrice = (product != null && product.getPrice() != null)
                ? product.getPrice()
                : BigDecimal.ZERO;
        Promotion active = findBestActivePromotion(product, now);
        BigDecimal effectivePrice = active != null
                ? calculateDiscountedPrice(basePrice, active.getDiscountPercent())
                : basePrice;
        return new ResolvedPrice(basePrice, effectivePrice, active);
    }

    public record ResolvedPrice(
            BigDecimal basePrice,
            BigDecimal effectivePrice,
            Promotion activePromotion
    ) {
        public boolean hasPromotion() {
            return activePromotion != null
                    && activePromotion.getDiscountPercent() != null
                    && activePromotion.getDiscountPercent() > 0
                    && effectivePrice != null
                    && basePrice != null
                    && effectivePrice.compareTo(basePrice) < 0;
        }

        public Integer discountPercent() {
            return hasPromotion() ? activePromotion.getDiscountPercent() : null;
        }

        public String promotionName() {
            return hasPromotion() ? activePromotion.getName() : null;
        }
    }
}
