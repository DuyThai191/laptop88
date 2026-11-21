package vn.laptop88.payment;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.common.ApiResponse;
import vn.laptop88.order.Order;
import vn.laptop88.order.OrderRepository;
import vn.laptop88.security.UserPrincipal;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final VnPayService vnPayService;
    private final VnPayProperties vnPayProperties;
    private final OrderRepository orderRepository;
    private final SepayService sepayService;

    public PaymentController(VnPayService vnPayService,
                             VnPayProperties vnPayProperties,
                             OrderRepository orderRepository,
                             SepayService sepayService) {
        this.vnPayService = vnPayService;
        this.vnPayProperties = vnPayProperties;
        this.orderRepository = orderRepository;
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

    /**
     * POST /api/payments/vnpay/create
     * Tạo URL thanh toán VNPay Sandbox từ mã đơn hàng
     */
    @PostMapping("/vnpay/create")
    public ResponseEntity<ApiResponse<Map<String, String>>> createVnPayUrl(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody Map<String, String> body,
            HttpServletRequest request
    ) {
        String orderCode = body.get("orderCode");
        if (orderCode == null || orderCode.trim().isEmpty()) {
            throw new IllegalArgumentException("Mã đơn hàng không được để trống");
        }

        Order order = orderRepository.findByCode(orderCode.trim())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng với mã: " + orderCode));

        if (principal != null && !principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            if (!order.getUser().getId().equals(principal.getId())) {
                throw new IllegalStateException("Bạn không có quyền thanh toán cho đơn hàng này");
            }
        }

        String ipAddress = request.getHeader("X-Forwarded-For");
        if (ipAddress == null || ipAddress.isEmpty() || "unknown".equalsIgnoreCase(ipAddress)) {
            ipAddress = request.getRemoteAddr();
        }

        String paymentUrl = vnPayService.createPaymentUrl(order, ipAddress);

        Map<String, String> data = new HashMap<>();
        data.put("paymentUrl", paymentUrl);
        data.put("orderCode", order.getCode());

        return ResponseEntity.ok(ApiResponse.ok(data, "Tạo URL thanh toán VNPay thành công"));
    }

    /**
     * GET /api/payments/vnpay/return
     * Xử lý Return URL khi người dùng hoàn tất thanh toán từ cổng VNPay và redirect 302 về Next.js Frontend
     */
    @GetMapping("/vnpay/return")
    public ResponseEntity<?> handleVnPayReturn(
            @RequestParam Map<String, String> allParams,
            @RequestHeader(value = HttpHeaders.ACCEPT, required = false) String acceptHeader
    ) {
        // Cập nhật CSDL (idempotent)
        boolean isSuccess = vnPayService.processReturn(allParams);

        // Hỗ trợ trường hợp Frontend gọi API qua fetch/XHR nhận JSON
        if (acceptHeader != null && acceptHeader.contains(MediaType.APPLICATION_JSON_VALUE)) {
            Map<String, Object> result = new HashMap<>();
            result.put("orderCode", allParams.get("vnp_TxnRef"));
            result.put("transactionNo", allParams.get("vnp_TransactionNo"));
            result.put("responseCode", allParams.get("vnp_ResponseCode"));
            result.put("status", isSuccess ? "SUCCESS" : "FAILED");
            return ResponseEntity.ok(ApiResponse.ok(result));
        }

        // Chuyển hướng 302 về Next.js Frontend: http://localhost:3000/thanh-toan/ket-qua
        String baseFrontendUrl = vnPayProperties.getReturnUrl();
        StringBuilder redirectUrl = new StringBuilder(baseFrontendUrl);
        char separator = baseFrontendUrl.contains("?") ? '&' : '?';

        for (Map.Entry<String, String> entry : allParams.entrySet()) {
            if (entry.getValue() != null && !entry.getValue().isEmpty()) {
                redirectUrl.append(separator)
                        .append(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8))
                        .append('=')
                        .append(URLEncoder.encode(entry.getValue(), StandardCharsets.UTF_8));
                separator = '&';
            }
        }

        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(redirectUrl.toString()))
                .build();
    }

    /**
     * GET /api/payments/vnpay/ipn
     * Webhook IPN xử lý bất đồng bộ từ hệ thống server-to-server của VNPay
     */
    @GetMapping("/vnpay/ipn")
    public ResponseEntity<Map<String, String>> handleVnPayIpn(@RequestParam Map<String, String> allParams) {
        Map<String, String> result = vnPayService.processIpn(allParams);
        return ResponseEntity.ok(result);
    }
}
