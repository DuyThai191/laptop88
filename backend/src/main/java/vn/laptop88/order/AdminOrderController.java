package vn.laptop88.order;

import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.common.ApiResponse;
import vn.laptop88.order.dto.OrderDTO;
import vn.laptop88.order.dto.StatisticsDTO;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/orders")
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

    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<StatisticsDTO>> getStatistics(
            @RequestParam(defaultValue = "date") String type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }
        StatisticsDTO stats = orderService.getOrderStatistics(type, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.ok(stats));
    }

    @GetMapping("/statistics/export-csv")
    public ResponseEntity<byte[]> exportStatisticsCsv(
            @RequestParam(defaultValue = "date") String type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }
        StatisticsDTO stats = orderService.getOrderStatistics(type, startDate, endDate);

        StringBuilder sb = new StringBuilder();
        sb.append('\ufeff'); // UTF-8 BOM for Excel
        sb.append(type.equalsIgnoreCase("month") ? "Tháng" : "Ngày").append(",Số đơn hàng,Số sản phẩm bán,Doanh thu (VNĐ)\n");
        for (StatisticsDTO.StatisticRowDTO row : stats.getDetails()) {
            sb.append("\"").append(row.getTimeLabel()).append("\",")
                    .append(row.getOrderCount()).append(",")
                    .append(row.getItemsSold()).append(",")
                    .append(row.getRevenue().toPlainString()).append("\n");
        }
        sb.append("\"Tổng cộng\",")
                .append(stats.getTotalOrders()).append(",")
                .append(stats.getTotalItemsSold()).append(",")
                .append(stats.getTotalRevenue().toPlainString()).append("\n");

        byte[] bytes = sb.toString().getBytes(StandardCharsets.UTF_8);
        String filename = "bao_cao_thong_ke_" + startDate.toString().replace("-", "_") + "_" + endDate.toString().replace("-", "_") + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .header(HttpHeaders.CONTENT_TYPE, "text/csv; charset=UTF-8")
                .body(bytes);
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

    @DeleteMapping("/{code}")
    public ResponseEntity<ApiResponse<Void>> deleteOrder(@PathVariable String code) {
        orderService.deleteOrderByCode(code);
        return ResponseEntity.ok(ApiResponse.ok(null, "Xóa đơn hàng thành công"));
    }
}
