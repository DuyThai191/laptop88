package vn.laptop88.payment;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.laptop88.order.Order;
import vn.laptop88.order.OrderRepository;
import vn.laptop88.security.UserPrincipal;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class SepayService {

    private static final Logger log = LoggerFactory.getLogger(SepayService.class);

    private final SepayProperties sepayProperties;
    private final OrderRepository orderRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;
    private final PaymentMethodRepository paymentMethodRepository;
    private final ObjectMapper objectMapper;

    public SepayService(SepayProperties sepayProperties,
                        OrderRepository orderRepository,
                        PaymentTransactionRepository paymentTransactionRepository,
                        PaymentMethodRepository paymentMethodRepository,
                        ObjectMapper objectMapper) {
        this.sepayProperties = sepayProperties;
        this.orderRepository = orderRepository;
        this.paymentTransactionRepository = paymentTransactionRepository;
        this.paymentMethodRepository = paymentMethodRepository;
        this.objectMapper = objectMapper != null ? objectMapper : new ObjectMapper();
    }

    /**
     * Tạo form thanh toán SePay từ mã đơn hàng.
     * Trả về checkoutUrl và bộ trường fields kèm chữ ký HMAC-SHA256 theo chuẩn SePay Payment Gateway.
     *
     * @param orderCode Mã đơn hàng cần thanh toán
     * @param principal Thông tin tài khoản người dùng đăng nhập hiện tại
     * @return Map chứa checkoutUrl và các trường fields kèm chữ ký signature
     */
    @Transactional(noRollbackFor = ResponseStatusException.class)
    public Map<String, Object> createSepayPayment(String orderCode, UserPrincipal principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập để thực hiện thanh toán");
        }

        if (orderCode == null || orderCode.trim().isEmpty()) {
            throw new IllegalArgumentException("Mã đơn hàng không được để trống");
        }

        Order order = orderRepository.findByCode(orderCode.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng với mã: " + orderCode));

        // Xác minh quyền sở hữu: chỉ chủ đơn hoặc tài khoản ADMIN
        boolean isAdmin = principal.getAuthorities() != null && principal.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (!isAdmin && (order.getUser() == null || !order.getUser().getId().equals(principal.getId()))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền thanh toán cho đơn hàng này");
        }

        // Đơn hàng bắt buộc ở trạng thái Chờ thanh toán / Chờ xác nhận
        if (!vn.laptop88.order.OrderStatus.isPending(order.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Đơn hàng không ở trạng thái chờ thanh toán (Trạng thái hiện tại: " + order.getStatus() + ")");
        }

        // Tạo invoice_number duy nhất cho mỗi lần khởi tạo thanh toán (timestamp + 4 ký tự ngẫu nhiên chống trùng cùng mili-giây)
        String randomSuffix = UUID.randomUUID().toString().replace("-", "").substring(0, 4).toUpperCase();
        String invoiceNumber = order.getCode() + "-" + System.currentTimeMillis() + "-" + randomSuffix;

        // Lấy hoặc tạo mới phương thức SEPAY
        PaymentMethod paymentMethod = paymentMethodRepository.findByName("SEPAY")
                .orElseGet(() -> paymentMethodRepository.save(new PaymentMethod("SEPAY", "Thanh toán SePay")));

        // Tạo bản ghi PaymentTransaction với trạng thái Đang xử lý
        PaymentTransaction transaction = new PaymentTransaction(
                order,
                paymentMethod,
                order.getTotalAmount(),
                PaymentTransactionStatus.PENDING.getValue(),
                invoiceNumber
        );
        paymentTransactionRepository.save(transaction);
        order.getTransactions().add(transaction);

        // Nhánh 1: Bọc bước dựng và ký yêu cầu gửi sang cổng SePay; nếu lỗi -> FAILED, giữ đơn PENDING & tồn kho
        try {
            String checkoutUrl = sepayProperties.getCheckoutUrl();
            if (checkoutUrl == null || checkoutUrl.isBlank()) {
                throw new IllegalStateException("Chưa cấu hình URL cổng thanh toán SePay");
            }

            String frontendBase = sepayProperties.getFrontendBaseUrl();
            String returnBase = frontendBase + "/thanh-toan/ket-qua?code=" + order.getCode() + "&status=";

            Long customerId = order.getUser() != null && order.getUser().getId() != null
                    ? order.getUser().getId()
                    : principal.getId();

            Map<String, String> fields = new LinkedHashMap<>();
            fields.put("merchant", sepayProperties.getMerchantId() != null ? sepayProperties.getMerchantId() : "");
            fields.put("operation", "PURCHASE");
            fields.put("payment_method", "BANK_TRANSFER");
            fields.put("order_amount", String.valueOf(order.getTotalAmount().longValue()));
            fields.put("currency", "VND");
            fields.put("order_invoice_number", invoiceNumber);
            fields.put("order_description", "Thanh toan don hang " + order.getCode());
            fields.put("customer_id", String.valueOf(customerId));
            fields.put("success_url", returnBase + "success");
            fields.put("error_url", returnBase + "error");
            fields.put("cancel_url", returnBase + "cancel");

            // Tính chữ ký HMAC-SHA256 theo chuẩn SePay
            String signature = SepaySigner.sign(fields, sepayProperties.getSecretKey());
            fields.put("signature", signature);

            log.info("Khởi tạo thanh toán SePay thành công cho đơn {}: invoice={}, amount={}",
                    order.getCode(), invoiceNumber, order.getTotalAmount());

            Map<String, Object> response = new LinkedHashMap<>();
            response.put("checkoutUrl", checkoutUrl);
            response.put("fields", fields);
            response.put("invoiceNumber", invoiceNumber);
            response.put("amount", order.getTotalAmount());
            response.put("paymentMethod", "SePay");
            response.put("expiresInMinutes", 15);
            return response;
        } catch (Exception ex) {
            transaction.setStatus(PaymentTransactionStatus.FAILED.getValue());
            paymentTransactionRepository.save(transaction);
            log.error("Lỗi khởi tạo phiên thanh toán SePay cho đơn {} (invoice={}): {}",
                    order.getCode(), invoiceNumber, ex.getMessage());
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Hệ thống đang gián đoạn, vui lòng thử lại sau"
            );
        }
    }

    /**
     * Nhánh 2 & 3: Cập nhật trạng thái giao dịch PENDING mới nhất khi khách hủy tại cổng (CANCELLED)
     * hoặc thanh toán thất bại (FAILED). Không bao giờ cho phép client chuyển sang SUCCESS.
     * Đơn hàng vẫn giữ PENDING và tồn kho giữ nguyên.
     */
    @Transactional
    public void updatePendingTransactionStatus(String orderCode, String rawStatus, UserPrincipal principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        }
        if (orderCode == null || orderCode.isBlank()) {
            throw new IllegalArgumentException("Mã đơn hàng không được để trống");
        }

        PaymentTransactionStatus targetStatus = PaymentTransactionStatus.fromValue(rawStatus);
        if (targetStatus != PaymentTransactionStatus.CANCELLED
                && targetStatus != PaymentTransactionStatus.FAILED) {
            throw new IllegalArgumentException("Trạng thái cập nhật không hợp lệ");
        }

        Order order = orderRepository.findByCode(orderCode.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng"));

        boolean isAdmin = principal.getAuthorities() != null && principal.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (!isAdmin && (order.getUser() == null || !order.getUser().getId().equals(principal.getId()))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền thao tác trên đơn hàng này");
        }

        var transactions = paymentTransactionRepository.findByOrderIdOrderByIdDesc(order.getId());
        for (PaymentTransaction tx : transactions) {
            if (PaymentTransactionStatus.SUCCESS.getValue().equalsIgnoreCase(tx.getStatus())) {
                return; // Đã thành công thì tuyệt đối không ghi đè
            }
            if (PaymentTransactionStatus.PENDING.getValue().equalsIgnoreCase(tx.getStatus())) {
                tx.setStatus(targetStatus.getValue());
                paymentTransactionRepository.save(tx);
                log.info("Cập nhật giao dịch {} của đơn {} sang {}", tx.getInvoiceNumber(), order.getCode(), targetStatus.getValue());
                return;
            }
        }
    }

    /**
     * Xử lý webhook IPN gửi từ SePay (nhận HttpServletRequest).
     */
    public void processIpnRequest(HttpServletRequest request, String ipnBody) {
        String authHeader = request != null ? request.getHeader("Authorization") : null;
        String secretKey = "";

        if (authHeader != null && authHeader.toLowerCase().contains("apikey")) {
            // Lấy toàn bộ chuỗi sau chữ apikey và xóa khoảng trắng thừa 2 đầu
            secretKey = authHeader.replaceAll("(?i)^apikey\\s+", "").trim();
        } else if (request != null && request.getHeader("X-Secret-Key") != null) {
            secretKey = request.getHeader("X-Secret-Key").trim();
        }

        processIpn(secretKey, ipnBody);
    }

    /**
     * Xử lý webhook IPN gửi từ SePay (nhận trực tiếp secretKey và body).
     */
    @Transactional
    public void processIpn(String secretKeyHeader, String ipnBody) {
        // 1. Xác thực bảo mật: so sánh thời gian hằng (Constant Time Compare)
        String configuredSecret = sepayProperties.getIpnSecret();
        if (configuredSecret == null || configuredSecret.isBlank()) {
            log.error("Cấu hình SEPAY_IPN_SECRET chưa được thiết lập!");
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Chưa cấu hình SePay IPN secret");
        }

        String actualSecret = "";
        if (secretKeyHeader != null) {
            String trimmedHeader = secretKeyHeader.trim();
            if (trimmedHeader.toLowerCase().contains("apikey")) {
                actualSecret = trimmedHeader.replaceAll("(?i)^apikey\\s+", "").trim();
            } else {
                actualSecret = trimmedHeader;
            }
        }

        if (!constantTimeEquals(actualSecret, configuredSecret)) {
            log.warn("Xác thực SePay IPN thất bại: header Authorization (hoặc X-Secret-Key) không khớp hoặc bị thiếu");
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sai hoặc thiếu Authorization Apikey");
        }

        // 2. Phân tích JSON body
        JsonNode rootNode;
        try {
            rootNode = objectMapper.readTree(ipnBody);
        } catch (Exception e) {
            log.error("Lỗi phân tích cú pháp JSON IPN từ SePay: {}", e.getMessage());
            return;
        }

        String notificationType = rootNode.path("notification_type").asText(null);

        JsonNode orderNode = rootNode.path("order");
        String invoiceNumber = orderNode.path("order_invoice_number").asText(null);
        if (invoiceNumber == null || invoiceNumber.isBlank()) {
            invoiceNumber = rootNode.path("order_invoice_number").asText(null);
        }

        String orderAmountStr = orderNode.path("order_amount").asText(null);
        if (orderAmountStr == null || orderAmountStr.isBlank()) {
            orderAmountStr = rootNode.path("order_amount").asText(null);
        }

        JsonNode transactionNode = rootNode.path("transaction");
        String transactionStatus = transactionNode.path("transaction_status").asText(null);
        if (transactionStatus == null || transactionStatus.isBlank()) {
            transactionStatus = rootNode.path("transaction_status").asText(null);
        }

        String transactionId = transactionNode.path("transaction_id").asText(null);
        if (transactionId == null || transactionId.isBlank()) {
            transactionId = rootNode.path("transaction_id").asText(null);
        }

        log.info("Nhận SePay IPN: notification_type={}, invoice={}, txn_status={}, txn_id={}",
                notificationType, invoiceNumber, transactionStatus, transactionId);

        // 3. Xử lý ORDER_PAID & transaction_status = APPROVED
        if ("ORDER_PAID".equalsIgnoreCase(notificationType) && "APPROVED".equalsIgnoreCase(transactionStatus)) {
            if (invoiceNumber == null || invoiceNumber.isBlank()) {
                log.warn("IPN ORDER_PAID thiếu invoice_number, bỏ qua.");
                return;
            }

            PaymentTransaction transaction = paymentTransactionRepository.findFirstByInvoiceNumberOrderByIdDesc(invoiceNumber)
                    .orElse(null);

            if (transaction == null) {
                log.warn("Không tìm thấy PaymentTransaction cho invoice_number: {}", invoiceNumber);
                return;
            }

            // IDEMPOTENT: Nếu giao dịch đã Thành công, bỏ qua không cập nhật lại
            if (PaymentTransactionStatus.SUCCESS.getValue().equalsIgnoreCase(transaction.getStatus())) {
                log.info("Giao dịch {} đã được xác nhận Thành công trước đó (Idempotent).", invoiceNumber);
                return;
            }

            Order order = transaction.getOrder();
            if (order == null) {
                log.warn("Giao dịch {} không tìm thấy đơn hàng tương ứng.", invoiceNumber);
                return;
            }

            // Đối chiếu số tiền: Nếu lệch số tiền, CHỈ log cảnh báo và không đổi trạng thái đơn
            if (orderAmountStr != null && !orderAmountStr.isBlank()) {
                try {
                    BigDecimal ipnAmount = new BigDecimal(orderAmountStr.trim());
                    if (order.getTotalAmount() == null || ipnAmount.compareTo(order.getTotalAmount()) != 0) {
                        log.warn("CẢNH BÁO LỆCH SỐ TIỀN: IPN amount={} không khớp với order totalAmount={} cho invoice: {}! Giữ nguyên trạng thái đơn.",
                                ipnAmount, order.getTotalAmount(), invoiceNumber);
                        return;
                    }
                } catch (NumberFormatException e) {
                    log.warn("Không thể parse số tiền order_amount '{}' từ IPN cho invoice: {}", orderAmountStr, invoiceNumber);
                    return;
                }
            }

            // Nhánh 6: Bọc try-catch ghi log ERROR đầy đủ để Admin đối soát nếu ghi DB gặp sự cố sau khi cổng báo thành công
            try {
                transaction.setStatus(PaymentTransactionStatus.SUCCESS.getValue());
                if (transactionId != null && !transactionId.isBlank()) {
                    transaction.setExternalTxnId(transactionId);
                }
                transaction.setPaidAt(LocalDateTime.now());
                paymentTransactionRepository.save(transaction);

                order.setStatus(vn.laptop88.order.OrderStatus.DA_THANH_TOAN);
                orderRepository.save(order);

                log.info("Xử lý IPN thành công: Đơn hàng {} đã chuyển sang Đã thanh toán, invoice: {}", order.getCode(), invoiceNumber);
            } catch (Exception dbEx) {
                log.error("LỖI GHI DB SAU KHI SEPAY BÁO THÀNH CÔNG (CẦN ADMIN ĐỐI SOÁT): orderCode={}, invoiceNumber={}, externalTxnId={}, amount={}",
                        order.getCode(), invoiceNumber, transactionId, order.getTotalAmount(), dbEx);
                throw dbEx;
            }

        } else if ("TRANSACTION_VOID".equalsIgnoreCase(notificationType)) {
            // 4. Xử lý TRANSACTION_VOID: Ghi log, đổi giao dịch thành Thất bại (nếu chưa Thành công)
            log.warn("Nhận thông báo TRANSACTION_VOID từ SePay cho invoice: {}", invoiceNumber);
            if (invoiceNumber != null && !invoiceNumber.isBlank()) {
                PaymentTransaction tx = paymentTransactionRepository.findFirstByInvoiceNumberOrderByIdDesc(invoiceNumber).orElse(null);
                if (tx != null && !PaymentTransactionStatus.SUCCESS.getValue().equalsIgnoreCase(tx.getStatus())) {
                    tx.setStatus(PaymentTransactionStatus.FAILED.getValue());
                    paymentTransactionRepository.save(tx);
                    log.info("Đã đánh dấu giao dịch {} thành Thất bại do TRANSACTION_VOID", invoiceNumber);
                }
            }
        } else {
            log.info("IPN bỏ qua do notification_type/transaction_status không xử lý: type={}, status={}",
                    notificationType, transactionStatus);
        }
    }

    /**
     * So sánh thời gian hằng (Constant Time Compare) hai chuỗi để chống tấn công Time-based Side-channel.
     */
    private boolean constantTimeEquals(String a, String b) {
        if (a == null || b == null) {
            return false;
        }
        return MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8),
                b.getBytes(StandardCharsets.UTF_8)
        );
    }
}
