package vn.laptop88.order;

import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.common.ApiResponse;
import vn.laptop88.order.dto.CreateOrderRequest;
import vn.laptop88.order.dto.OrderDTO;
import vn.laptop88.security.UserPrincipal;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<OrderDTO>> createOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateOrderRequest req
    ) {
        if (principal == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập để đặt hàng", List.of()));
        }
        OrderDTO order = orderService.createOrder(principal.getId(), req);
        return ResponseEntity.ok(ApiResponse.ok(order, "Đặt hàng thành công"));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMyOrders(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        if (principal == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập", List.of()));
        }
        Page<OrderDTO> orderPage = orderService.getMyOrders(principal.getId(), status, page, size);

        Map<String, Object> data = new HashMap<>();
        data.put("items", orderPage.getContent());
        data.put("page", orderPage.getNumber());
        data.put("size", orderPage.getSize());
        data.put("totalItems", orderPage.getTotalElements());
        data.put("totalPages", orderPage.getTotalPages());

        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/{code}")
    public ResponseEntity<ApiResponse<OrderDTO>> getOrderDetail(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String code
    ) {
        if (principal == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập", List.of()));
        }
        boolean isAdmin = principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        OrderDTO order = orderService.getOrderByCode(code, principal.getId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.ok(order));
    }

    @PostMapping("/{code}/cancel")
    public ResponseEntity<ApiResponse<OrderDTO>> cancelOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String code
    ) {
        if (principal == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("UNAUTHORIZED", "Vui lòng đăng nhập", List.of()));
        }
        boolean isAdmin = principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        OrderDTO order = orderService.cancelOrder(code, principal.getId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.ok(order, "Đã hủy đơn hàng thành công"));
    }
}
