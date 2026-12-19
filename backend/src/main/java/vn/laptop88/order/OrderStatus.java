package vn.laptop88.order;

/**
 * Các giá trị trạng thái chuẩn tiếng Việt lưu trong cột DonHang.trangThaiDH.
 */
public final class OrderStatus {

    public static final String CHO_THANH_TOAN = "Chờ thanh toán";
    public static final String CHO_XAC_NHAN = "Chờ xác nhận";
    public static final String DA_THANH_TOAN = "Đã thanh toán";
    public static final String DA_XAC_NHAN = "Đã xác nhận";
    public static final String DANG_GIAO = "Đang giao";
    public static final String HOAN_TAT = "Hoàn tất";
    public static final String DA_HUY = "Đã hủy";

    private OrderStatus() {}

    public static boolean isPending(String status) {
        if (status == null) return false;
        String s = status.trim();
        return CHO_THANH_TOAN.equalsIgnoreCase(s)
                || CHO_XAC_NHAN.equalsIgnoreCase(s)
                || "PENDING".equalsIgnoreCase(s);
    }

    public static boolean isConfirmed(String status) {
        if (status == null) return false;
        String s = status.trim();
        return DA_THANH_TOAN.equalsIgnoreCase(s)
                || DA_XAC_NHAN.equalsIgnoreCase(s)
                || "CONFIRMED".equalsIgnoreCase(s);
    }

    public static boolean isCancelled(String status) {
        if (status == null) return false;
        String s = status.trim();
        return DA_HUY.equalsIgnoreCase(s) || "CANCELLED".equalsIgnoreCase(s);
    }

    /**
     * Chuẩn hóa trạng thái đầu vào (hỗ trợ cả chuỗi tiếng Việt chuẩn và mã cũ nếu có) về đúng chuỗi lưu DB.
     */
    public static String normalize(String rawStatus, boolean isSepay) {
        if (rawStatus == null || rawStatus.isBlank()) {
            throw new IllegalArgumentException("Trạng thái đơn hàng không được để trống");
        }
        String s = rawStatus.trim();
        if (CHO_THANH_TOAN.equalsIgnoreCase(s)) return CHO_THANH_TOAN;
        if (CHO_XAC_NHAN.equalsIgnoreCase(s)) return CHO_XAC_NHAN;
        if (DA_THANH_TOAN.equalsIgnoreCase(s)) return DA_THANH_TOAN;
        if (DA_XAC_NHAN.equalsIgnoreCase(s)) return DA_XAC_NHAN;
        if (DANG_GIAO.equalsIgnoreCase(s) || "Đang giao hàng".equalsIgnoreCase(s)) return DANG_GIAO;
        if (HOAN_TAT.equalsIgnoreCase(s)) return HOAN_TAT;
        if (DA_HUY.equalsIgnoreCase(s)) return DA_HUY;

        // Tương thích ngược mã tiếng Anh nếu client cũ gửi lên
        if ("PENDING".equalsIgnoreCase(s)) return isSepay ? CHO_THANH_TOAN : CHO_XAC_NHAN;
        if ("CONFIRMED".equalsIgnoreCase(s)) return isSepay ? DA_THANH_TOAN : DA_XAC_NHAN;
        if ("SHIPPING".equalsIgnoreCase(s)) return DANG_GIAO;
        if ("COMPLETED".equalsIgnoreCase(s)) return HOAN_TAT;
        if ("CANCELLED".equalsIgnoreCase(s)) return DA_HUY;

        throw new IllegalArgumentException("Trạng thái đơn hàng không hợp lệ: " + rawStatus);
    }
}
