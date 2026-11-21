package vn.laptop88.payment;

/**
 * Các trạng thái của giao dịch thanh toán (cột trangThaiGD - VARCHAR(20) trong bảng GiaoDichThanhToan).
 */
public enum PaymentTransactionStatus {
    PENDING,
    SUCCESS,
    FAILED,
    CANCELLED,
    EXPIRED
}
