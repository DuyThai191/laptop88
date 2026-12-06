package vn.laptop88.cart;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.cart.dto.AddToCartRequest;
import vn.laptop88.cart.dto.CartDTO;
import vn.laptop88.cart.dto.StockValidationIssueDTO;
import vn.laptop88.cart.dto.UpdateCartItemRequest;
import vn.laptop88.common.ApiResponse;
import vn.laptop88.security.UserPrincipal;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<CartDTO>> getCart(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập để xem giỏ hàng", List.of()));
        }
        CartDTO cart = cartService.getCart(principal.getId());
        return ResponseEntity.ok(ApiResponse.ok(cart));
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartDTO>> addToCart(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AddToCartRequest req
    ) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập để thêm vào giỏ hàng", List.of()));
        }
        CartDTO cart = cartService.addToCart(principal.getId(), req);
        return ResponseEntity.ok(ApiResponse.ok(cart, "Đã thêm sản phẩm vào giỏ hàng"));
    }

    @PutMapping("/items/{productId}")
    public ResponseEntity<ApiResponse<CartDTO>> updateCartItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long productId,
            @Valid @RequestBody UpdateCartItemRequest req
    ) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập để cập nhật giỏ hàng", List.of()));
        }
        CartDTO cart = cartService.updateCartItem(principal.getId(), productId, req);
        return ResponseEntity.ok(ApiResponse.ok(cart, "Đã cập nhật giỏ hàng"));
    }

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<ApiResponse<CartDTO>> removeCartItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long productId
    ) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập để xóa sản phẩm khỏi giỏ hàng", List.of()));
        }
        CartDTO cart = cartService.removeCartItem(principal.getId(), productId);
        return ResponseEntity.ok(ApiResponse.ok(cart, "Đã xóa sản phẩm khỏi giỏ hàng"));
    }

    @PostMapping("/validate-stock")
    public ResponseEntity<ApiResponse<List<StockValidationIssueDTO>>> validateStock(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập để kiểm tra giỏ hàng", List.of()));
        }
        List<StockValidationIssueDTO> issues = cartService.validateCartStock(principal.getId());
        if (!issues.isEmpty()) {
            List<String> details = issues.stream()
                    .map(StockValidationIssueDTO::getMessage)
                    .toList();
            ApiResponse<List<StockValidationIssueDTO>> response = ApiResponse.error(
                    "INSUFFICIENT_STOCK",
                    "Một số sản phẩm trong giỏ hàng không đủ tồn kho hoặc không còn kinh doanh",
                    details
            );
            response.setData(issues);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
        return ResponseEntity.ok(ApiResponse.ok(List.of(), "Tồn kho hợp lệ"));
    }

    @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidationException(org.springframework.web.bind.MethodArgumentNotValidException ex) {
        List<String> details = ex.getBindingResult().getFieldErrors().stream()
                .map(org.springframework.validation.FieldError::getDefaultMessage)
                .toList();
        String message = details.isEmpty() ? "Dữ liệu không hợp lệ" : details.get(0);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error("VALIDATION_ERROR", message, details));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> handleIllegalArgumentException(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error("BAD_REQUEST", ex.getMessage(), List.of(ex.getMessage())));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGenericException(Exception ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error("BAD_REQUEST", ex.getMessage() != null ? ex.getMessage() : "Yêu cầu không hợp lệ", List.of()));
    }
}
