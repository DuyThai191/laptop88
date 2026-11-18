package vn.laptop88.payment;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.LinkedHashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

public class SepaySignerTest {

    private static final String TEST_SECRET_KEY = "spsk_test_secret_key_123456789";
    private static final String EXPECTED_SIGNATURE = "8Xizm4BAU8Ohd3DwBGva02R8NxutJu/8tsiiKjNu1U4=";
    private static final String EXPECTED_DATA_TO_SIGN =
            "operation=PURCHASE," +
            "payment_method=BANK_TRANSFER," +
            "order_invoice_number=INV-20261117-001," +
            "order_amount=15990000," +
            "currency=VND," +
            "order_description=Thanh toan don hang L88-001," +
            "success_url=http://localhost:3000/thanh-toan/ket-qua?code=L88-001&status=success," +
            "error_url=http://localhost:3000/thanh-toan/ket-qua?code=L88-001&status=error," +
            "cancel_url=http://localhost:3000/thanh-toan/ket-qua?code=L88-001&status=cancel," +
            "merchant=MERCHANT_TEST_01";

    private Map<String, String> createTestFields() {
        Map<String, String> fields = new LinkedHashMap<>();
        fields.put("operation", "PURCHASE");
        fields.put("payment_method", "BANK_TRANSFER");
        fields.put("order_invoice_number", "INV-20261117-001");
        fields.put("order_amount", "15990000");
        fields.put("currency", "VND");
        fields.put("order_description", "Thanh toan don hang L88-001");
        fields.put("success_url", "http://localhost:3000/thanh-toan/ket-qua?code=L88-001&status=success");
        fields.put("error_url", "http://localhost:3000/thanh-toan/ket-qua?code=L88-001&status=error");
        fields.put("cancel_url", "http://localhost:3000/thanh-toan/ket-qua?code=L88-001&status=cancel");
        fields.put("merchant", "MERCHANT_TEST_01");
        return fields;
    }

    @Test
    @DisplayName("Chuỗi dữ liệu ghép và chữ ký HMAC-SHA256 phải khớp 100% với Node.js SDK (sepay-pg-node)")
    void testSignatureMatchesNodeSdkVector() {
        Map<String, String> fields = createTestFields();

        // Kiểm tra chuỗi ghép tham số
        String actualDataToSign = SepaySigner.buildDataToSign(fields);
        assertEquals(EXPECTED_DATA_TO_SIGN, actualDataToSign, "Chuỗi ghép dataToSign không khớp với chuẩn SePay Node.js SDK");

        // Kiểm tra chữ ký băm Base64
        String actualSignature = SepaySigner.sign(fields, TEST_SECRET_KEY);
        assertEquals(EXPECTED_SIGNATURE, actualSignature, "Chữ ký Base64 tạo ra từ Java không khớp 100% với Node.js SDK");

        // Kiểm tra hàm verifySignature
        assertTrue(SepaySigner.verifySignature(fields, TEST_SECRET_KEY, EXPECTED_SIGNATURE), "Hàm verifySignature phải trả về true khi chữ ký khớp");
        assertFalse(SepaySigner.verifySignature(fields, TEST_SECRET_KEY, "invalid_sig"), "Hàm verifySignature phải trả về false khi chữ ký sai");
    }

    @Test
    @DisplayName("Hàm initOneTimePaymentFields tự động thêm merchant và tính đúng chữ ký")
    void testInitOneTimePaymentFields() {
        Map<String, String> fields = new LinkedHashMap<>();
        fields.put("operation", "PURCHASE");
        fields.put("payment_method", "BANK_TRANSFER");
        fields.put("order_invoice_number", "INV-20261117-001");
        fields.put("order_amount", "15990000");
        fields.put("currency", "VND");
        fields.put("order_description", "Thanh toan don hang L88-001");
        fields.put("success_url", "http://localhost:3000/thanh-toan/ket-qua?code=L88-001&status=success");
        fields.put("error_url", "http://localhost:3000/thanh-toan/ket-qua?code=L88-001&status=error");
        fields.put("cancel_url", "http://localhost:3000/thanh-toan/ket-qua?code=L88-001&status=cancel");

        Map<String, String> finalized = SepaySigner.initOneTimePaymentFields(fields, "MERCHANT_TEST_01", TEST_SECRET_KEY);

        assertEquals("MERCHANT_TEST_01", finalized.get("merchant"));
        assertEquals("PURCHASE", finalized.get("operation"));
        assertEquals(EXPECTED_SIGNATURE, finalized.get("signature"));
    }

    public static void main(String[] args) {
        System.out.println("=== Chạy kiểm thử SepaySigner trực tiếp ===");
        SepaySignerTest tester = new SepaySignerTest();
        try {
            tester.testSignatureMatchesNodeSdkVector();
            System.out.println("[PASS] testSignatureMatchesNodeSdkVector thành công!");

            tester.testInitOneTimePaymentFields();
            System.out.println("[PASS] testInitOneTimePaymentFields thành công!");

            System.out.println("TẤT CẢ CÁC BÀI TEST ĐÃ VƯỢT QUA 100%!");
        } catch (Throwable t) {
            System.err.println("[FAIL] Test thất bại: " + t.getMessage());
            t.printStackTrace();
            System.exit(1);
        }
    }
}
