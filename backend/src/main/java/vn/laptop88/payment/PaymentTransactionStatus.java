package vn.laptop88.payment;

/**
 * Các trạng thái của giao dịch thanh toán (cột trangThaiGD - VARCHAR(30) trong bảng GiaoDichThanhToan).
 */
public enum PaymentTransactionStatus {
    PENDING("Đang xử lý"),
    SUCCESS("Thành công"),
    FAILED("Thất bại"),
    CANCELLED("Đã hủy"),
    EXPIRED("Hết hạn");

    private final String value;

    PaymentTransactionStatus(String value) {
        this.value = value;
    }

    public String getValue() {
        return value;
    }

    public static PaymentTransactionStatus fromValue(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String s = raw.trim();
        for (PaymentTransactionStatus st : values()) {
            if (st.value.equalsIgnoreCase(s) || st.name().equalsIgnoreCase(s)) {
                return st;
            }
        }
        if ("PROCESSING".equalsIgnoreCase(s)) {
            return PENDING;
        }
        return null;
    }
}
