-- ==============================================================================
-- Flyway Migration V2__seed.sql: Dữ liệu mẫu chuẩn cho hệ thống Laptop88
-- Khởi tạo người dùng, danh mục, sản phẩm, thông số, khuyến mãi, đơn hàng
-- ==============================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Người dùng mẫu (Mật khẩu '12345678' mã hóa BCrypt)
INSERT INTO NguoiDung (maKH, hoTen, soDT, email, matKhau, trangThaiTK, vaiTro) VALUES
  (1, 'Quản Trị Viên Laptop88', '02471069999', 'admin@laptop88.vn', '$2a$10$eTceTDTNxeMdeK7NOHlF3OdpWknUoVf7FaFJwjHSv78SVzVep8ncC', 'ACTIVE', 'ADMIN'),
  (2, 'Khách Hàng Mẫu', '0987654321', 'khachhang@gmail.com', '$2a$10$eTceTDTNxeMdeK7NOHlF3OdpWknUoVf7FaFJwjHSv78SVzVep8ncC', 'ACTIVE', 'CUSTOMER');

-- 2. Giỏ hàng cho người dùng
INSERT INTO GioHang (maGH, maKH) VALUES
  (1, 1),
  (2, 2);

-- 3. Danh mục cha
INSERT INTO DanhMucCha (maDMCha, tenDMCha) VALUES
  (1, 'Máy tính xách tay'),
  (2, 'Linh kiện PC'),
  (3, 'PC - Máy tính để bàn'),
  (4, 'Màn hình máy tính'),
  (5, 'Bàn ghế gaming'),
  (6, 'Phụ kiện máy tính'),
  (7, 'Phụ kiện điện thoại'),
  (8, 'Máy tính bảng');

-- 4. Danh mục con
INSERT INTO DanhMucCon (maDMCon, tenDMCon, maDMCha) VALUES
  (101, 'Laptop Mới', 1),
  (102, 'Laptop Gaming', 1),
  (103, 'Laptop Văn phòng', 1),
  (104, 'Laptop Đồ họa', 1),
  (105, 'Laptop Mỏng nhẹ', 1),
  (201, 'CPU - Bộ vi xử lý', 2),
  (202, 'RAM máy tính', 2),
  (203, 'Ổ cứng SSD', 2),
  (301, 'PC Văn phòng S88', 3),
  (302, 'PC Gaming', 3),
  (601, 'Chuột máy tính', 6),
  (602, 'Bàn phím cơ', 6);

-- 5. Sản phẩm Laptop
INSERT INTO SanPham (maSanPham, tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP, created_at, updated_at) VALUES
  (1, 'Dell 15 DC15250 53158LK', 'dell-15-dc15250-53158lk', 17990000, 16990000, 15, 'Laptop văn phòng Dell 15 màn hình lớn 15.6 inch, chip Intel thế hệ mới bền bỉ, mượt mà.', 'Dell', 103, 'ACTIVE', NOW(), NOW()),
  (2, 'HP 15-FD2050WM', 'hp-15-fd2050wm', 17990000, 16990000, 8, 'Laptop HP thiết kế thanh lịch sang trọng, trang bị vi xử lý Intel Core Ultra 5 hiện đại.', 'HP', 103, 'ACTIVE', NOW(), NOW()),
  (3, 'Lenovo IdeaPad Slim 3 16IAH8', 'lenovo-ideapad-slim-3-16iah8', 24990000, 17990000, 12, 'Laptop mỏng nhẹ màn hình 16 inch sắc nét, độ phân giải WUXGA cao cấp cho học tập và đồ họa.', 'Lenovo', 105, 'ACTIVE', NOW(), NOW()),
  (4, 'Lenovo LOQ 15IRH11E', 'lenovo-loq-15irh11e', 26990000, 25990000, 5, 'Laptop Gaming quốc dân, trang bị card đồ họa RTX 3050 chiến mượt mọi tựa game AAA.', 'Lenovo', 102, 'ACTIVE', NOW(), NOW()),
  (5, 'MSI Modern 15', 'msi-modern-15', 19990000, 18990000, 10, 'Thiết kế sang trọng, siêu nhẹ, cấu hình Core 5 120U cho sinh viên và nhân viên văn phòng.', 'MSI', 103, 'ACTIVE', NOW(), NOW()),
  (6, 'Asus Vivobook 15 OLED', 'asus-vivobook-15-oled', 18490000, 15990000, 7, 'Màn hình OLED màu sắc rực rỡ chuẩn điện ảnh, bảo vệ mắt, vi xử lý AMD Ryzen 5 mạnh mẽ.', 'Asus', 103, 'ACTIVE', NOW(), NOW()),
  (7, 'Acer Nitro V 15', 'acer-nitro-v-15', 25490000, 21990000, 6, 'Chiến thần gaming thế hệ mới, tản nhiệt kép siêu mát, card đồ họa RTX 4050 6GB.', 'Acer', 102, 'ACTIVE', NOW(), NOW());

-- 6. Hình ảnh sản phẩm
INSERT INTO Anh (maAnh, duongDanAnh, maSanPham) VALUES
  (1, '/images/products/dell-15.svg', 1),
  (2, '/images/products/hp-15.svg', 2),
  (3, '/images/products/lenovo-ideapad.svg', 3),
  (4, '/images/products/lenovo-loq.svg', 4),
  (5, '/images/products/msi-modern.svg', 5),
  (6, '/images/products/asus-vivobook.svg', 6),
  (7, '/images/products/acer-nitro-v-15.png', 7);

-- 7. Màu sắc sản phẩm
INSERT INTO MauSac (maMau, tenMau, maSanPham) VALUES
  (1, 'Đen (Black)', 1),
  (2, 'Bạc (Silver)', 2),
  (3, 'Xám (Arctic Grey)', 3),
  (4, 'Xám bão (Storm Grey)', 4),
  (5, 'Đen cổ điển', 5),
  (6, 'Bạc ánh kim', 6),
  (7, 'Đen Obsidian', 7);

-- 8. Thông số kỹ thuật
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
  (1, 'CPU', 'Intel Core i5-1334U', 1334),
  (1, 'RAM', '8GB DDR4', 8),
  (1, 'Storage', '512GB SSD NVMe', 512),
  (1, 'Screen', '15.6 inch Full HD', 15.6),

  (2, 'CPU', 'Intel Core Ultra 5 225U', 225),
  (2, 'RAM', '8GB DDR5', 8),
  (2, 'Storage', '512GB SSD', 512),
  (2, 'Screen', '15.6 inch Full HD', 15.6),

  (3, 'CPU', 'Intel Core 5 120', 120),
  (3, 'RAM', '16GB LPDDR5', 16),
  (3, 'Storage', '512GB SSD', 512),
  (3, 'Screen', '16 inch WUXGA (1920x1200)', 16.0),

  (4, 'CPU', 'Intel Core i5-12450H', 12450),
  (4, 'RAM', '8GB DDR5', 8),
  (4, 'Storage', '512GB SSD', 512),
  (4, 'GPU', 'NVIDIA GeForce RTX 3050 6GB', 3050),
  (4, 'Screen', '15.6 inch FHD 144Hz', 15.6),

  (5, 'CPU', 'Intel Core 5 120U', 120),
  (5, 'RAM', '16GB DDR4', 16),
  (5, 'Storage', '512GB SSD', 512),
  (5, 'Screen', '15.6 inch Full HD', 15.6),

  (6, 'CPU', 'AMD Ryzen 5 7530U', 7530),
  (6, 'RAM', '16GB DDR4', 16),
  (6, 'Storage', '512GB SSD', 512),
  (6, 'Screen', '15.6 inch OLED Full HD', 15.6),

  (7, 'CPU', 'Intel Core i5-13420H', 13420),
  (7, 'RAM', '16GB DDR5', 16),
  (7, 'Storage', '512GB SSD', 512),
  (7, 'GPU', 'NVIDIA GeForce RTX 4050 6GB', 4050),
  (7, 'Screen', '15.6 inch 144Hz', 15.6);

-- 9. Chương trình khuyến mãi
INSERT INTO KhuyenMai (maKM, tenKM, discount_percent, ngayBD, ngayKT) VALUES
  (1, 'Tuần lễ Sinh viên - Chào tân sinh viên 2026', 15, '2026-11-01 00:00:00', '2026-11-30 23:59:59'),
  (2, 'Siêu sale Lenovo LOQ Độc quyền', 10, '2026-11-10 00:00:00', '2026-12-15 23:59:59');

INSERT INTO ChiTietKM (maKM, maSanPham) VALUES
  (1, 1),
  (1, 3),
  (1, 5),
  (2, 4);

-- 10. Phương thức thanh toán
INSERT INTO PhuongThucTT (maPTTT, tenPTTT, moTa, trangThaiPT) VALUES
  (1, 'COD', 'Thanh toán tiền mặt khi nhận hàng tận nơi', 'ACTIVE'),
  (2, 'VNPAY', 'Thanh toán trực tuyến qua Cổng VNPAY (ATM/QR/Visa)', 'ACTIVE');

-- 11. Đơn hàng mẫu
INSERT INTO DonHang (maDH, code, thongTinKH, ghiChu, ngayDatHang, tongTien, trangThaiDH, maKH) VALUES
  (1, 'ORD-20261101-1001', 'Nguyễn Văn An | 0987654321 | 125 Hoàng Quốc Việt, Cầu Giấy, Hà Nội', 'Giao giờ hành chính', '2026-11-01 09:30:00', 16990000, 'COMPLETED', 2),
  (2, 'ORD-20261103-1002', 'Trần Thị Bình | 0912345678 | 45 Lê Duẩn, Hải Châu, Đà Nẵng', 'Gọi trước khi giao 30 phút', '2026-11-03 14:15:00', 25990000, 'COMPLETED', 2),
  (3, 'ORD-20261106-1003', 'Lê Hoàng Nam | 0934567890 | 78 Nguyễn Đình Chiểu, Quận 3, TP.HCM', 'Giao nhanh trong ngày', '2026-11-06 10:00:00', 17990000, 'COMPLETED', 2),
  (4, 'ORD-20261110-1004', 'Phạm Minh Đức | 0978123456 | 12 Chùa Bộc, Đống Đa, Hà Nội', 'Mang thêm chuột quang', '2026-11-10 16:45:00', 21990000, 'SHIPPING', 2),
  (5, 'ORD-20261115-1005', 'Khách Hàng Mẫu | 0987654321 | 125 Hoàng Quốc Việt, Cầu Giấy, Hà Nội', 'Đơn hàng mới tạo đang chờ duyệt', '2026-11-15 11:20:00', 15990000, 'PENDING', 2);

-- 12. Chi tiết đơn hàng
INSERT INTO ChiTietDH (maDH, maSanPham, product_name, soLuong, donGia, maMau) VALUES
  (1, 1, 'Dell 15 DC15250 53158LK', 1, 16990000, 1),
  (2, 4, 'Lenovo LOQ 15IRH11E', 1, 25990000, 4),
  (3, 3, 'Lenovo IdeaPad Slim 3 16IAH8', 1, 17990000, 3),
  (4, 7, 'Acer Nitro V 15', 1, 21990000, 7),
  (5, 6, 'Asus Vivobook 15 OLED', 1, 15990000, 6);

-- 13. Giao dịch thanh toán mẫu
INSERT INTO GiaoDichThanhToan (maGD, soTien, trangThaiGD, maGiaoDichNgoai, thoiGianTT, maPTTT, maDH) VALUES
  (1, 16990000, 'SUCCESS', 'TXN-COD-1001', '2026-11-01 10:00:00', 1, 1),
  (2, 25990000, 'SUCCESS', 'VNPAY-20261103-999', '2026-11-03 14:20:00', 2, 2),
  (3, 17990000, 'SUCCESS', 'TXN-COD-1003', '2026-11-06 11:00:00', 1, 3);

SET FOREIGN_KEY_CHECKS = 1;
