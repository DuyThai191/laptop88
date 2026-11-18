package vn.laptop88.payment;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.*;

public class SepaySigner {

    public static final List<String> SIGNABLE_FIELDS = Arrays.asList(
            "merchant",
            "env",
            "operation",
            "payment_method",
            "order_amount",
            "currency",
            "order_invoice_number",
            "order_description",
            "customer_id",
            "agreement_id",
            "agreement_name",
            "agreement_type",
            "agreement_payment_frequency",
            "agreement_amount_per_payment",
            "success_url",
            "error_url",
            "cancel_url",
            "order_id"
    );

    private static final String HMAC_SHA256 = "HmacSHA256";

    /**
     * Ghép các trường dữ liệu theo quy ước SePay SDK:
     * Lọc các trường thuộc danh sách SIGNABLE_FIELDS theo thứ tự xuất hiện của Map (giữ đúng thứ tự thêm vào),
     * định dạng key=value và nối với nhau bằng dấu phẩy (,).
     */
    public static String buildDataToSign(Map<String, String> fields) {
        if (fields == null || fields.isEmpty()) {
            return "";
        }
        List<String> parts = new ArrayList<>();
        for (Map.Entry<String, String> entry : fields.entrySet()) {
            if (SIGNABLE_FIELDS.contains(entry.getKey()) && entry.getValue() != null) {
                parts.add(entry.getKey() + "=" + entry.getValue());
            }
        }
        return String.join(",", parts);
    }

    /**
     * Băm chuỗi dữ liệu bằng thuật toán HMAC-SHA256 và mã hóa Base64 digest.
     */
    public static String hmacSha256(String data, String key) {
        try {
            Mac mac = Mac.getInstance(HMAC_SHA256);
            SecretKeySpec secretKeySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), HMAC_SHA256);
            mac.init(secretKeySpec);
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            throw new IllegalStateException("Lỗi khi tạo chữ ký HMAC-SHA256", e);
        }
    }

    /**
     * Tạo chữ ký SePay từ danh sách các trường và secretKey.
     */
    public static String sign(Map<String, String> fields, String secretKey) {
        if (secretKey == null || secretKey.isBlank()) {
            throw new IllegalArgumentException("SePay secretKey không được để trống");
        }
        String dataToSign = buildDataToSign(fields);
        return hmacSha256(dataToSign, secretKey);
    }

    /**
     * Chuẩn bị đầy đủ các trường cho OneTimePayment (khởi tạo thanh toán 1 lần),
     * tự động gán merchant, operation mặc định (PURCHASE nếu chưa có) và tính chữ ký signature.
     */
    public static Map<String, String> initOneTimePaymentFields(Map<String, String> fields, String merchantId, String secretKey) {
        Map<String, String> result = new LinkedHashMap<>();
        if (fields != null) {
            result.putAll(fields);
        }
        if (merchantId != null && !merchantId.isBlank()) {
            result.put("merchant", merchantId);
        }
        if (!result.containsKey("operation") || result.get("operation") == null || result.get("operation").isBlank()) {
            result.put("operation", "PURCHASE");
        }
        String signature = sign(result, secretKey);
        result.put("signature", signature);
        return result;
    }

    /**
     * Xác thực chữ ký.
     */
    public static boolean verifySignature(Map<String, String> fields, String secretKey, String expectedSignature) {
        if (expectedSignature == null || expectedSignature.isBlank()) {
            return false;
        }
        String computed = sign(fields, secretKey);
        return computed.equals(expectedSignature);
    }
}
