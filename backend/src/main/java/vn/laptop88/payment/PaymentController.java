package vn.laptop88.payment;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.common.ApiResponse;
import vn.laptop88.security.UserPrincipal;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final SepayService sepayService;

    public PaymentController(SepayService sepayService) {
        this.sepayService = sepayService;
    }

    /**
     * POST /api/payments/sepay/create
     * Khởi tạo form thanh toán SePay kèm chữ ký số HMAC-SHA256
     */
    @PostMapping("/sepay/create")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createSepayPayment(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody Map<String, String> body
    ) {
        String orderCode = body != null ? body.get("orderCode") : null;
        Map<String, Object> paymentData = sepayService.createSepayPayment(orderCode, principal);
        return ResponseEntity.ok(ApiResponse.ok(paymentData, "Khởi tạo form thanh toán SePay thành công"));
    }

    /**
     * POST /api/payments/sepay/status
     * Cập nhật trạng thái giao dịch PENDING gần nhất sang CANCELLED (hủy tại cổng) hoặc FAILED (lỗi thanh toán).
     */
    @PostMapping("/sepay/status")
    public ResponseEntity<ApiResponse<Void>> updateSepayTransactionStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody Map<String, String> body
    ) {
        String orderCode = body != null ? body.get("orderCode") : null;
        String status = body != null ? body.get("status") : null;
        sepayService.updatePendingTransactionStatus(orderCode, status, principal);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đã cập nhật trạng thái giao dịch"));
    }

    /**
     * POST /api/payments/sepay/ipn
     * Webhook IPN xử lý bất đồng bộ từ SePay (Public endpoint, xác thực qua header Authorization hoặc X-Secret-Key)
     */
    @PostMapping("/sepay/ipn")
    public ResponseEntity<Map<String, Object>> handleSepayIpn(
            @RequestHeader Map<String, String> headers,
            @RequestBody String ipnBody
    ) {
        String authHeader = headers.entrySet().stream()
                .filter(e -> e.getKey().equalsIgnoreCase("Authorization") || e.getKey().equalsIgnoreCase("X-Secret-Key"))
                .map(Map.Entry::getValue)
                .findFirst()
                .orElse(null);

        sepayService.processIpn(authHeader, ipnBody);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "IPN processed successfully");
        return ResponseEntity.ok(response);
    }
}
