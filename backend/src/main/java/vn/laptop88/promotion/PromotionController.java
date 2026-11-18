package vn.laptop88.promotion;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.laptop88.common.ApiResponse;

import java.time.LocalDateTime;
import java.util.List;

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
}
