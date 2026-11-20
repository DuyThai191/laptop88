-- ==============================================================================
-- File: seed_more_products.sql
-- Mục đích: Thêm tự động 55 sản phẩm mới (5 sản phẩm / mỗi danh mục x 11 danh mục)
--           vào các bảng SanPham, Anh, ThongSoKyThuat mà KHÔNG xóa dữ liệu cũ.
-- Tương thích: MySQL 8.x (UTF-8 / utf8mb4)
-- ==============================================================================

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

START TRANSACTION;

-- Lấy maDMCon động từ bảng DanhMucCon để đảm bảo không lỗi khóa ngoại
SET @cat_laptop_moi       = (SELECT maDMCon FROM DanhMucCon WHERE tenDMCon = 'Laptop Mới' LIMIT 1);
SET @cat_laptop_gaming    = (SELECT maDMCon FROM DanhMucCon WHERE tenDMCon = 'Laptop Gaming' LIMIT 1);
SET @cat_laptop_van_phong = (SELECT maDMCon FROM DanhMucCon WHERE tenDMCon = 'Laptop Văn phòng' LIMIT 1);
SET @cat_laptop_do_hoa    = (SELECT maDMCon FROM DanhMucCon WHERE tenDMCon = 'Laptop Đồ họa' LIMIT 1);
SET @cat_laptop_mong_nhe  = (SELECT maDMCon FROM DanhMucCon WHERE tenDMCon = 'Laptop Mỏng nhẹ' LIMIT 1);
SET @cat_macbook          = (SELECT maDMCon FROM DanhMucCon WHERE tenDMCon = 'Macbook' LIMIT 1);
SET @cat_cpu              = (SELECT maDMCon FROM DanhMucCon WHERE tenDMCon = 'CPU - Bộ vi xử lý' LIMIT 1);
SET @cat_ram              = (SELECT maDMCon FROM DanhMucCon WHERE tenDMCon = 'RAM máy tính' LIMIT 1);
SET @cat_ssd              = (SELECT maDMCon FROM DanhMucCon WHERE tenDMCon = 'Ổ cứng SSD' LIMIT 1);
SET @cat_chuot            = (SELECT maDMCon FROM DanhMucCon WHERE tenDMCon = 'Chuột máy tính' LIMIT 1);
SET @cat_ban_phim         = (SELECT maDMCon FROM DanhMucCon WHERE tenDMCon = 'Bàn phím cơ' LIMIT 1);

-- ==============================================================================
-- 1. DANH MỤC: Laptop Mới (5 sản phẩm)
-- ==============================================================================

-- 1.1
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Dell Inspiron 14 5440 Core 5 120U', 'dell-inspiron-14-5440-core-5-120u-2026', 21990000, 19490000, 18, 'Mẫu laptop đời mới 2026 của Dell với vi xử lý Intel Core 5 120U, màn hình 14 inch FHD+ sắc nét và vỏ nhôm sang trọng.', 'Dell', @cat_laptop_moi, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/dell15dc15255.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core 5 120U (10 nhân, 12 luồng)', 120.00),
(@pid, 'RAM', '16GB DDR5 5200MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe PCIe Gen 4', 512.00),
(@pid, 'Screen', '14 inch FHD+ (1920x1200) IPS Anti-Glare', 14.00);

-- 1.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Asus Vivobook S 14 OLED S5406MA', 'asus-vivobook-s-14-oled-s5406ma-2026', 26990000, 23990000, 12, 'Thế hệ Vivobook S mới trang bị Intel Core Ultra 5 tích hợp NPU AI, màn hình Lumina OLED 100% DCI-P3 siêu rực rỡ.', 'Asus', @cat_laptop_moi, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/asus-vivobook.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 5 125H', 125.00),
(@pid, 'RAM', '16GB LPDDR5X Onboard', 16.00),
(@pid, 'Storage', '512GB SSD NVMe PCIe 4.0', 512.00),
(@pid, 'Screen', '14 inch OLED FHD+ 100% DCI-P3', 14.00);

-- 1.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('HP Pavilion 16-AF0053TU Core Ultra 5', 'hp-pavilion-16-af0053tu-core-ultra-5-2026', 23990000, 21490000, 15, 'HP Pavilion 16 thế hệ mới màn hình lớn tỉ lệ 16:10, bàn phím số tiện lợi, chip AI tiết kiệm điện.', 'HP', @cat_laptop_moi, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/hp-15.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 5 125U', 125.00),
(@pid, 'RAM', '16GB LPDDR5 6400MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe M.2', 512.00),
(@pid, 'Screen', '16 inch WUXGA (1920x1200) IPS', 16.00);

-- 1.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Lenovo IdeaPad Slim 5 14IMH9 OLED', 'lenovo-ideapad-slim-5-14imh9-oled-2026', 24490000, 21990000, 14, 'Laptop Lenovo thế hệ mới đạt chuẩn độ bền quân đội MIL-STD-810H, màn hình OLED 400 nits cùng chip Intel Core Ultra.', 'Lenovo', @cat_laptop_moi, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lenovo-ideapad.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 5 125H', 125.00),
(@pid, 'RAM', '16GB LPDDR5X 7467MHz', 16.00),
(@pid, 'Storage', '512GB SSD M.2 PCIe 4.0', 512.00),
(@pid, 'Screen', '14 inch WUXGA OLED 400 nits', 14.00);

-- 1.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Acer Aspire Lite 16 AL16-51P New 2026', 'acer-aspire-lite-16-al16-51p-2026', 15990000, 13990000, 25, 'Mẫu laptop mới giá tốt màn hình 16 inch rộng rãi, phù hợp học sinh sinh viên với RAM 16GB cài sẵn.', 'Acer', @cat_laptop_moi, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/msi-modern.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i5-1235U', 1235.00),
(@pid, 'RAM', '16GB DDR5 4800MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe', 512.00),
(@pid, 'Screen', '16 inch WUXGA IPS', 16.00);

-- ==============================================================================
-- 2. DANH MỤC: Laptop Gaming (5 sản phẩm)
-- ==============================================================================

-- 2.1
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Asus TUF Gaming A15 FA507NVR RTX 4060', 'asus-tuf-gaming-a15-fa507nvr-rtx-4060', 31990000, 28990000, 10, 'Chiến binh gaming bền bỉ chuẩn quân đội, card đồ họa RTX 4060 8GB TGP 140W cân mượt mọi tựa game AAA ở thiết lập cao.', 'Asus', @cat_laptop_gaming, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/acer-nitro-v-15.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'AMD Ryzen 7 7435HS (8 nhân, 16 luồng)', 7435.00),
(@pid, 'RAM', '16GB DDR5 4800MHz', 16.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 4060 8GB GDDR6', 4060.00),
(@pid, 'Screen', '15.6 inch FHD IPS 144Hz 100% sRGB', 15.60);

-- 2.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Acer Predator Helios Neo 16 PHN16-72', 'acer-predator-helios-neo-16-phn16-72', 39990000, 35990000, 7, 'Laptop gaming cao cấp với tản nhiệt kim loại lỏng, màn hình 2K 165Hz chuẩn màu và CPU Intel Core i7 Gen 14.', 'Acer', @cat_laptop_gaming, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/acer-nitro.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i7-14700HX', 14700.00),
(@pid, 'RAM', '16GB DDR5 5600MHz', 16.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 4060 8GB', 4060.00),
(@pid, 'Screen', '16 inch WQXGA (2560x1600) 165Hz', 16.00);

-- 2.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Lenovo Legion Slim 5 16AHP9 Ryzen 7', 'lenovo-legion-slim-5-16ahp9-ryzen-7', 36990000, 33490000, 9, 'Thiết kế tối giản nhưng mang sức mạnh khủng khiếp của dòng Legion, tản nhiệt Coldfront cực mát mẻ.', 'Lenovo', @cat_laptop_gaming, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lenovo-loq.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'AMD Ryzen 7 8845HS', 8845.00),
(@pid, 'RAM', '16GB DDR5 5600MHz', 16.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 4060 8GB', 4060.00),
(@pid, 'Screen', '16 inch WQXGA 165Hz 100% sRGB', 16.00);

-- 2.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MSI Katana 15 B13VEK Core i7 RTX 4050', 'msi-katana-15-b13vek-i7-rtx-4050', 28990000, 25490000, 11, 'Bàn phím RGB 4 vùng nổi bật, hệ thống tản nhiệt Cooler Boost 5 cùng hiệu năng mạnh mẽ từ Intel i7-13620H.', 'MSI', @cat_laptop_gaming, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/acer-nitro-v.jpg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i7-13620H', 13620.00),
(@pid, 'RAM', '16GB DDR5 5200MHz', 16.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 4050 6GB', 4050.00),
(@pid, 'Screen', '15.6 inch FHD IPS 144Hz', 15.60);

-- 2.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('HP Victus 16-R0376TX Core i5 RTX 3050', 'hp-victus-16-r0376tx-i5-rtx-3050', 24490000, 20990000, 13, 'Laptop gaming màn hình lớn 16.1 inch với ngoại hình lịch sự, dễ dàng mang đi học và làm việc.', 'HP', @cat_laptop_gaming, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lenovo-loq.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i5-13450HX', 13450.00),
(@pid, 'RAM', '16GB DDR5 4800MHz', 16.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 3050 6GB', 3050.00),
(@pid, 'Screen', '16.1 inch FHD IPS 144Hz', 16.10);

-- ==============================================================================
-- 3. DANH MỤC: Laptop Văn phòng (5 sản phẩm)
-- ==============================================================================

-- 3.1
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Dell Latitude 3440 Core i5-1335U', 'dell-latitude-3440-core-i5-1335u', 20990000, 18490000, 20, 'Dòng laptop doanh nghiệp bền bỉ, bàn phím gõ cực sướng, bảo mật vân tay và đầy đủ cổng kết nối cho văn phòng.', 'Dell', @cat_laptop_van_phong, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/dell-15.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i5-1335U', 1335.00),
(@pid, 'RAM', '16GB DDR4 3200MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe PCIe', 512.00),
(@pid, 'Screen', '14 inch FHD IPS Anti-Glare', 14.00);

-- 3.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('HP ProBook 450 G10 Core i5-1335U', 'hp-probook-450-g10-core-i5-1335u', 22490000, 19890000, 16, 'Vỏ nhôm nguyên khối chắc chắn, bàn phím có cụm phím số riêng biệt cho kế toán và nhân viên văn phòng.', 'HP', @cat_laptop_van_phong, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/hp240rg10.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i5-1335U', 1335.00),
(@pid, 'RAM', '16GB DDR4 3200MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe', 512.00),
(@pid, 'Screen', '15.6 inch Full HD IPS', 15.60);

-- 3.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Lenovo ThinkBook 14 G6 IRL Core i5', 'lenovo-thinkbook-14-g6-irl-core-i5', 19490000, 17290000, 18, 'Thiết kế vỏ kim loại 2 tông màu thời thượng, hỗ trợ sạc nhanh Type-C và cổng mạng LAN RJ45 tiện dụng.', 'Lenovo', @cat_laptop_van_phong, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lenovo-ideapad.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i5-13420H', 13420.00),
(@pid, 'RAM', '16GB DDR5 5200MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe PCIe 4.0', 512.00),
(@pid, 'Screen', '14 inch WUXGA IPS 300 nits', 14.00);

-- 3.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Asus ExpertBook B1 B1402CBA Core i5', 'asus-expertbook-b1-b1402cba-core-i5', 17490000, 14990000, 22, 'Laptop doanh nhân siêu bền đạt chuẩn quân đội, bản lề mở 180 độ linh hoạt và trọng lượng chỉ 1.49kg.', 'Asus', @cat_laptop_van_phong, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/asusvivo14.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i5-1235U', 1235.00),
(@pid, 'RAM', '16GB DDR4', 16.00),
(@pid, 'Storage', '512GB SSD NVMe', 512.00),
(@pid, 'Screen', '14 inch Full HD Anti-Glare', 14.00);

-- 3.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MSI Modern 14 C13M Core i5-1335U', 'msi-modern-14-c13m-core-i5-1335u', 15490000, 13490000, 19, 'Gọn nhẹ, thanh lịch, bàn phím có đèn nền trắng và thời lượng pin ổn định cho sinh viên và dân công sở.', 'MSI', @cat_laptop_van_phong, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/msi-modern.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i5-1335U', 1335.00),
(@pid, 'RAM', '16GB DDR4 3200MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe', 512.00),
(@pid, 'Screen', '14 inch FHD IPS 60Hz', 14.00);

-- ==============================================================================
-- 4. DANH MỤC: Laptop Đồ họa (5 sản phẩm)
-- ==============================================================================

-- 4.1
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Dell Precision 5570 Core i7 RTX A2000', 'dell-precision-5570-i7-rtx-a2000', 44990000, 38990000, 6, 'Máy trạm di động siêu mỏng vỏ nhôm CNC, card đồ họa chuyên dụng NVIDIA RTX A2000 8GB tối ưu cho CAD, Revit, 3ds Max.', 'Dell', @cat_laptop_do_hoa, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/dell15dc15255.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i7-12700H', 12700.00),
(@pid, 'RAM', '32GB DDR5 4800MHz', 32.00),
(@pid, 'GPU', 'NVIDIA RTX A2000 8GB GDDR6', 2000.00),
(@pid, 'Screen', '15.6 inch FHD+ 100% sRGB 500 nits', 15.60);

-- 4.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Asus ProArt Studiobook 16 OLED H7604', 'asus-proart-studiobook-16-oled-h7604', 52990000, 47990000, 5, 'Cỗ máy dành riêng cho nhà sáng tạo nội dung với núm xoay ASUS Dial độc quyền và màn hình 3.2K OLED chuẩn màu Pantone.', 'Asus', @cat_laptop_do_hoa, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/asus-vivobook.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i9-13980HX', 13980.00),
(@pid, 'RAM', '32GB DDR5', 32.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 4060 8GB Studio', 4060.00),
(@pid, 'Screen', '16 inch 3.2K OLED 120Hz 100% DCI-P3', 16.00);

-- 4.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('HP ZBook Firefly 14 G10 Core i7 RTX A500', 'hp-zbook-firefly-14-g10-i7-rtx-a500', 34990000, 29990000, 8, 'Workstation gọn nhẹ 1.45kg, đạt chứng chỉ ISV cho các phần mềm Adobe, Autodesk và SolidWorks.', 'HP', @cat_laptop_do_hoa, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/hp-15.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i7-1365U', 1365.00),
(@pid, 'RAM', '32GB DDR5 5200MHz', 32.00),
(@pid, 'GPU', 'NVIDIA RTX A500 4GB GDDR6', 500.00),
(@pid, 'Screen', '14 inch WUXGA IPS 100% sRGB', 14.00);

-- 4.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Lenovo ThinkPad P16s Gen 2 Ryzen 7 Pro', 'lenovo-thinkpad-p16s-gen-2-ryzen-7-pro', 35990000, 31990000, 7, 'Bền bỉ huyền thoại của dòng ThinkPad kết hợp hiệu năng đồ họa ổn định cho kỹ sư kiến trúc và dựng phim.', 'Lenovo', @cat_laptop_do_hoa, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lenovo-loq.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'AMD Ryzen 7 PRO 7840U', 7840.00),
(@pid, 'RAM', '32GB LPDDR5X', 32.00),
(@pid, 'Storage', '1TB SSD NVMe PCIe Gen 4', 1024.00),
(@pid, 'Screen', '16 inch WUXGA IPS 100% sRGB', 16.00);

-- 4.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MSI Creator M16 HX C14VFG RTX 4060', 'msi-creator-m16-hx-c14vfg-rtx-4060', 41990000, 36990000, 6, 'Hiệu năng render cực nhanh nhờ chip Intel Core i7-14700HX 20 nhân kết hợp màn hình QHD+ 240Hz 100% DCI-P3.', 'MSI', @cat_laptop_do_hoa, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/msi-modern.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i7-14700HX', 14700.00),
(@pid, 'RAM', '32GB DDR5 5600MHz', 32.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 4060 8GB', 4060.00),
(@pid, 'Screen', '16 inch QHD+ (2560x1600) 100% DCI-P3', 16.00);

-- ==============================================================================
-- 5. DANH MỤC: Laptop Mỏng nhẹ (5 sản phẩm)
-- ==============================================================================

-- 5.1
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Asus Zenbook 14 OLED UX3405MA Core Ultra 5', 'asus-zenbook-14-oled-ux3405ma-ultra-5', 28990000, 25990000, 14, 'Siêu mỏng chỉ 14.9mm và nhẹ 1.2kg, pin 75Wh dùng cả ngày dài cùng màn hình 3K OLED 120Hz tuyệt đẹp.', 'Asus', @cat_laptop_mong_nhe, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/asusvivo14.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 5 125H', 125.00),
(@pid, 'RAM', '16GB LPDDR5X', 16.00),
(@pid, 'Storage', '512GB SSD NVMe PCIe 4.0', 512.00),
(@pid, 'Screen', '14 inch 3K OLED 120Hz (1.2kg)', 14.00);

-- 5.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Dell XPS 13 9340 Core Ultra 7', 'dell-xps-13-9340-core-ultra-7', 42990000, 38490000, 7, 'Biểu tượng ultrabook cao cấp với khung nhôm nguyên khối cắt CNC, viền màn hình InfinityEdge siêu mỏng, nặng chỉ 1.19kg.', 'Dell', @cat_laptop_mong_nhe, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/dell-15.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 7 155H', 155.00),
(@pid, 'RAM', '16GB LPDDR5X 7467MHz', 16.00),
(@pid, 'Storage', '1TB SSD NVMe', 1024.00),
(@pid, 'Screen', '13.4 inch FHD+ 120Hz InfinityEdge', 13.40);

-- 5.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('HP Aero 13-BG0012AU Ryzen 5 8640U', 'hp-aero-13-bg0012au-ryzen-5-8640u', 24990000, 21990000, 12, 'Trọng lượng siêu nhẹ dưới 1kg (990g) bằng hợp kim magie, lý tưởng cho người thường xuyên di chuyển công tác.', 'HP', @cat_laptop_mong_nhe, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/hp240rg10.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'AMD Ryzen 5 8640U', 8640.00),
(@pid, 'RAM', '16GB LPDDR5X', 16.00),
(@pid, 'Storage', '512GB SSD NVMe', 512.00),
(@pid, 'Screen', '13.3 inch WUXGA IPS 400 nits (0.99kg)', 13.30);

-- 5.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('LG Gram 14 2025 14Z90S Core Ultra 5', 'lg-gram-14-2025-14z90s-core-ultra-5', 31990000, 27990000, 9, 'Huyền thoại siêu nhẹ chỉ 1.12kg, viên pin cực trâu 72Wh dùng liên tục nhiều giờ mà vẫn bền bỉ chuẩn quân đội.', 'LG', @cat_laptop_mong_nhe, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/msi-modern.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 5 125H', 125.00),
(@pid, 'RAM', '16GB LPDDR5X', 16.00),
(@pid, 'Storage', '512GB SSD NVMe Gen 4', 512.00),
(@pid, 'Screen', '14 inch WUXGA IPS 99% DCI-P3', 14.00);

-- 5.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Lenovo Yoga Slim 7 14IMH9 Core Ultra 7', 'lenovo-yoga-slim-7-14imh9-core-ultra-7', 33990000, 29990000, 10, 'Ultrabook vỏ nhôm cao cấp, 4 loa Dolby Atmos sống động và màn hình OLED sắc nét chuẩn màu điện ảnh.', 'Lenovo', @cat_laptop_mong_nhe, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lenovo-ideapad.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 7 155H', 155.00),
(@pid, 'RAM', '16GB LPDDR5X', 16.00),
(@pid, 'Storage', '1TB SSD NVMe', 1024.00),
(@pid, 'Screen', '14 inch WUXGA OLED Dolby Vision', 14.00);

-- ==============================================================================
-- 6. DANH MỤC: Macbook (5 sản phẩm)
-- ==============================================================================

-- 6.1
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MacBook Air 13 inch M2 16GB/256GB', 'macbook-air-13-m2-16gb-256gb', 24990000, 21990000, 20, 'Phiên bản nâng cấp sẵn 16GB RAM của MacBook Air M2, thiết kế vuông vức siêu mỏng nhẹ và thời lượng pin lên đến 18 giờ.', 'Apple', @cat_macbook, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/macneo2026.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Apple M2 8-Core CPU, 8-Core GPU', 2.00),
(@pid, 'RAM', '16GB Unified Memory', 16.00),
(@pid, 'Storage', '256GB SSD', 256.00),
(@pid, 'Screen', '13.6 inch Liquid Retina 500 nits', 13.60);

-- 6.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MacBook Air 13 inch M3 16GB/512GB', 'macbook-air-13-m3-16gb-512gb', 31990000, 28990000, 15, 'Chip Apple M3 tiến trình 3nm mạnh mẽ, hỗ trợ Wi-Fi 6E, xuất 2 màn hình ngoài khi gập máy và lưu trữ rộng rãi 512GB.', 'Apple', @cat_macbook, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/macneo2026.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Apple M3 8-Core CPU, 10-Core GPU', 3.00),
(@pid, 'RAM', '16GB Unified Memory', 16.00),
(@pid, 'Storage', '512GB SSD', 512.00),
(@pid, 'Screen', '13.6 inch Liquid Retina True Tone', 13.60);

-- 6.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MacBook Air 15 inch M3 16GB/256GB', 'macbook-air-15-m3-16gb-256gb', 34990000, 31490000, 12, 'Màn hình lớn 15.3 inch rộng rãi, hệ thống 6 loa sống động nhưng vẫn giữ độ mỏng ấn tượng chỉ 11.5mm.', 'Apple', @cat_macbook, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/macneo2026.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Apple M3 8-Core CPU, 10-Core GPU', 3.00),
(@pid, 'RAM', '16GB Unified Memory', 16.00),
(@pid, 'Storage', '256GB SSD', 256.00),
(@pid, 'Screen', '15.3 inch Liquid Retina 500 nits', 15.30);

-- 6.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MacBook Pro 14 inch M4 16GB/512GB', 'macbook-pro-14-m4-16gb-512gb', 41990000, 38990000, 10, 'Sức mạnh vượt trội từ chip Apple M4 mới nhất, màn hình Liquid Retina XDR 120Hz ProMotion và đầy đủ cổng HDMI, SDXC, Thunderbolt 4.', 'Apple', @cat_macbook, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/macneo2026.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Apple M4 10-Core CPU, 10-Core GPU', 4.00),
(@pid, 'RAM', '16GB Unified Memory', 16.00),
(@pid, 'Storage', '512GB SSD', 512.00),
(@pid, 'Screen', '14.2 inch Liquid Retina XDR 120Hz', 14.20);

-- 6.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MacBook Pro 14 inch M4 Pro 24GB/512GB', 'macbook-pro-14-m4-pro-24gb-512gb', 52990000, 49490000, 6, 'Dành cho lập trình viên và chuyên gia dựng phim 4K/8K với chip M4 Pro 12 nhân, RAM 24GB băng thông cực lớn và Thunderbolt 5.', 'Apple', @cat_macbook, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/macneo2026.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Apple M4 Pro 12-Core CPU, 16-Core GPU', 4.00),
(@pid, 'RAM', '24GB Unified Memory', 24.00),
(@pid, 'Storage', '512GB SSD', 512.00),
(@pid, 'Screen', '14.2 inch Liquid Retina XDR 120Hz', 14.20);

-- ==============================================================================
-- 7. DANH MỤC: CPU - Bộ vi xử lý (5 sản phẩm)
-- ==============================================================================

-- 7.1
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('CPU Intel Core i5-12400F (6 Nhân 12 Luồng)', 'cpu-intel-core-i5-12400f-box', 3490000, 2990000, 35, 'Bộ vi xử lý quốc dân cho dàn PC Gaming tầm trung với hiệu năng đơn nhân mạnh mẽ, mát mẻ và cực kỳ tiết kiệm chi phí.', 'Intel', @cat_cpu, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Socket', 'LGA 1700', 1700.00),
(@pid, 'Số nhân / luồng', '6 nhân / 12 luồng', 6.00),
(@pid, 'Xung nhịp tối đa', '4.4 GHz', 4.40),
(@pid, 'Bộ nhớ đệm', '18MB Intel Smart Cache', 18.00);

-- 7.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('CPU Intel Core i5-14600K (14 Nhân 20 Luồng)', 'cpu-intel-core-i5-14600k-box', 8290000, 7490000, 20, 'Vi xử lý thế hệ 14 hỗ trợ ép xung, hiệu năng đa nhân vượt trội cho cả gaming lẫn render video chuyên nghiệp.', 'Intel', @cat_cpu, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Socket', 'LGA 1700', 1700.00),
(@pid, 'Số nhân / luồng', '14 nhân (6P + 8E) / 20 luồng', 14.00),
(@pid, 'Xung nhịp tối đa', '5.3 GHz', 5.30),
(@pid, 'Bộ nhớ đệm', '24MB Intel Smart Cache', 24.00);

-- 7.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('CPU Intel Core i7-14700K (20 Nhân 28 Luồng)', 'cpu-intel-core-i7-14700k-box', 11490000, 10290000, 15, 'Sức mạnh 20 nhân 28 luồng hàng đầu phân khúc cao cấp, đáp ứng xuất sắc các tác vụ nặng như 3D, AI và livestream.', 'Intel', @cat_cpu, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Socket', 'LGA 1700', 1700.00),
(@pid, 'Số nhân / luồng', '20 nhân (8P + 12E) / 28 luồng', 20.00),
(@pid, 'Xung nhịp tối đa', '5.6 GHz', 5.60),
(@pid, 'Bộ nhớ đệm', '33MB Intel Smart Cache', 33.00);

-- 7.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('CPU AMD Ryzen 5 7500F (AM5, 6 Nhân 12 Luồng)', 'cpu-amd-ryzen-5-7500f-am5', 4390000, 3890000, 30, 'Lựa chọn tối ưu hiệu năng/giá thành trên nền tảng AM5 DDR5 mới, chiến game cực mượt với xung nhịp lên tới 5.0 GHz.', 'AMD', @cat_cpu, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Socket', 'AM5', 5.00),
(@pid, 'Số nhân / luồng', '6 nhân / 12 luồng', 6.00),
(@pid, 'Xung nhịp tối đa', '5.0 GHz', 5.00),
(@pid, 'Bộ nhớ đệm', '32MB L3 Cache', 32.00);

-- 7.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('CPU AMD Ryzen 7 7800X3D (3D V-Cache)', 'cpu-amd-ryzen-7-7800x3d-am5', 11990000, 10890000, 12, 'Ông vua CPU Gaming nhờ công nghệ 3D V-Cache dung lượng 96MB L3 giúp đẩy khung hình FPS lên mức tối đa.', 'AMD', @cat_cpu, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Socket', 'AM5', 5.00),
(@pid, 'Số nhân / luồng', '8 nhân / 16 luồng', 8.00),
(@pid, 'Xung nhịp tối đa', '5.0 GHz', 5.00),
(@pid, 'Bộ nhớ đệm', '96MB 3D V-Cache', 96.00);

-- ==============================================================================
-- 8. DANH MỤC: RAM máy tính (5 sản phẩm)
-- ==============================================================================

-- 8.1
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('RAM Laptop Crucial 8GB DDR4 3200MHz SODIMM', 'ram-laptop-crucial-8gb-ddr4-3200mhz', 590000, 490000, 50, 'Thanh RAM nâng cấp chính hãng Crucial giúp laptop văn phòng và học tập đa nhiệm mượt mà hơn tức thì.', 'Crucial', @cat_ram, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '8GB (1x8GB)', 8.00),
(@pid, 'Chuẩn RAM', 'DDR4 SODIMM (Laptop)', 4.00),
(@pid, 'Tốc độ Bus', '3200MHz', 3200.00),
(@pid, 'Điện áp', '1.2V', 1.20);

-- 8.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('RAM Laptop Kingston Fury Impact 16GB DDR5 5600MHz', 'ram-laptop-kingston-fury-16gb-ddr5-5600mhz', 1690000, 1450000, 40, 'RAM DDR5 hiệu năng cao dành cho laptop Gaming và Workstation thế hệ mới với tính năng Plug N Play tự động nhận bus cao.', 'Kingston', @cat_ram, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '16GB (1x16GB)', 16.00),
(@pid, 'Chuẩn RAM', 'DDR5 SODIMM (Laptop)', 5.00),
(@pid, 'Tốc độ Bus', '5600MHz', 5600.00),
(@pid, 'Độ trễ', 'CL40', 40.00);

-- 8.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('RAM PC Corsair Vengeance LPX 16GB (2x8GB) DDR4 3200MHz', 'ram-pc-corsair-vengeance-lpx-16gb-ddr4-3200', 1290000, 1090000, 35, 'Kit RAM Dual Channel tản nhiệt nhôm thấp tương thích mọi tản nhiệt khí, ổn định vượt trội với Intel XMP 2.0.', 'Corsair', @cat_ram, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '16GB (2x8GB)', 16.00),
(@pid, 'Chuẩn RAM', 'DDR4 DIMM (PC)', 4.00),
(@pid, 'Tốc độ Bus', '3200MHz', 3200.00),
(@pid, 'Độ trễ', 'CL16', 16.00);

-- 8.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('RAM PC G.Skill Trident Z5 RGB 32GB (2x16GB) DDR5 6000MHz', 'ram-pc-gskill-trident-z5-rgb-32gb-ddr5-6000', 3490000, 3150000, 22, 'Thiết kế tản nhiệt nhôm phay xước kèm dải LED RGB cực đẹp, tốc độ 6000MHz tối ưu cho cả Intel XMP 3.0 và AMD EXPO.', 'G.Skill', @cat_ram, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '32GB (2x16GB)', 32.00),
(@pid, 'Chuẩn RAM', 'DDR5 DIMM (PC)', 5.00),
(@pid, 'Tốc độ Bus', '6000MHz', 6000.00),
(@pid, 'Độ trễ', 'CL30', 30.00);

-- 8.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('RAM PC Kingston Fury Beast 32GB (2x16GB) DDR5 5600MHz', 'ram-pc-kingston-fury-beast-32gb-ddr5-5600', 2990000, 2690000, 28, 'Bộ RAM DDR5 32GB bền bỉ từ Kingston, trang bị tính năng On-Die ECC giúp tăng độ ổn định khi làm việc và chơi game lâu dài.', 'Kingston', @cat_ram, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '32GB (2x16GB)', 32.00),
(@pid, 'Chuẩn RAM', 'DDR5 DIMM (PC)', 5.00),
(@pid, 'Tốc độ Bus', '5600MHz', 5600.00),
(@pid, 'Độ trễ', 'CL36', 36.00);

-- ==============================================================================
-- 9. DANH MỤC: Ổ cứng SSD (5 sản phẩm)
-- ==============================================================================

-- 9.1
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Ổ cứng SSD Samsung 990 PRO 1TB M.2 NVMe PCIe Gen4', 'ssd-samsung-990-pro-1tb-nvme-gen4', 3290000, 2890000, 25, 'SSD đầu bảng của Samsung với tốc độ đọc lên tới 7450 MB/s, tối ưu cho dựng phim 4K, gaming nặng và PS5.', 'Samsung', @cat_ssd, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '1TB', 1024.00),
(@pid, 'Chuẩn giao tiếp', 'M.2 2280 PCIe Gen 4.0 x4 NVMe', 4.00),
(@pid, 'Tốc độ đọc', '7450 MB/s', 7450.00),
(@pid, 'Tốc độ ghi', '6900 MB/s', 6900.00);

-- 9.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Ổ cứng SSD Kingston NV2 500GB M.2 PCIe Gen4', 'ssd-kingston-nv2-500gb-nvme-gen4', 1090000, 890000, 60, 'Giải pháp nâng cấp tốc độ cao giá rẻ, tiết kiệm điện năng và tỏa nhiệt thấp cho laptop và PC văn phòng.', 'Kingston', @cat_ssd, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '500GB', 500.00),
(@pid, 'Chuẩn giao tiếp', 'M.2 2280 PCIe Gen 4.0 x4 NVMe', 4.00),
(@pid, 'Tốc độ đọc', '3500 MB/s', 3500.00),
(@pid, 'Tốc độ ghi', '2100 MB/s', 2100.00);

-- 9.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Ổ cứng SSD WD Black SN850X 1TB NVMe Gen4', 'ssd-wd-black-sn850x-1tb-nvme-gen4', 2990000, 2650000, 20, 'SSD chuyên game dòng WD Black hỗ trợ Game Mode 2.0 giúp rút ngắn thời gian load màn chơi xuống mức thấp nhất.', 'Western Digital', @cat_ssd, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '1TB', 1024.00),
(@pid, 'Chuẩn giao tiếp', 'M.2 2280 PCIe Gen 4.0 x4 NVMe', 4.00),
(@pid, 'Tốc độ đọc', '7300 MB/s', 7300.00),
(@pid, 'Tốc độ ghi', '6300 MB/s', 6300.00);

-- 9.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Ổ cứng SSD Crucial P3 Plus 1TB M.2 NVMe Gen4', 'ssd-crucial-p3-plus-1tb-nvme-gen4', 1990000, 1690000, 35, 'Dung lượng 1TB rộng rãi sử dụng chip nhớ Micron 3D NAND chất lượng cao, cân bằng hoàn hảo giữa giá và tốc độ.', 'Crucial', @cat_ssd, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '1TB', 1024.00),
(@pid, 'Chuẩn giao tiếp', 'M.2 2280 PCIe Gen 4.0 x4 NVMe', 4.00),
(@pid, 'Tốc độ đọc', '5000 MB/s', 5000.00),
(@pid, 'Tốc độ ghi', '3600 MB/s', 3600.00);

-- 9.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Ổ cứng SSD Lexar NM790 2TB M.2 NVMe Gen4', 'ssd-lexar-nm790-2tb-nvme-gen4', 4490000, 3990000, 15, 'Không gian lưu trữ khổng lồ 2TB với tốc độ đọc 7400 MB/s, lý tưởng cho thư viện game AAA và dự án video lớn.', 'Lexar', @cat_ssd, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/pc88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '2TB', 2048.00),
(@pid, 'Chuẩn giao tiếp', 'M.2 2280 PCIe Gen 4.0 x4 NVMe', 4.00),
(@pid, 'Tốc độ đọc', '7400 MB/s', 7400.00),
(@pid, 'Tốc độ ghi', '6500 MB/s', 6500.00);

-- ==============================================================================
-- 10. DANH MỤC: Chuột máy tính (5 sản phẩm)
-- ==============================================================================

-- 10.1
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Chuột không dây Logitech MX Master 3S', 'chuot-khong-day-logitech-mx-master-3s', 2790000, 2390000, 25, 'Chuột văn phòng và sáng tạo số 1 thế giới với con lăn MagSpeed siêu nhanh, nút bấm Silent êm ái và cảm biến 8000 DPI chạy trên mặt kính.', 'Logitech', @cat_chuot, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/chuot-s88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Kết nối', 'Bluetooth / Logi Bolt USB (3 thiết bị)', 3.00),
(@pid, 'DPI', '8000 DPI Darkfield', 8000.00),
(@pid, 'Pin', 'Sạc USB-C, dùng tới 70 ngày', 70.00),
(@pid, 'Trọng lượng', '141g', 141.00);

-- 10.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Chuột Gaming Logitech G Pro X Superlight 2', 'chuot-gaming-logitech-g-pro-x-superlight-2', 3990000, 3490000, 18, 'Chuột eSports siêu nhẹ chỉ 60g, trang bị cảm biến HERO 2 32000 DPI và switch quang cơ Lightforce tốc độ cực nhanh.', 'Logitech', @cat_chuot, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/chuot-s88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Kết nối', 'LIGHTSPEED Wireless 2.4GHz / USB-C', 2.40),
(@pid, 'DPI', '32000 DPI HERO 2', 32000.00),
(@pid, 'Polling Rate', '4000Hz', 4000.00),
(@pid, 'Trọng lượng', '60g', 60.00);

-- 10.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Chuột Gaming Razer DeathAdder V3 Pro Wireless', 'chuot-gaming-razer-deathadder-v3-pro', 3690000, 3190000, 16, 'Form công thái học huyền thoại được tinh chỉnh siêu nhẹ 63g, mắt đọc Focus Pro 30K chính xác tuyệt đối.', 'Razer', @cat_chuot, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/chuothpz3700.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Kết nối', 'Razer HyperSpeed Wireless / USB-C', 2.40),
(@pid, 'DPI', '30000 DPI Focus Pro', 30000.00),
(@pid, 'Switch', 'Razer Optical Gen-3 (90 triệu lần nhấn)', 90.00),
(@pid, 'Trọng lượng', '63g', 63.00);

-- 10.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Chuột không dây Logitech M650 Silent', 'chuot-khong-day-logitech-m650-silent', 790000, 649000, 45, 'Công nghệ SilentTouch giảm 90% tiếng ồn click, cuộn thông minh SmartWheel và thời lượng pin AA lên đến 24 tháng.', 'Logitech', @cat_chuot, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/chuothpz3700.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Kết nối', 'Bluetooth / Logi Bolt USB', 2.40),
(@pid, 'DPI', '4000 DPI', 4000.00),
(@pid, 'Pin', '1 viên pin AA (lên đến 24 tháng)', 24.00),
(@pid, 'Trọng lượng', '101.2g', 101.20);

-- 10.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Chuột Gaming DareU EM908 RGB', 'chuot-gaming-dareu-em908-rgb', 450000, 329000, 50, 'Chuột gaming giá rẻ có dải LED RGB vòng quanh thân cực bắt mắt, cảm biến quang học nhạy và dây dù chống rối.', 'DareU', @cat_chuot, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/chuot-s88.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Kết nối', 'Có dây USB 1.8m', 1.80),
(@pid, 'DPI', '6000 DPI', 6000.00),
(@pid, 'Đèn LED', 'RGB 16.8 triệu màu', 16.80),
(@pid, 'Trọng lượng', '85g', 85.00);

-- ==============================================================================
-- 11. DANH MỤC: Bàn phím cơ (5 sản phẩm)
-- ==============================================================================

-- 11.1
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Bàn phím cơ Keychron K2 Pro QMK/VIA Wireless', 'ban-phim-co-keychron-k2-pro-qmk-via', 2690000, 2390000, 20, 'Bàn phím cơ layout 75% hỗ trợ lập trình phím QMK/VIA, keycap PBT Double-shot bền bỉ và tương thích hoàn hảo cả macOS lẫn Windows.', 'Keychron', @cat_ban_phim, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/honeywell-moxie.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Layout', '75% (84 phím)', 84.00),
(@pid, 'Kết nối', 'Bluetooth 5.1 / USB-C', 5.10),
(@pid, 'Hotswap', 'Có (Hỗ trợ 3-pin & 5-pin)', 5.00),
(@pid, 'Pin', '4000mAh', 4000.00);

-- 11.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Bàn phím cơ AULA F75 3 Mode Gasket Mount', 'ban-phim-co-aula-f75-3-mode-gasket', 1290000, 1090000, 40, 'Bàn phím cơ quốc dân với cấu trúc Gasket Mount 5 lớp tiêu âm cho âm gõ trầm ấm cực đã tai, kèm núm xoay âm lượng tiện dụng.', 'AULA', @cat_ban_phim, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/honeywell-moxie.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Layout', '75% (80 phím + Núm xoay)', 80.00),
(@pid, 'Kết nối', '3 Mode: 2.4GHz / Bluetooth / USB-C', 3.00),
(@pid, 'Switch', 'Leobog Reaper Linear (Pre-lubed)', 45.00),
(@pid, 'Pin', '4000mAh', 4000.00);

-- 11.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Bàn phím cơ Akko 5075B Plus Shine-Through RGB', 'ban-phim-co-akko-5075b-plus-rgb', 2190000, 1890000, 25, 'Thiết kế trẻ trung, đèn LED RGB xuyên thấu rực rỡ, switch Akko V3 Cream Yellow mượt mà và hỗ trợ Hotswap.', 'Akko', @cat_ban_phim, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/honeywell-moxie.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Layout', '75% (82 phím + Núm xoay)', 82.00),
(@pid, 'Kết nối', '3 Mode: 2.4GHz / Bluetooth 5.0 / USB-C', 3.00),
(@pid, 'Switch', 'Akko V3 Cream Yellow Pro', 50.00),
(@pid, 'Pin', '3000mAh', 3000.00);

-- 11.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Bàn phím cơ Logitech G Pro X TKL Lightspeed', 'ban-phim-co-logitech-g-pro-x-tkl-lightspeed', 4990000, 4490000, 12, 'Bàn phím cơ không dây chuẩn thi đấu eSports, độ trễ cực thấp Lightspeed, đi kèm hộp đựng cao cấp tiện mang đi.', 'Logitech', @cat_ban_phim, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/honeywell-moxie.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Layout', 'TKL (87 phím)', 87.00),
(@pid, 'Kết nối', 'LIGHTSPEED Wireless / Bluetooth / USB-C', 3.00),
(@pid, 'Switch', 'GX Brown Tactile', 50.00),
(@pid, 'Keycap', 'PBT Double-shot xuyên LED', 1.00);

-- 11.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Bàn phím cơ DareU EK87 Pro 3 Mode Wireless', 'ban-phim-co-dareu-ek87-pro-3-mode', 990000, 790000, 45, 'Bàn phím cơ TKL không dây giá mềm, trang bị foam tiêu âm, LED RGB đa chế độ và switch DareU Dream êm ái.', 'DareU', @cat_ban_phim, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/honeywell-moxie.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Layout', 'TKL (87 phím)', 87.00),
(@pid, 'Kết nối', '3 Mode: 2.4GHz / Bluetooth / USB-C', 3.00),
(@pid, 'Switch', 'DareU Dream Linear', 40.00),
(@pid, 'Pin', '4000mAh', 4000.00);

COMMIT;
