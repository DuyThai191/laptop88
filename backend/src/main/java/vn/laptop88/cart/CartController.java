package vn.laptop88.cart;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.cart.dto.AddToCartRequest;
import vn.laptop88.cart.dto.CartDTO;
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
            return ResponseEntity.status(401).body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập để xem giỏ hàng", List.of()));
        }
        CartDTO cart = cartService.getCartDTO(principal.getId());
        return ResponseEntity.ok(ApiResponse.ok(cart));
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartDTO>> addToCart(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AddToCartRequest req
    ) {
        if (principal == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập để thêm vào giỏ hàng", List.of()));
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
            return ResponseEntity.status(401).body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập", List.of()));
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
            return ResponseEntity.status(401).body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập", List.of()));
        }
        CartDTO cart = cartService.removeCartItem(principal.getId(), productId);
        return ResponseEntity.ok(ApiResponse.ok(cart, "Đã xóa sản phẩm khỏi giỏ hàng"));
    }
}
