package vn.laptop88.promotion;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.catalog.Product;
import vn.laptop88.catalog.ProductRepository;
import vn.laptop88.common.ApiResponse;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/admin/promotions")
public class AdminPromotionController {

    private final PromotionRepository promotionRepository;
    private final ProductRepository productRepository;

    public AdminPromotionController(PromotionRepository promotionRepository, ProductRepository productRepository) {
        this.promotionRepository = promotionRepository;
        this.productRepository = productRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<List<PromotionDTO>>> getAllPromotions() {
        List<Promotion> promotions = promotionRepository.findAllWithProducts();
        List<PromotionDTO> dtoList = promotions.stream().map(PromotionDTO::fromEntity).toList();
        return ResponseEntity.ok(ApiResponse.ok(dtoList));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<PromotionDTO>> createPromotion(@Valid @RequestBody PromotionRequestDTO req) {
        if (req.getEndDate().isBefore(req.getStartDate())) {
            throw new IllegalArgumentException("Ngày kết thúc phải diễn ra sau ngày bắt đầu");
        }

        Promotion promo = new Promotion();
        promo.setName(req.getName().trim());
        promo.setDiscountPercent(req.getDiscountPercent());
        promo.setStartDate(req.getStartDate());
        promo.setEndDate(req.getEndDate());

        if (req.getProductIds() != null && !req.getProductIds().isEmpty()) {
            List<Product> products = productRepository.findAllById(req.getProductIds());
            promo.setProducts(new ArrayList<>(products));
        }

        Promotion saved = promotionRepository.save(promo);
        return ResponseEntity.ok(ApiResponse.ok(PromotionDTO.fromEntity(saved), "Tạo chiến dịch khuyến mãi thành công"));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<PromotionDTO>> updatePromotion(@PathVariable Long id, @Valid @RequestBody PromotionRequestDTO req) {
        Promotion promo = promotionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy chiến dịch khuyến mãi với ID: " + id));

        if (req.getEndDate().isBefore(req.getStartDate())) {
            throw new IllegalArgumentException("Ngày kết thúc phải diễn ra sau ngày bắt đầu");
        }

        promo.setName(req.getName().trim());
        promo.setDiscountPercent(req.getDiscountPercent());
        promo.setStartDate(req.getStartDate());
        promo.setEndDate(req.getEndDate());

        if (req.getProductIds() != null) {
            List<Product> products = productRepository.findAllById(req.getProductIds());
            promo.setProducts(new ArrayList<>(products));
        }

        Promotion saved = promotionRepository.save(promo);
        return ResponseEntity.ok(ApiResponse.ok(PromotionDTO.fromEntity(saved), "Cập nhật khuyến mãi thành công"));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> deletePromotion(@PathVariable Long id) {
        Promotion promo = promotionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy chiến dịch khuyến mãi với ID: " + id));

        promotionRepository.delete(promo);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xóa chiến dịch khuyến mãi thành công"));
    }
}
