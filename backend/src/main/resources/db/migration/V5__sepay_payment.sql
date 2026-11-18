-- ==============================================================================
-- Flyway Migration V5__sepay_payment.sql
-- Thêm phương thức thanh toán SePay và bổ sung cột invoice_number cho GiaoDichThanhToan
-- ==============================================================================

-- 1. Thêm phương thức thanh toán SEPAY vào bảng PhuongThucTT
INSERT INTO PhuongThucTT (tenPTTT, moTa, trangThaiPT)
VALUES ('SEPAY', 'Thanh toán chuyển khoản tự động qua SePay (QR Code)', 'ACTIVE');

-- 2. Bổ sung cột invoice_number vào bảng GiaoDichThanhToan (mã order_invoice_number gửi sang SePay)
ALTER TABLE GiaoDichThanhToan
ADD COLUMN invoice_number VARCHAR(50) UNIQUE;
