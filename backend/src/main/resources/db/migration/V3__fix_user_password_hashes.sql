-- ==============================================================================
-- Flyway Migration V3__fix_user_password_hashes.sql
-- Update password_hash for seeded users to valid BCrypt hash of '12345678'
-- ==============================================================================

UPDATE NguoiDung
SET matKhau = '$2a$10$eTceTDTNxeMdeK7NOHlF3OdpWknUoVf7FaFJwjHSv78SVzVep8ncC'
WHERE email IN ('admin@laptop88.vn', 'khachhang@gmail.com');

-- Ensure carts exist for initial users
INSERT IGNORE INTO GioHang (maKH) VALUES (1), (2);