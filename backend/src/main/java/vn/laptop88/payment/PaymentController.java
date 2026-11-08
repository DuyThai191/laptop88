package vn.laptop88.payment;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.common.ApiResponse;
import vn.laptop88.order.Order;
import vn.laptop88.order.OrderRepository;
import vn.laptop88.security.UserPrincipal;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final VnPayService vnPayService;
    private final OrderRepository orderRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;

    public PaymentController(VnPayService vnPayService,
                             OrderRepository orderRepository,
                             PaymentTransactionRepository paymentTransactionRepository) {
        this.vnPayService = vnPayService;
        this.orderRepository = orderRepository;
        this.paymentTransactionRepository = paymentTransactionRepository;
    }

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

        Order order = orderRepository.findByCode(orderCode)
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

        String paymentUrl = vnPayService.createPaymentUrl(order.getCode(), order.getTotalAmount().longValue(), ipAddress);

        Map<String, String> data = new HashMap<>();
        data.put("paymentUrl", paymentUrl);
        data.put("orderCode", order.getCode());

        return ResponseEntity.ok(ApiResponse.ok(data, "Tạo URL thanh toán VNPay thành công"));
    }

    @GetMapping("/vnpay/return")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> handleVnPayReturn(@RequestParam Map<String, String> allParams) {
        boolean validSignature = vnPayService.verifySignature(allParams);
        String orderCode = allParams.get("vnp_TxnRef");
        String responseCode = allParams.get("vnp_ResponseCode");
        String transactionNo = allParams.get("vnp_TransactionNo");

        Map<String, Object> result = new HashMap<>();
        result.put("orderCode", orderCode);
        result.put("transactionNo", transactionNo);
        result.put("responseCode", responseCode);

        if (!validSignature) {
            return ResponseEntity.badRequest().body(ApiResponse.error("INVALID_SIGNATURE", "Chữ ký số không hợp lệ", java.util.List.of()));
        }

        Optional<Order> orderOpt = orderRepository.findByCode(orderCode);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.status(404).body(ApiResponse.error("NOT_FOUND", "Không tìm thấy đơn hàng", java.util.List.of()));
        }

        Order order = orderOpt.get();
        boolean isSuccess = "00".equals(responseCode);

        // Idempotent: chỉ cập nhật nếu đơn chưa hoàn tất hoặc hủy
        if (isSuccess) {
            if ("PENDING".equals(order.getStatus())) {
                order.setStatus("CONFIRMED");
                orderRepository.save(order);
            }

            for (PaymentTransaction txn : order.getTransactions()) {
                if (!"SUCCESS".equalsIgnoreCase(txn.getStatus())) {
                    txn.setStatus("SUCCESS");
                    txn.setExternalTxnId(transactionNo);
                    txn.setPaidAt(LocalDateTime.now());
                    paymentTransactionRepository.save(txn);
                }
            }
            result.put("status", "SUCCESS");
            return ResponseEntity.ok(ApiResponse.ok(result, "Thanh toán đơn hàng thành công"));
        } else {
            for (PaymentTransaction txn : order.getTransactions()) {
                if ("PENDING".equalsIgnoreCase(txn.getStatus())) {
                    txn.setStatus("FAILED");
                    txn.setExternalTxnId(transactionNo);
                    paymentTransactionRepository.save(txn);
                }
            }
            result.put("status", "FAILED");
            return ResponseEntity.ok(ApiResponse.error("PAYMENT_FAILED", "Thanh toán thất bại hoặc người dùng hủy giao dịch", java.util.List.of()));
        }
    }

    @GetMapping("/vnpay/ipn")
    @Transactional
    public ResponseEntity<Map<String, String>> handleVnPayIpn(@RequestParam Map<String, String> allParams) {
        Map<String, String> response = new HashMap<>();
        boolean validSignature = vnPayService.verifySignature(allParams);
        if (!validSignature) {
            response.put("RspCode", "97");
            response.put("Message", "Invalid Checksum");
            return ResponseEntity.ok(response);
        }

        String orderCode = allParams.get("vnp_TxnRef");
        String responseCode = allParams.get("vnp_ResponseCode");
        String transactionNo = allParams.get("vnp_TransactionNo");

        Optional<Order> orderOpt = orderRepository.findByCode(orderCode);
        if (orderOpt.isEmpty()) {
            response.put("RspCode", "01");
            response.put("Message", "Order not Found");
            return ResponseEntity.ok(response);
        }

        Order order = orderOpt.get();
        if ("00".equals(responseCode)) {
            if ("PENDING".equals(order.getStatus())) {
                order.setStatus("CONFIRMED");
                orderRepository.save(order);
            }
            for (PaymentTransaction txn : order.getTransactions()) {
                if (!"SUCCESS".equalsIgnoreCase(txn.getStatus())) {
                    txn.setStatus("SUCCESS");
                    txn.setExternalTxnId(transactionNo);
                    txn.setPaidAt(LocalDateTime.now());
                    paymentTransactionRepository.save(txn);
                }
            }
        }

        response.put("RspCode", "00");
        response.put("Message", "Confirm Success");
        return ResponseEntity.ok(response);
    }
}
