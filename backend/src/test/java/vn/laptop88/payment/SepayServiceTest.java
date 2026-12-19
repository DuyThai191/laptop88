package vn.laptop88.payment;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.server.ResponseStatusException;
import vn.laptop88.order.Order;
import vn.laptop88.order.OrderRepository;
import vn.laptop88.security.UserPrincipal;
import vn.laptop88.user.User;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

public class SepayServiceTest {

    private static final String VALID_IPN_SECRET = "ipn_test_secret_987654321";
    private static final String TEST_INVOICE_NUMBER = "INV-20261117-001";

    private SepayProperties sepayProperties;
    private OrderRepository orderRepository;
    private PaymentTransactionRepository paymentTransactionRepository;
    private PaymentMethodRepository paymentMethodRepository;
    private SepayService sepayService;

    private User user;
    private UserPrincipal userPrincipal;
    private Order order;
    private PaymentTransaction transaction;

    @BeforeEach
    void setUp() {
        sepayProperties = new SepayProperties();
        sepayProperties.setMerchantId("MERCHANT_TEST_01");
        sepayProperties.setSecretKey("spsk_test_secret_key_123456789");
        sepayProperties.setIpnSecret(VALID_IPN_SECRET);
        sepayProperties.setCheckoutUrl("https://pay-sandbox.sepay.vn/v1/checkout/init");
        sepayProperties.setFrontendBaseUrl("http://localhost:3000");

        orderRepository = mock(OrderRepository.class);
        paymentTransactionRepository = mock(PaymentTransactionRepository.class);
        paymentMethodRepository = mock(PaymentMethodRepository.class);

        sepayService = new SepayService(
                sepayProperties,
                orderRepository,
                paymentTransactionRepository,
                paymentMethodRepository,
                new ObjectMapper()
        );

        user = new User();
        user.setId(10L);
        user.setEmail("customer@laptop88.vn");
        user.setFullName("Nguyen Van A");
        user.setRole("CUSTOMER");

        userPrincipal = new UserPrincipal(
                10L,
                "customer@laptop88.vn",
                "Nguyen Van A",
                "CUSTOMER",
                "pass",
                true,
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_CUSTOMER"))
        );

        order = new Order();
        order.setId(100L);
        order.setCode("L88-20261117-0001");
        order.setUser(user);
        order.setStatus("Chờ thanh toán");
        order.setTotalAmount(new BigDecimal("15990000"));

        PaymentMethod sepayMethod = new PaymentMethod("SEPAY", "Thanh toán SePay");
        transaction = new PaymentTransaction(order, sepayMethod, new BigDecimal("15990000"), "Đang xử lý", TEST_INVOICE_NUMBER);
    }

    // ================== Task 3: Create Payment Tests ==================

    @Test
    @DisplayName("Tạo link thanh toán SePay thành công khi đơn hợp lệ và thuộc sở hữu")
    void testCreateSepayPayment_Success() {
        when(orderRepository.findByCode("L88-20261117-0001")).thenReturn(Optional.of(order));

        PaymentMethod sepayMethod = new PaymentMethod("SEPAY", "Thanh toán SePay");
        when(paymentMethodRepository.findByName("SEPAY")).thenReturn(Optional.of(sepayMethod));
        when(paymentTransactionRepository.save(any(PaymentTransaction.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Map<String, Object> result = sepayService.createSepayPayment("L88-20261117-0001", userPrincipal);

        assertNotNull(result);
        assertEquals("https://pay-sandbox.sepay.vn/v1/checkout/init", result.get("checkoutUrl"));
        assertNotNull(result.get("fields"));
        @SuppressWarnings("unchecked")
        Map<String, String> fields = (Map<String, String>) result.get("fields");
        assertEquals("MERCHANT_TEST_01", fields.get("merchant"));
        assertEquals("PURCHASE", fields.get("operation"));
        assertEquals("BANK_TRANSFER", fields.get("payment_method"));
        assertEquals("15990000", fields.get("order_amount"));
        assertEquals("VND", fields.get("currency"));
        assertNotNull(fields.get("signature"));
        assertNotNull(fields.get("order_invoice_number"));

        verify(paymentTransactionRepository, times(1)).save(any(PaymentTransaction.class));
    }

    @Test
    @DisplayName("Ném lỗi 401 khi chưa đăng nhập")
    void testCreateSepayPayment_Unauthorized() {
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> {
            sepayService.createSepayPayment("L88-20261117-0001", null);
        });
        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatusCode());
    }

    @Test
    @DisplayName("Ném lỗi 403 khi thanh toán đơn của người khác")
    void testCreateSepayPayment_Forbidden() {
        when(orderRepository.findByCode("L88-20261117-0001")).thenReturn(Optional.of(order));

        UserPrincipal otherUser = new UserPrincipal(
                999L,
                "other@laptop88.vn",
                "Other User",
                "CUSTOMER",
                "pass",
                true,
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_CUSTOMER"))
        );

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> {
            sepayService.createSepayPayment("L88-20261117-0001", otherUser);
        });
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
    }

    @Test
    @DisplayName("Ném lỗi 409 Conflict khi đơn đã Đã thanh toán")
    void testCreateSepayPayment_Conflict_AlreadyConfirmed() {
        order.setStatus("Đã thanh toán");
        when(orderRepository.findByCode("L88-20261117-0001")).thenReturn(Optional.of(order));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> {
            sepayService.createSepayPayment("L88-20261117-0001", userPrincipal);
        });
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    @DisplayName("Ném lỗi 404 khi không tìm thấy đơn hàng")
    void testCreateSepayPayment_NotFound() {
        when(orderRepository.findByCode("NOT_EXIST")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> {
            sepayService.createSepayPayment("NOT_EXIST", userPrincipal);
        });
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    // ================== Task 4: Receive IPN Webhook Tests ==================

    private String createValidIpnBody(String invoiceNumber, String amount, String txnId) {
        return "{\n" +
                "  \"timestamp\": 1759134682,\n" +
                "  \"notification_type\": \"ORDER_PAID\",\n" +
                "  \"order\": {\n" +
                "    \"order_id\": \"NQD-68DA43D73C1A5\",\n" +
                "    \"order_status\": \"CAPTURED\",\n" +
                "    \"order_currency\": \"VND\",\n" +
                "    \"order_amount\": \"" + amount + "\",\n" +
                "    \"order_invoice_number\": \"" + invoiceNumber + "\"\n" +
                "  },\n" +
                "  \"transaction\": {\n" +
                "    \"payment_method\": \"BANK_TRANSFER\",\n" +
                "    \"transaction_id\": \"" + txnId + "\",\n" +
                "    \"transaction_status\": \"APPROVED\",\n" +
                "    \"transaction_amount\": \"" + amount + "\",\n" +
                "    \"transaction_date\": \"2025-09-29 15:31:22\"\n" +
                "  }\n" +
                "}";
    }

    @Test
    @DisplayName("Nhận IPN thành công: xác nhận thanh toán, giao dịch Thành công, đơn Đã thanh toán")
    void testProcessIpn_Success() {
        when(paymentTransactionRepository.findFirstByInvoiceNumberOrderByIdDesc(TEST_INVOICE_NUMBER)).thenReturn(Optional.of(transaction));

        String ipnBody = createValidIpnBody(TEST_INVOICE_NUMBER, "15990000.00", "TXN_SEPAY_9999");
        sepayService.processIpn(VALID_IPN_SECRET, ipnBody);

        assertEquals("Thành công", transaction.getStatus());
        assertEquals("TXN_SEPAY_9999", transaction.getExternalTxnId());
        assertNotNull(transaction.getPaidAt());
        assertEquals("Đã thanh toán", order.getStatus());

        verify(paymentTransactionRepository, times(1)).save(transaction);
        verify(orderRepository, times(1)).save(order);
    }

    @Test
    @DisplayName("IPN ném lỗi 401 khi X-Secret-Key sai hoặc thiếu")
    void testProcessIpn_Unauthorized_InvalidSecretKey() {
        String ipnBody = createValidIpnBody(TEST_INVOICE_NUMBER, "15990000.00", "TXN_SEPAY_9999");

        // Sai secret key
        ResponseStatusException ex1 = assertThrows(ResponseStatusException.class, () -> {
            sepayService.processIpn("wrong_secret_key", ipnBody);
        });
        assertEquals(HttpStatus.UNAUTHORIZED, ex1.getStatusCode());

        // Thiếu secret key
        ResponseStatusException ex2 = assertThrows(ResponseStatusException.class, () -> {
            sepayService.processIpn((String) null, ipnBody);
        });
        assertEquals(HttpStatus.UNAUTHORIZED, ex2.getStatusCode());
    }

    @Test
    @DisplayName("IPN Idempotent: giao dịch đã Thành công thì chỉ ghi log và bỏ qua không xử lý lại")
    void testProcessIpn_Idempotent() {
        transaction.setStatus("Thành công");
        transaction.setExternalTxnId("TXN_SEPAY_9999");
        order.setStatus("Đã thanh toán");

        when(paymentTransactionRepository.findFirstByInvoiceNumberOrderByIdDesc(TEST_INVOICE_NUMBER)).thenReturn(Optional.of(transaction));

        String ipnBody = createValidIpnBody(TEST_INVOICE_NUMBER, "15990000.00", "TXN_SEPAY_9999");
        sepayService.processIpn(VALID_IPN_SECRET, ipnBody);

        // verify orderRepository.save KHÔNG được gọi thêm lần nào nữa
        verify(orderRepository, never()).save(any(Order.class));
        verify(paymentTransactionRepository, never()).save(any(PaymentTransaction.class));
    }

    @Test
    @DisplayName("IPN cảnh báo lệch số tiền: KHÔNG đổi trạng thái đơn và giao dịch")
    void testProcessIpn_AmountMismatch() {
        when(paymentTransactionRepository.findFirstByInvoiceNumberOrderByIdDesc(TEST_INVOICE_NUMBER)).thenReturn(Optional.of(transaction));

        // Số tiền giả mạo 500000 thay vì 15990000
        String ipnBody = createValidIpnBody(TEST_INVOICE_NUMBER, "500000.00", "TXN_SEPAY_FAKE");
        sepayService.processIpn(VALID_IPN_SECRET, ipnBody);

        assertEquals("Đang xử lý", transaction.getStatus());
        assertEquals("Chờ thanh toán", order.getStatus());

        verify(paymentTransactionRepository, never()).save(any(PaymentTransaction.class));
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    @DisplayName("IPN TRANSACTION_VOID: chuyển giao dịch thành FAILED nếu chưa SUCCESS")
    void testProcessIpn_TransactionVoid() {
        when(paymentTransactionRepository.findFirstByInvoiceNumberOrderByIdDesc(TEST_INVOICE_NUMBER)).thenReturn(Optional.of(transaction));

        String voidBody = "{\n" +
                "  \"timestamp\": 1759134682,\n" +
                "  \"notification_type\": \"TRANSACTION_VOID\",\n" +
                "  \"order\": {\n" +
                "    \"order_invoice_number\": \"" + TEST_INVOICE_NUMBER + "\"\n" +
                "  }\n" +
                "}";

        sepayService.processIpn(VALID_IPN_SECRET, voidBody);

        assertEquals("Thất bại", transaction.getStatus());
        assertEquals("Chờ thanh toán", order.getStatus()); // Đơn vẫn giữ Chờ thanh toán để thanh toán lại hoặc hủy

        verify(paymentTransactionRepository, times(1)).save(transaction);
        verify(orderRepository, never()).save(any(Order.class));
    }

    public static void main(String[] args) {
        System.out.println("=== Chạy kiểm thử SepayServiceTest (Task 3 & Task 4) ===");
        SepayServiceTest tester = new SepayServiceTest();

        try {
            // Task 3 tests
            tester.setUp();
            tester.testCreateSepayPayment_Success();
            System.out.println("[PASS] testCreateSepayPayment_Success");

            tester.setUp();
            tester.testCreateSepayPayment_Unauthorized();
            System.out.println("[PASS] testCreateSepayPayment_Unauthorized (401)");

            tester.setUp();
            tester.testCreateSepayPayment_Forbidden();
            System.out.println("[PASS] testCreateSepayPayment_Forbidden (403)");

            tester.setUp();
            tester.testCreateSepayPayment_Conflict_AlreadyConfirmed();
            System.out.println("[PASS] testCreateSepayPayment_Conflict_AlreadyConfirmed (409)");

            tester.setUp();
            tester.testCreateSepayPayment_NotFound();
            System.out.println("[PASS] testCreateSepayPayment_NotFound (404)");

            // Task 4 IPN tests
            tester.setUp();
            tester.testProcessIpn_Success();
            System.out.println("[PASS] testProcessIpn_Success (CONFIRMED & SUCCESS)");

            tester.setUp();
            tester.testProcessIpn_Unauthorized_InvalidSecretKey();
            System.out.println("[PASS] testProcessIpn_Unauthorized_InvalidSecretKey (401)");

            tester.setUp();
            tester.testProcessIpn_Idempotent();
            System.out.println("[PASS] testProcessIpn_Idempotent (Không cập nhật lại)");

            tester.setUp();
            tester.testProcessIpn_AmountMismatch();
            System.out.println("[PASS] testProcessIpn_AmountMismatch (Giữ nguyên trạng thái)");

            tester.setUp();
            tester.testProcessIpn_TransactionVoid();
            System.out.println("[PASS] testProcessIpn_TransactionVoid (FAILED)");

            System.out.println("TẤT CẢ CÁC BÀI TEST SEPAY SERVICE (TASK 3 + TASK 4) ĐÃ VƯỢT QUA 100%!");
        } catch (Throwable t) {
            System.err.println("[FAIL] Test thất bại: " + t.getMessage());
            t.printStackTrace();
            System.exit(1);
        }
    }
}
