package vn.laptop88.order;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.common.ApiResponse;
import vn.laptop88.order.dto.OrderDTO;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/orders")
@PreAuthorize("hasRole('ADMIN')")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAdminOrders(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size
    ) {
        Page<OrderDTO> orderPage = orderService.getAdminOrders(status, page, size);

        Map<String, Object> data = new HashMap<>();
        data.put("items", orderPage.getContent());
        data.put("page", orderPage.getNumber());
        data.put("size", orderPage.getSize());
        data.put("totalItems", orderPage.getTotalElements());
        data.put("totalPages", orderPage.getTotalPages());

        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/{code}")
    public ResponseEntity<ApiResponse<OrderDTO>> getAdminOrderDetail(@PathVariable String code) {
        OrderDTO order = orderService.getOrderByCode(code, null, true);
        return ResponseEntity.ok(ApiResponse.ok(order));
    }

    @PatchMapping("/{code}/status")
    public ResponseEntity<ApiResponse<OrderDTO>> updateOrderStatus(
            @PathVariable String code,
            @RequestBody Map<String, String> body
    ) {
        String newStatus = body.get("status");
        if (newStatus == null || newStatus.trim().isEmpty()) {
            throw new IllegalArgumentException("Trạng thái mới không được để trống");
        }
        OrderDTO order = orderService.updateOrderStatusAdmin(code, newStatus);
        return ResponseEntity.ok(ApiResponse.ok(order, "Cập nhật trạng thái đơn hàng thành công"));
    }
}
