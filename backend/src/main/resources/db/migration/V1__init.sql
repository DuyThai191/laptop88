-- ==============================================================================
-- Flyway Migration V1__init.sql: Cơ sở dữ liệu Laptop88
-- Chuẩn hóa 100% theo sơ đồ ERD Báo cáo gồm đúng 15 bảng
-- ==============================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Bảng DanhMucCha
CREATE TABLE DanhMucCha (
  maDMCha  BIGINT AUTO_INCREMENT PRIMARY KEY,
  tenDMCha VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Bảng DanhMucCon
CREATE TABLE DanhMucCon (
  maDMCon  BIGINT AUTO_INCREMENT PRIMARY KEY,
  tenDMCon VARCHAR(100) NOT NULL,
  maDMCha  BIGINT NOT NULL,
  CONSTRAINT fk_dmc_dmcha FOREIGN KEY (maDMCha) REFERENCES DanhMucCha(maDMCha) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Bảng SanPham
CREATE TABLE SanPham (
  maSanPham        BIGINT AUTO_INCREMENT PRIMARY KEY,
  tenSanPham       VARCHAR(255) NOT NULL,
  slug             VARCHAR(255) NOT NULL UNIQUE,
  giaGoc           DECIMAL(12,0) NOT NULL CHECK (giaGoc >= 0),
  giaBan           DECIMAL(12,0) NOT NULL CHECK (giaBan >= 0),
  soLuongCo        INT NOT NULL DEFAULT 0 CHECK (soLuongCo >= 0),
  gioiThieuSanPham TEXT,
  thuongHieu       VARCHAR(100) NOT NULL,
  maDMCon          BIGINT NOT NULL,
  trangThaiSP      VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sp_dmcon FOREIGN KEY (maDMCon) REFERENCES DanhMucCon(maDMCon),
  INDEX idx_sp_filter (trangThaiSP, maDMCon, thuongHieu, giaBan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Bảng Anh
CREATE TABLE Anh (
  maAnh       BIGINT AUTO_INCREMENT PRIMARY KEY,
  duongDanAnh VARCHAR(500) NOT NULL,
  maSanPham   BIGINT NOT NULL,
  CONSTRAINT fk_anh_sp FOREIGN KEY (maSanPham) REFERENCES SanPham(maSanPham) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Bảng MauSac
CREATE TABLE MauSac (
  maMau     BIGINT AUTO_INCREMENT PRIMARY KEY,
  tenMau    VARCHAR(50) NOT NULL,
  maSanPham BIGINT NOT NULL,
  UNIQUE (maSanPham, tenMau),
  CONSTRAINT fk_mausac_sp FOREIGN KEY (maSanPham) REFERENCES SanPham(maSanPham) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Bảng ThongSoKyThuat
CREATE TABLE ThongSoKyThuat (
  maThongSo    BIGINT AUTO_INCREMENT PRIMARY KEY,
  maSanPham    BIGINT NOT NULL,
  tenThongSo   VARCHAR(100) NOT NULL,
  giaTri       VARCHAR(255) NOT NULL,
  value_number DECIMAL(10,2),
  INDEX idx_tskt_sp (maSanPham),
  INDEX idx_tskt_filter (tenThongSo, value_number),
  CONSTRAINT fk_tskt_sp FOREIGN KEY (maSanPham) REFERENCES SanPham(maSanPham) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Bảng KhuyenMai
CREATE TABLE KhuyenMai (
  maKM             BIGINT AUTO_INCREMENT PRIMARY KEY,
  tenKM            VARCHAR(150) NOT NULL,
  discount_percent TINYINT NOT NULL DEFAULT 10 CHECK (discount_percent BETWEEN 1 AND 90),
  ngayBD           DATETIME NOT NULL,
  ngayKT           DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Bảng ChiTietKM
CREATE TABLE ChiTietKM (
  maKM      BIGINT NOT NULL,
  maSanPham BIGINT NOT NULL,
  PRIMARY KEY (maKM, maSanPham),
  CONSTRAINT fk_ctkm_km FOREIGN KEY (maKM) REFERENCES KhuyenMai(maKM) ON DELETE CASCADE,
  CONSTRAINT fk_ctkm_sp FOREIGN KEY (maSanPham) REFERENCES SanPham(maSanPham) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Bảng NguoiDung
CREATE TABLE NguoiDung (
  maKH        BIGINT AUTO_INCREMENT PRIMARY KEY,
  hoTen       VARCHAR(150) NOT NULL,
  soDT        VARCHAR(20),
  email       VARCHAR(255) NOT NULL UNIQUE,
  matKhau     VARCHAR(255) NOT NULL,
  trangThaiTK VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
  vaiTro      VARCHAR(20)  NOT NULL DEFAULT 'CUSTOMER',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Bảng GioHang
CREATE TABLE GioHang (
  maGH BIGINT AUTO_INCREMENT PRIMARY KEY,
  maKH BIGINT NOT NULL UNIQUE,
  CONSTRAINT fk_gh_kh FOREIGN KEY (maKH) REFERENCES NguoiDung(maKH) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Bảng ChiTietGH
CREATE TABLE ChiTietGH (
  maGH      BIGINT NOT NULL,
  maSanPham BIGINT NOT NULL,
  soLuong   INT NOT NULL CHECK (soLuong > 0),
  donGia    DECIMAL(12,0) NOT NULL,
  maMau     BIGINT,
  PRIMARY KEY (maGH, maSanPham),
  CONSTRAINT fk_ctgh_gh  FOREIGN KEY (maGH) REFERENCES GioHang(maGH) ON DELETE CASCADE,
  CONSTRAINT fk_ctgh_sp  FOREIGN KEY (maSanPham) REFERENCES SanPham(maSanPham),
  CONSTRAINT fk_ctgh_mau FOREIGN KEY (maMau) REFERENCES MauSac(maMau) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Bảng DonHang
CREATE TABLE DonHang (
  maDH        BIGINT AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(30) NOT NULL UNIQUE,
  thongTinKH  VARCHAR(500) NOT NULL,
  ghiChu      VARCHAR(500),
  ngayDatHang DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tongTien    DECIMAL(12,0) NOT NULL,
  trangThaiDH VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  maKH        BIGINT NOT NULL,
  CONSTRAINT fk_dh_kh FOREIGN KEY (maKH) REFERENCES NguoiDung(maKH),
  INDEX idx_dh_user   (maKH, ngayDatHang),
  INDEX idx_dh_status (trangThaiDH, ngayDatHang)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Bảng ChiTietDH
CREATE TABLE ChiTietDH (
  maDH         BIGINT NOT NULL,
  maSanPham    BIGINT NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  soLuong      INT NOT NULL CHECK (soLuong > 0),
  donGia       DECIMAL(12,0) NOT NULL,
  maMau        BIGINT,
  PRIMARY KEY (maDH, maSanPham),
  CONSTRAINT fk_ctdh_dh  FOREIGN KEY (maDH) REFERENCES DonHang(maDH) ON DELETE CASCADE,
  CONSTRAINT fk_ctdh_sp  FOREIGN KEY (maSanPham) REFERENCES SanPham(maSanPham),
  CONSTRAINT fk_ctdh_mau FOREIGN KEY (maMau) REFERENCES MauSac(maMau) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Bảng PhuongThucTT
CREATE TABLE PhuongThucTT (
  maPTTT      BIGINT AUTO_INCREMENT PRIMARY KEY,
  tenPTTT     VARCHAR(50) NOT NULL UNIQUE,
  moTa        VARCHAR(255),
  trangThaiPT VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Bảng GiaoDichThanhToan
CREATE TABLE GiaoDichThanhToan (
  maGD             BIGINT AUTO_INCREMENT PRIMARY KEY,
  soTien           DECIMAL(12,0) NOT NULL,
  trangThaiGD      VARCHAR(20) NOT NULL,
  maGiaoDichNgoai  VARCHAR(100) UNIQUE,
  thoiGianTT       DATETIME,
  maPTTT           BIGINT NOT NULL,
  maDH             BIGINT NOT NULL,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_gdtt_dh   FOREIGN KEY (maDH) REFERENCES DonHang(maDH),
  CONSTRAINT fk_gdtt_pttt FOREIGN KEY (maPTTT) REFERENCES PhuongThucTT(maPTTT)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
