package vn.laptop88.catalog;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.catalog.dto.CompareSuggestionDTO;
import vn.laptop88.catalog.dto.ProductCompareResponseDTO;
import vn.laptop88.common.ApiResponse;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/products/compare")
public class ProductCompareController {

    private final ProductCompareService productCompareService;

    public ProductCompareController(ProductCompareService productCompareService) {
        this.productCompareService = productCompareService;
    }

    @GetMapping("/suggestions")
    public ResponseEntity<ApiResponse<List<CompareSuggestionDTO>>> getSuggestions(
            @RequestParam Long baseProductId,
            @RequestParam(required = false, defaultValue = "") String q,
            @RequestParam(required = false, defaultValue = "8") Integer limit
    ) {
        List<CompareSuggestionDTO> suggestions = productCompareService.getSuggestions(baseProductId, q, limit);
        return ResponseEntity.ok(ApiResponse.ok(suggestions));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<ProductCompareResponseDTO>> compareProducts(
            @RequestParam(required = false) String ids
    ) {
        List<Long> parsedIds = parseIds(ids);
        ProductCompareResponseDTO response = productCompareService.compareProducts(parsedIds);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    private List<Long> parseIds(String rawIds) {
        if (rawIds == null || rawIds.isBlank()) {
            return List.of();
        }
        String[] parts = rawIds.split(",");
        List<Long> result = new ArrayList<>();
        for (String part : parts) {
            String trimmed = part.trim();
            if (trimmed.isEmpty()) {
                continue;
            }
            try {
                result.add(Long.parseLong(trimmed));
            } catch (NumberFormatException ex) {
                throw new CompareException(HttpStatus.BAD_REQUEST, "INVALID_PRODUCT_ID", "Mã sản phẩm không hợp lệ");
            }
        }
        return result;
    }

    @ExceptionHandler(CompareException.class)
    public ResponseEntity<ApiResponse<Void>> handleCompareException(CompareException ex) {
        return ResponseEntity.status(ex.getStatus())
                .body(ApiResponse.error(ex.getCode(), ex.getMessage(), List.of(ex.getMessage())));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleUnexpectedException(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error(
                        "INTERNAL_ERROR",
                        "Không thể tải dữ liệu so sánh lúc này. Vui lòng thử lại sau.",
                        List.of()
                ));
    }
}
