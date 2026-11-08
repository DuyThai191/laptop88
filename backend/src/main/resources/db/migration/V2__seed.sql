-- ==============================================================================
-- Flyway Migration V2__seed.sql: Seed Initial Catalog & Products
-- Matching the real products and store structure from the wireframes
-- ==============================================================================

-- 1. Users
-- password hash for '12345678': $2a$10$wO7vK9f2zN2vM2... (BCrypt)
INSERT INTO users (id, full_name, phone, email, password_hash, status, role) VALUES
  (1, 'Quản Trị Viên Laptop88', '02471069999', 'admin@laptop88.vn', '$2a$10$7b37aWpC4j56B7g7h.B7U.7KqJ4kFw9Uv2h2m0P9j1k2l3m4n5o6p', 'ACTIVE', 'ADMIN'),
  (2, 'Khách Hàng Mẫu', '0987654321', 'khachhang@gmail.com', '$2a$10$7b37aWpC4j56B7g7h.B7U.7KqJ4kFw9Uv2h2m0P9j1k2l3m4n5o6p', 'ACTIVE', 'CUSTOMER');

-- 2. Parent Categories
INSERT INTO parent_categories (id, name) VALUES
  (1, 'Máy tính xách tay'),
  (2, 'Linh kiện PC'),
  (3, 'PC - Máy tính để bàn'),
  (4, 'Màn hình'),
  (5, 'Điện tử, điện lạnh'),
  (6, 'Phụ kiện máy tính'),
  (7, 'Phụ kiện điện thoại'),
  (8, 'Máy tính bảng');

-- 3. Categories
INSERT INTO categories (id, name, parent_category_id) VALUES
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

-- 4. Products (Exact products from wireframe)
INSERT INTO products (id, name, slug, original_price, price, stock, description, brand, category_id, status) VALUES
  (1, 'Dell 15 DC15250 53158LK', 'dell-15-dc15250-53158lk', 17990000, 16990000, 15, 'Laptop văn phòng Dell 15 màn hình lớn, chip Intel thế hệ mới bền bỉ.', 'Dell', 103, 'ACTIVE'),
  (2, 'HP 15-FD2050WM', 'hp-15-fd2050wm', 17990000, 16990000, 8, 'Laptop HP thiết kế thanh lịch, trang bị vi xử lý Intel Core Ultra 5 hiện đại.', 'HP', 103, 'ACTIVE'),
  (3, 'Lenovo IdeaPad Slim 3 16IAH8', 'lenovo-ideapad-slim-3-16iah8', 24990000, 17990000, 12, 'Laptop mỏng nhẹ màn hình 16 inch sắc nét, độ phân giải WUXGA cao cấp.', 'Lenovo', 105, 'ACTIVE'),
  (4, 'Lenovo LOQ 15IRH11E', 'lenovo-loq-15irh11e', 26990000, 25990000, 5, 'Laptop Gaming quốc dân, trang bị card đồ họa RTX 3050 chiến mượt mọi tựa game.', 'Lenovo', 102, 'ACTIVE'),
  (5, 'MSI Modern 15', 'msi-modern-15', 19990000, 18990000, 10, 'Thiết kế sang trọng, siêu nhẹ, cấu hình Core 5 120U cho sinh viên và nhân viên văn phòng.', 'MSI', 103, 'ACTIVE'),
  (6, 'Asus Vivobook 15 OLED', 'asus-vivobook-15-oled', 18490000, 15990000, 7, 'Màn hình OLED màu sắc rực rỡ, bảo vệ mắt, vi xử lý AMD Ryzen 5 mạnh mẽ.', 'Asus', 103, 'ACTIVE'),
  (7, 'Acer Nitro V 15', 'acer-nitro-v-15', 25490000, 21990000, 6, 'Chiến thần gaming thế hệ mới, tản nhiệt kép siêu mát, card đồ họa RTX 4050 6GB.', 'Acer', 102, 'ACTIVE');

-- 5. Product Images
INSERT INTO product_images (product_id, url) VALUES
  (1, '/images/products/dell-15.png'),
  (2, '/images/products/hp-15.png'),
  (3, '/images/products/lenovo-ideapad.png'),
  (4, '/images/products/lenovo-loq.png'),
  (5, '/images/products/msi-modern.png'),
  (6, '/images/products/asus-vivobook.png'),
  (7, '/images/products/acer-nitro.png');

-- 6. Product Colors
INSERT INTO product_colors (product_id, name) VALUES
  (1, 'Đen (Black)'),
  (2, 'Bạc (Silver)'),
  (3, 'Xám (Arctic Grey)'),
  (4, 'Xám bão (Storm Grey)'),
  (5, 'Đen cổ điển'),
  (6, 'Bạc ánh kim'),
  (7, 'Đen Obsidian');

-- 7. Product Specs (Name, Value, ValueNumber for filtering)
INSERT INTO product_specs (product_id, name, value, value_number) VALUES
  -- Dell 15
  (1, 'CPU', 'Intel Core i5-1334U', 1334),
  (1, 'RAM', '8GB DDR4', 8),
  (1, 'Storage', '512GB SSD NVMe', 512),
  (1, 'Screen', '15.6 inch Full HD', 15.6),
  -- HP 15
  (2, 'CPU', 'Intel Core Ultra 5 225U', 225),
  (2, 'RAM', '8GB DDR5', 8),
  (2, 'Storage', '512GB SSD', 512),
  (2, 'Screen', '15.6 inch Full HD', 15.6),
  -- Lenovo IdeaPad Slim 3
  (3, 'CPU', 'Intel Core 5 120', 120),
  (3, 'RAM', '16GB LPDDR5', 16),
  (3, 'Storage', '512GB SSD', 512),
  (3, 'Screen', '16 inch WUXGA (1920x1200)', 16.0),
  -- Lenovo LOQ
  (4, 'CPU', 'Intel Core i5-12450H', 12450),
  (4, 'RAM', '8GB DDR5', 8),
  (4, 'Storage', '512GB SSD', 512),
  (4, 'GPU', 'NVIDIA GeForce RTX 3050 6GB', 3050),
  (4, 'Screen', '15.6 inch FHD 144Hz', 15.6),
  -- MSI Modern 15
  (5, 'CPU', 'Intel Core 5 120U', 120),
  (5, 'RAM', '16GB DDR4', 16),
  (5, 'Storage', '512GB SSD', 512),
  (5, 'Screen', '15.6 inch Full HD', 15.6),
  -- Asus Vivobook
  (6, 'CPU', 'AMD Ryzen 5 7530U', 7530),
  (6, 'RAM', '16GB DDR4', 16),
  (6, 'Storage', '512GB SSD', 512),
  (6, 'Screen', '15.6 inch OLED Full HD', 15.6),
  -- Acer Nitro V 15
  (7, 'CPU', 'Intel Core i5-13420H', 13420),
  (7, 'RAM', '16GB DDR5', 16),
  (7, 'Storage', '512GB SSD', 512),
  (7, 'GPU', 'NVIDIA GeForce RTX 4050 6GB', 4050),
  (7, 'Screen', '15.6 inch 144Hz', 15.6);
