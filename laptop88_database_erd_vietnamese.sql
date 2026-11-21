-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: laptop88_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

CREATE DATABASE IF NOT EXISTS `laptop88_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `laptop88_db`;

--
-- Table structure for table `Anh`
--

DROP TABLE IF EXISTS `Anh`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Anh` (
  `maAnh` bigint NOT NULL AUTO_INCREMENT,
  `duongDanAnh` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `maSanPham` bigint NOT NULL,
  PRIMARY KEY (`maAnh`),
  KEY `fk_anh_sp` (`maSanPham`),
  CONSTRAINT `fk_anh_sp` FOREIGN KEY (`maSanPham`) REFERENCES `SanPham` (`maSanPham`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Anh`
--

LOCK TABLES `Anh` WRITE;
/*!40000 ALTER TABLE `Anh` DISABLE KEYS */;
INSERT INTO `Anh` VALUES (1,'/images/products/dell-15.svg',1),(2,'/images/products/hp-15.svg',2),(3,'/images/products/lenovo-ideapad.svg',3),(4,'/images/products/lenovo-loq.svg',4),(5,'/images/products/msi-modern.svg',5),(6,'/images/products/asus-vivobook.svg',6),(7,'/images/products/acer-nitro-v.jpg',7),(8,'/images/products/dell-15.svg',8),(9,'/images/products/dell-15.svg',9),(27,'/images/products/acer-nitro-v.jpg',10),(28,'/images/products/dell-15.svg',10),(29,'/images/products/hp-15.svg',10),(33,'/images/products/hp240rg10.png',11),(34,'/images/products/asusvivo14.png',12),(36,'/images/products/dell15dc15255.png',13),(37,'/images/products/chuothpz3700.png',14),(38,'/images/products/macneo2026.png',15);
/*!40000 ALTER TABLE `Anh` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ChiTietDH`
--

DROP TABLE IF EXISTS `ChiTietDH`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ChiTietDH` (
  `maDH` bigint NOT NULL,
  `maSanPham` bigint NOT NULL,
  `product_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `soLuong` int NOT NULL,
  `donGia` decimal(12,0) NOT NULL,
  `maMau` bigint DEFAULT NULL,
  PRIMARY KEY (`maDH`,`maSanPham`),
  KEY `fk_ctdh_sp` (`maSanPham`),
  KEY `fk_ctdh_mau` (`maMau`),
  CONSTRAINT `fk_ctdh_dh` FOREIGN KEY (`maDH`) REFERENCES `DonHang` (`maDH`) ON DELETE CASCADE,
  CONSTRAINT `fk_ctdh_mau` FOREIGN KEY (`maMau`) REFERENCES `MauSac` (`maMau`) ON DELETE SET NULL,
  CONSTRAINT `fk_ctdh_sp` FOREIGN KEY (`maSanPham`) REFERENCES `SanPham` (`maSanPham`),
  CONSTRAINT `ChiTietDH_chk_1` CHECK ((`soLuong` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ChiTietDH`
--

LOCK TABLES `ChiTietDH` WRITE;
/*!40000 ALTER TABLE `ChiTietDH` DISABLE KEYS */;
INSERT INTO `ChiTietDH` VALUES (6,12,'Asus Vivobook 14 X1404VA',1,15590000,NULL),(6,13,'Dell 15 DC15255 Ryzen 5 7530U',2,23990000,NULL);
/*!40000 ALTER TABLE `ChiTietDH` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ChiTietGH`
--

DROP TABLE IF EXISTS `ChiTietGH`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ChiTietGH` (
  `maGH` bigint NOT NULL,
  `maSanPham` bigint NOT NULL,
  `soLuong` int NOT NULL,
  `donGia` decimal(12,0) NOT NULL,
  `maMau` bigint DEFAULT NULL,
  PRIMARY KEY (`maGH`,`maSanPham`),
  KEY `fk_ctgh_sp` (`maSanPham`),
  KEY `fk_ctgh_mau` (`maMau`),
  CONSTRAINT `fk_ctgh_gh` FOREIGN KEY (`maGH`) REFERENCES `GioHang` (`maGH`) ON DELETE CASCADE,
  CONSTRAINT `fk_ctgh_mau` FOREIGN KEY (`maMau`) REFERENCES `MauSac` (`maMau`) ON DELETE SET NULL,
  CONSTRAINT `fk_ctgh_sp` FOREIGN KEY (`maSanPham`) REFERENCES `SanPham` (`maSanPham`),
  CONSTRAINT `ChiTietGH_chk_1` CHECK ((`soLuong` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ChiTietGH`
--

LOCK TABLES `ChiTietGH` WRITE;
/*!40000 ALTER TABLE `ChiTietGH` DISABLE KEYS */;
/*!40000 ALTER TABLE `ChiTietGH` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ChiTietKM`
--

DROP TABLE IF EXISTS `ChiTietKM`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ChiTietKM` (
  `maKM` bigint NOT NULL,
  `maSanPham` bigint NOT NULL,
  PRIMARY KEY (`maKM`,`maSanPham`),
  KEY `fk_ctkm_sp` (`maSanPham`),
  CONSTRAINT `fk_ctkm_km` FOREIGN KEY (`maKM`) REFERENCES `KhuyenMai` (`maKM`) ON DELETE CASCADE,
  CONSTRAINT `fk_ctkm_sp` FOREIGN KEY (`maSanPham`) REFERENCES `SanPham` (`maSanPham`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ChiTietKM`
--

LOCK TABLES `ChiTietKM` WRITE;
/*!40000 ALTER TABLE `ChiTietKM` DISABLE KEYS */;
INSERT INTO `ChiTietKM` VALUES (1,1),(1,3),(2,4),(1,5),(3,10),(4,13);
/*!40000 ALTER TABLE `ChiTietKM` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `CuocHoiThoai`
--

DROP TABLE IF EXISTS `CuocHoiThoai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `CuocHoiThoai` (
  `maCuocHoiThoai` bigint NOT NULL AUTO_INCREMENT,
  `maKH` bigint DEFAULT NULL,
  `tieuDe` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `trangThai` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `thoiGianTao` datetime DEFAULT NULL,
  `thoiGianCapNhat` datetime DEFAULT NULL,
  PRIMARY KEY (`maCuocHoiThoai`),
  KEY `ix_CuocHoiThoai_maKH` (`maKH`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `CuocHoiThoai`
--

LOCK TABLES `CuocHoiThoai` WRITE;
/*!40000 ALTER TABLE `CuocHoiThoai` DISABLE KEYS */;
INSERT INTO `CuocHoiThoai` VALUES (1,NULL,'Tư vấn laptop 18/11 00:55','ACTIVE','2026-11-18 00:55:03','2026-11-18 00:55:03'),(2,NULL,'Tư vấn laptop 18/11 00:57','ACTIVE','2026-11-18 00:57:14','2026-11-18 00:57:14'),(3,NULL,'Tư vấn laptop 18/11 01:10','ACTIVE','2026-11-18 01:10:27','2026-11-18 01:10:27');
/*!40000 ALTER TABLE `CuocHoiThoai` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `DanhMucCha`
--

DROP TABLE IF EXISTS `DanhMucCha`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `DanhMucCha` (
  `maDMCha` bigint NOT NULL AUTO_INCREMENT,
  `tenDMCha` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`maDMCha`),
  UNIQUE KEY `tenDMCha` (`tenDMCha`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `DanhMucCha`
--

LOCK TABLES `DanhMucCha` WRITE;
/*!40000 ALTER TABLE `DanhMucCha` DISABLE KEYS */;
INSERT INTO `DanhMucCha` VALUES (2,'Linh kiện PC'),(1,'Máy tính xách tay'),(7,'Phụ kiện điện thoại'),(6,'Phụ kiện máy tính');
/*!40000 ALTER TABLE `DanhMucCha` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `DanhMucCon`
--

DROP TABLE IF EXISTS `DanhMucCon`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `DanhMucCon` (
  `maDMCon` bigint NOT NULL AUTO_INCREMENT,
  `tenDMCon` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `maDMCha` bigint NOT NULL,
  PRIMARY KEY (`maDMCon`),
  KEY `fk_dmc_dmcha` (`maDMCha`),
  CONSTRAINT `fk_dmc_dmcha` FOREIGN KEY (`maDMCha`) REFERENCES `DanhMucCha` (`maDMCha`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=604 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `DanhMucCon`
--

LOCK TABLES `DanhMucCon` WRITE;
/*!40000 ALTER TABLE `DanhMucCon` DISABLE KEYS */;
INSERT INTO `DanhMucCon` VALUES (101,'Laptop Mới',1),(102,'Laptop Gaming',1),(103,'Laptop Văn phòng',1),(104,'Laptop Đồ họa',1),(105,'Laptop Mỏng nhẹ',1),(201,'CPU - Bộ vi xử lý',2),(202,'RAM máy tính',2),(203,'Ổ cứng SSD',2),(601,'Chuột máy tính',6),(602,'Bàn phím cơ',6),(603,'Macbook',1);
/*!40000 ALTER TABLE `DanhMucCon` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `DonHang`
--

DROP TABLE IF EXISTS `DonHang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `DonHang` (
  `maDH` bigint NOT NULL AUTO_INCREMENT,
  `code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `thongTinKH` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ghiChu` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ngayDatHang` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `tongTien` decimal(12,0) NOT NULL,
  `trangThaiDH` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `maKH` bigint NOT NULL,
  PRIMARY KEY (`maDH`),
  UNIQUE KEY `code` (`code`),
  KEY `idx_dh_user` (`maKH`,`ngayDatHang`),
  KEY `idx_dh_status` (`trangThaiDH`,`ngayDatHang`),
  CONSTRAINT `fk_dh_kh` FOREIGN KEY (`maKH`) REFERENCES `NguoiDung` (`maKH`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `DonHang`
--

LOCK TABLES `DonHang` WRITE;
/*!40000 ALTER TABLE `DonHang` DISABLE KEYS */;
INSERT INTO `DonHang` VALUES (6,'L88-20261118-0654','a - 0987654321 - 125 Trần Đại Nghĩa, Hai Bà Trưng, Hà Nội','test','2026-11-18 01:13:39',63570000,'COMPLETED',3);
/*!40000 ALTER TABLE `DonHang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `GiaoDichThanhToan`
--

DROP TABLE IF EXISTS `GiaoDichThanhToan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `GiaoDichThanhToan` (
  `maGD` bigint NOT NULL AUTO_INCREMENT,
  `soTien` decimal(12,0) NOT NULL,
  `trangThaiGD` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `maGiaoDichNgoai` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `thoiGianTT` datetime DEFAULT NULL,
  `maPTTT` bigint NOT NULL,
  `maDH` bigint NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`maGD`),
  UNIQUE KEY `maGiaoDichNgoai` (`maGiaoDichNgoai`),
  KEY `fk_gdtt_dh` (`maDH`),
  KEY `fk_gdtt_pttt` (`maPTTT`),
  CONSTRAINT `fk_gdtt_dh` FOREIGN KEY (`maDH`) REFERENCES `DonHang` (`maDH`),
  CONSTRAINT `fk_gdtt_pttt` FOREIGN KEY (`maPTTT`) REFERENCES `PhuongThucTT` (`maPTTT`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `GiaoDichThanhToan`
--

LOCK TABLES `GiaoDichThanhToan` WRITE;
/*!40000 ALTER TABLE `GiaoDichThanhToan` DISABLE KEYS */;
INSERT INTO `GiaoDichThanhToan` VALUES (4,63570000,'SUCCESS',NULL,'2026-11-18 01:24:51',1,6,'2026-11-18 01:13:39');
/*!40000 ALTER TABLE `GiaoDichThanhToan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `GioHang`
--

DROP TABLE IF EXISTS `GioHang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `GioHang` (
  `maGH` bigint NOT NULL AUTO_INCREMENT,
  `maKH` bigint NOT NULL,
  PRIMARY KEY (`maGH`),
  UNIQUE KEY `maKH` (`maKH`),
  CONSTRAINT `fk_gh_kh` FOREIGN KEY (`maKH`) REFERENCES `NguoiDung` (`maKH`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `GioHang`
--

LOCK TABLES `GioHang` WRITE;
/*!40000 ALTER TABLE `GioHang` DISABLE KEYS */;
INSERT INTO `GioHang` VALUES (1,1),(2,2),(3,3);
/*!40000 ALTER TABLE `GioHang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `KhuyenMai`
--

DROP TABLE IF EXISTS `KhuyenMai`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `KhuyenMai` (
  `maKM` bigint NOT NULL AUTO_INCREMENT,
  `tenKM` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `discount_percent` tinyint NOT NULL DEFAULT '10',
  `ngayBD` datetime NOT NULL,
  `ngayKT` datetime NOT NULL,
  PRIMARY KEY (`maKM`),
  CONSTRAINT `KhuyenMai_chk_1` CHECK ((`discount_percent` between 1 and 90))
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `KhuyenMai`
--

LOCK TABLES `KhuyenMai` WRITE;
/*!40000 ALTER TABLE `KhuyenMai` DISABLE KEYS */;
INSERT INTO `KhuyenMai` VALUES (1,'Tuần lễ Sinh viên - Chào tân sinh viên 2026',15,'2026-11-01 00:00:00','2026-11-30 23:59:59'),(2,'Siêu sale Lenovo LOQ Độc quyền',10,'2026-11-10 00:00:00','2026-12-15 23:59:59'),(3,'test',10,'2026-11-15 00:00:00','2026-11-30 23:59:00'),(4,'test',30,'2026-11-15 00:00:00','2026-11-30 23:59:00');
/*!40000 ALTER TABLE `KhuyenMai` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `MauSac`
--

DROP TABLE IF EXISTS `MauSac`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `MauSac` (
  `maMau` bigint NOT NULL AUTO_INCREMENT,
  `tenMau` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `maSanPham` bigint NOT NULL,
  PRIMARY KEY (`maMau`),
  UNIQUE KEY `maSanPham` (`maSanPham`,`tenMau`),
  CONSTRAINT `fk_mausac_sp` FOREIGN KEY (`maSanPham`) REFERENCES `SanPham` (`maSanPham`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `MauSac`
--

LOCK TABLES `MauSac` WRITE;
/*!40000 ALTER TABLE `MauSac` DISABLE KEYS */;
INSERT INTO `MauSac` VALUES (1,'Đen (Black)',1),(2,'Bạc (Silver)',2),(3,'Xám (Arctic Grey)',3),(4,'Xám bão (Storm Grey)',4),(5,'Đen cổ điển',5),(6,'Bạc ánh kim',6);
/*!40000 ALTER TABLE `MauSac` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `NguoiDung`
--

DROP TABLE IF EXISTS `NguoiDung`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `NguoiDung` (
  `maKH` bigint NOT NULL AUTO_INCREMENT,
  `hoTen` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `soDT` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `matKhau` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `trangThaiTK` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `vaiTro` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CUSTOMER',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`maKH`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `NguoiDung`
--

LOCK TABLES `NguoiDung` WRITE;
/*!40000 ALTER TABLE `NguoiDung` DISABLE KEYS */;
INSERT INTO `NguoiDung` VALUES (1,'Quản Trị Viên Laptop88','02471069999','admin@laptop88.vn','$2a$10$eTceTDTNxeMdeK7NOHlF3OdpWknUoVf7FaFJwjHSv78SVzVep8ncC','ACTIVE','ADMIN','2026-11-15 16:28:03'),(2,'Khách Hàng Mẫu','0987654321','khachhang@gmail.com','$2a$10$eTceTDTNxeMdeK7NOHlF3OdpWknUoVf7FaFJwjHSv78SVzVep8ncC','ACTIVE','CUSTOMER','2026-11-15 16:28:03'),(3,'a','0987654321','anguyen@gmail.com','$2a$10$sLKBl4u5TjU6JCFPRc9qQ.zhvAetXJtMzcVYWWEhLEZnfvkxCbis2','ACTIVE','CUSTOMER','2026-11-18 01:10:14');
/*!40000 ALTER TABLE `NguoiDung` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `PhuongThucTT`
--

DROP TABLE IF EXISTS `PhuongThucTT`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `PhuongThucTT` (
  `maPTTT` bigint NOT NULL AUTO_INCREMENT,
  `tenPTTT` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `moTa` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `trangThaiPT` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  PRIMARY KEY (`maPTTT`),
  UNIQUE KEY `tenPTTT` (`tenPTTT`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `PhuongThucTT`
--

LOCK TABLES `PhuongThucTT` WRITE;
/*!40000 ALTER TABLE `PhuongThucTT` DISABLE KEYS */;
INSERT INTO `PhuongThucTT` VALUES (1,'COD','Thanh toán tiền mặt khi nhận hàng tận nơi','ACTIVE'),(2,'VNPAY','Thanh toán trực tuyến qua Cổng VNPAY (ATM/QR/Visa)','ACTIVE');
/*!40000 ALTER TABLE `PhuongThucTT` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `SanPham`
--

DROP TABLE IF EXISTS `SanPham`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `SanPham` (
  `maSanPham` bigint NOT NULL AUTO_INCREMENT,
  `tenSanPham` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `giaGoc` decimal(12,0) NOT NULL,
  `giaBan` decimal(12,0) NOT NULL,
  `soLuongCo` int NOT NULL DEFAULT '0',
  `gioiThieuSanPham` text COLLATE utf8mb4_unicode_ci,
  `thuongHieu` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `maDMCon` bigint NOT NULL,
  `trangThaiSP` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`maSanPham`),
  UNIQUE KEY `slug` (`slug`),
  KEY `fk_sp_dmcon` (`maDMCon`),
  KEY `idx_sp_filter` (`trangThaiSP`,`maDMCon`,`thuongHieu`,`giaBan`),
  CONSTRAINT `fk_sp_dmcon` FOREIGN KEY (`maDMCon`) REFERENCES `DanhMucCon` (`maDMCon`),
  CONSTRAINT `SanPham_chk_1` CHECK ((`giaGoc` >= 0)),
  CONSTRAINT `SanPham_chk_2` CHECK ((`giaBan` >= 0)),
  CONSTRAINT `SanPham_chk_3` CHECK ((`soLuongCo` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `SanPham`
--

LOCK TABLES `SanPham` WRITE;
/*!40000 ALTER TABLE `SanPham` DISABLE KEYS */;
INSERT INTO `SanPham` VALUES (1,'Dell 15 DC15250 53158LK','dell-15-dc15250-53158lk',17990000,16990000,15,'Laptop văn phòng Dell 15 màn hình lớn 15.6 inch, chip Intel thế hệ mới bền bỉ, mượt mà.','Dell',103,'ACTIVE','2026-11-15 16:28:03','2026-11-15 16:28:03'),(2,'HP 15-FD2050WM','hp-15-fd2050wm',17990000,16990000,8,'Laptop HP thiết kế thanh lịch sang trọng, trang bị vi xử lý Intel Core Ultra 5 hiện đại.','HP',103,'ACTIVE','2026-11-15 16:28:03','2026-11-15 16:28:03'),(3,'Lenovo IdeaPad Slim 3 16IAH8','lenovo-ideapad-slim-3-16iah8',24990000,17990000,12,'Laptop mỏng nhẹ màn hình 16 inch sắc nét, độ phân giải WUXGA cao cấp cho học tập và đồ họa.','Lenovo',105,'ACTIVE','2026-11-15 16:28:03','2026-11-15 16:28:03'),(4,'Lenovo LOQ 15IRH11E','lenovo-loq-15irh11e',26990000,25990000,5,'Laptop Gaming quốc dân, trang bị card đồ họa RTX 3050 chiến mượt mọi tựa game AAA.','Lenovo',102,'ACTIVE','2026-11-15 16:28:03','2026-11-15 16:28:03'),(5,'MSI Modern 15','msi-modern-15',19990000,18990000,10,'Thiết kế sang trọng, siêu nhẹ, cấu hình Core 5 120U cho sinh viên và nhân viên văn phòng.','MSI',103,'ACTIVE','2026-11-15 16:28:03','2026-11-15 16:28:03'),(6,'Asus Vivobook 15 OLED','asus-vivobook-15-oled',18490000,15990000,8,'Màn hình OLED màu sắc rực rỡ chuẩn điện ảnh, bảo vệ mắt, vi xử lý AMD Ryzen 5 mạnh mẽ.','Asus',103,'ACTIVE','2026-11-15 16:28:03','2026-11-16 17:53:45'),(7,'Acer Nitro V 15','acer-nitro-v-15',25490000,21990000,6,'Chiến thần gaming thế hệ mới, tản nhiệt kép siêu mát, card đồ họa RTX 4050 6GB.','Acer',102,'ACTIVE','2026-11-15 16:28:03','2026-11-15 16:28:03'),(8,'a','a-18797',18000000,16500000,10,'','Dell',103,'HIDDEN','2026-11-15 23:40:19','2026-11-16 01:08:17'),(9,'q','q-93333',18000000,16500000,10,'','Dell',103,'HIDDEN','2026-11-16 00:54:53','2026-11-16 01:08:11'),(10,'q','q-46166',18000000,10000000,10,'','HP',103,'HIDDEN','2026-11-17 00:55:46','2026-11-17 00:55:46'),(11,'HP 240R G10 Core 5 120U','hp-240r-g10-core-5-120u-79341',29090000,21290000,20,'Laptop HP 240R G10 Core 5 120U (C3RU7AT) là lựa chọn lý tưởng dành cho học sinh, sinh viên và nhân viên văn phòng, kể cả những ai cần một thiết bị ổn định cho công việc thiết kế đồ họa cơ bản. Với hiệu năng mạnh mẽ từ chip Core 5 mới cùng thiết kế hiện đại, chiếc laptop này hứa hẹn mang lại trải nghiệm làm việc và học tập mượt mà, tối ưu. Đây thực sự là một người bạn đồng hành đáng tin cậy cho mọi nhu cầu.\nHiệu năng đa nhiệm ấn tượng\nHP 240R G10 được trang bị bộ vi xử lý Intel Core 5 Raptor Lake - 120U mạnh mẽ, với 10 nhân và 12 luồng, cho tốc độ cơ bản 1.40 GHz và có thể tăng tốc lên đến 5.00 GHz khi xử lý các tác vụ nặng. Điều này đảm bảo máy có đủ sức mạnh để chạy mượt mà các ứng dụng văn phòng, duyệt web, và xử lý tốt các phần mềm thiết kế đồ họa cơ bản như Photoshop, Illustrator mà không gặp trở ngại.\n\nKhả năng đồ họa được đảm nhiệm bởi card tích hợp - Intel UHD Graphics. Dù là card tích hợp, nó vẫn đáp ứng tốt nhu cầu xem video chất lượng cao, chỉnh sửa ảnh nhẹ nhàng và các tác vụ đồ họa không quá phức tạp, giúp hình ảnh hiển thị sắc nét và mượt mà.\n\nVới dung lượng RAM 16 GB DDR4 tốc độ Bus 3200 MHz (1 khe 16 GB và 1 khe trống), chiếc laptop này cho phép bạn mở nhiều ứng dụng cùng lúc, chuyển đổi giữa các tác vụ mà không lo giật lag. Nếu có nhu cầu cao hơn, bạn hoàn toàn có thể nâng cấp RAM lên đến 32 GB để tối ưu hóa hiệu suất, biến nó thành một công cụ mạnh mẽ hơn cho các dự án lớn.\n\nMáy còn sở hữu ổ cứng SSD PCIe M.2 512 GB (2280), mang lại tốc độ khởi động máy, mở ứng dụng và truy xuất dữ liệu cực nhanh. Khả năng nâng cấp lên đến 1 TB (2280) cũng là một điểm cộng lớn, giúp bạn lưu trữ thoải mái tài liệu, dự án và các phần mềm nặng.\n\nĐắm chìm trong từng khung hình: Màn hình sắc nét\nMàn hình 14 inch với độ phân giải Full HD (1920 x 1080) của HP 240R G10 mang đến không gian hiển thị rộng rãi và sắc nét, lý tưởng cho việc học tập, làm việc và giải trí. Tấm nền IPS đảm bảo góc nhìn rộng, giữ màu sắc và độ tương phản ổn định dù bạn nhìn từ nhiều vị trí khác nhau.\n\nĐặc biệt, công nghệ chống chói Anti Glare cùng độ sáng 300 nits giúp giảm thiểu ánh sáng phản chiếu, bảo vệ mắt và cho phép bạn làm việc hiệu quả ngay cả trong môi trường nhiều ánh sáng. Độ phủ màu 45% NTSC đủ dùng cho các tác vụ thiết kế đồ họa cơ bản, đảm bảo màu sắc hiển thị khá chính xác. Đây là một điểm mạnh lớn đối với laptop học tập - văn phòng và những người mới bắt đầu với thiết kế.\n\nÂm thanh sống động và tính năng tiện lợi\nTrải nghiệm âm thanh trên HP 240R G10 khá ấn tượng nhờ hệ thống Dual speakers và công nghệ Realtek High Definition Audio, mang lại chất âm rõ ràng, sống động cho các cuộc họp trực tuyến, nghe nhạc hay xem phim. Laptop HP này còn được trang bị HD webcam giúp bạn tự tin tham gia các buổi học online, họp trực tuyến với hình ảnh sắc nét.\n\nThiết kế thanh lịch, gọn nhẹ và an toàn\nVới độ dày chỉ 9.3 mm và khối lượng 1.402 kg, HP 240R G10 là một chiếc laptop vô cùng gọn nhẹ, dễ dàng mang theo bên mình mọi lúc mọi nơi. Chất liệu vỏ nhựa giúp máy có trọng lượng tối ưu, đồng thời vẫn đảm bảo sự chắc chắn trong quá trình sử dụng hàng ngày.\n\nBàn phím được thiết kế tối ưu cho việc gõ phím nhanh và thoải mái, dù không có đèn nền nhưng vẫn đủ dùng trong môi trường đủ sáng. Tính năng bảo mật với công tắc khóa camera là một điểm cộng, mang lại sự yên tâm cho người dùng về quyền riêng tư.\n\nKết nối linh hoạt, sẵn sàng mọi lúc\nHP 240R G10 cung cấp đầy đủ các cổng kết nối cần thiết cho công việc và học tập. Bao gồm 2 x USB 3.2, HDMI và đặc biệt là 1 x USB-C 3.2 Gen 2 đa năng. Ngoài ra, máy còn có jack tai nghe 3.5 mm tiện lợi.\n\nVề kết nối không dây, Wi-Fi 6 (802.11ax) mang lại tốc độ truy cập internet cực nhanh và ổn định, trong khi Bluetooth 5.4 đảm bảo kết nối liền mạch với các phụ kiện không dây khác. Pin 3 cell, 41.04 Wh cung cấp thời lượng sử dụng đủ dài cho một ngày làm việc hoặc học tập, giúp bạn yên tâm không phải lo lắng về việc sạc pin liên tục.\n\nHP 240R G10 Core 5 120U (C3RU7AT) là một chiếc laptop HP cơ bản cân bằng hoàn hảo giữa hiệu năng, thiết kế và các tính năng tiện ích, xứng đáng là lựa chọn hàng đầu cho học sinh, sinh viên và nhân viên văn phòng. Với bộ vi xử lý mạnh mẽ, RAM dồi dào, màn hình sắc nét và thiết kế gọn nhẹ, máy không chỉ đáp ứng tốt các tác vụ hàng ngày mà còn hỗ trợ hiệu quả cho công việc thiết kế đồ họa cơ bản.','HP',103,'ACTIVE','2026-11-17 22:38:00','2026-11-17 22:39:16'),(12,'Asus Vivobook 14 X1404VA','asus-vivobook-14-x1404va-79522',16490000,15590000,29,'','Asus',103,'ACTIVE','2026-11-17 22:48:00','2026-11-17 18:13:38'),(13,'Dell 15 DC15255 Ryzen 5 7530U','dell-15-dc15255-ryzen-5-7530u-34392',25690000,23990000,28,'Đặc điểm nổi bật\nThiết kế gọn nhẹ, phù hợp học tập và văn phòng: Máy nặng 1.65 kg, vỏ nhựa bền, dễ mang giữa nhà, lớp học và văn phòng, phù hợp học sinh, sinh viên và nhân viên văn phòng cần laptop 15.6 inch để làm báo cáo và duyệt nhiều tài liệu.\nHiệu năng ổn định cho đa nhiệm với Ryzen 5: AMD Ryzen 5 7530U 6 nhân 12 luồng mang lại khả năng mở nhiều ứng dụng học tập, trình duyệt và họp online ổn định trong phân khúc tầm trung.\nRAM 16 GB và SSD 512 GB phản hồi nhanh, lưu trữ linh hoạt: 16 GB DDR4-3200 giúp xử lý đa nhiệm mượt khi mở tài liệu, bảng tính và nhiều tab trình duyệt, đồng thời SSD M.2 NVMe PCIe 4.0 khởi động và mở ứng dụng nhanh, có thể thay SSD khác tối đa 1 TB khi cần thêm không gian; lưu ý theo thông số kỹ thuật dung lượng RAM tối đa là 16 GB.\nMàn hình 15.6 inch Full HD 120 Hz cho không gian làm việc rộng và mượt: Tấm nền WVA 120 Hz, chống chói và độ sáng 250 nits mang lại trải nghiệm cuộn trang, chuyển cửa sổ mượt hơn và dễ nhìn trong môi trường trong nhà, với độ phủ màu 45% NTSC phù hợp nhu cầu học tập, văn phòng và giải trí cơ bản.\nHọp trực tuyến và kết nối đa dạng: Trang bị HD webcam, micro/tai nghe combo và Realtek Audio cho nhu cầu học online, cùng hệ thống cổng USB-A, USB-C, HDMI 1.4 và khe SD giúp kết nối chuột, bàn phím, màn hình ngoài và thẻ nhớ thuận tiện; lưu ý bàn phím không có đèn nền và kết nối không dây bằng Wi‑Fi 5 và Bluetooth.\nPhần mềm bản quyền sẵn sàng và pin linh hoạt cho ngày học-làm: Cài sẵn Windows 11 Home cùng Office Home 2024 và Microsoft 365 Basic 1 năm để bắt đầu soạn thảo, bảng tính và thuyết trình hợp pháp, kết hợp pin 3-cell 41 Wh phù hợp dùng linh hoạt ngoài lớp học và văn phòng (thời lượng thực tế phụ thuộc cấu hình và thói quen sử dụng).','Dell',103,'ACTIVE','2026-11-17 22:57:14','2026-11-17 18:13:38'),(14,'Chuột không dây HP Z3700','chuot-khong-day-hp-z3700-19887',599000,69000,20,'','HP',601,'ACTIVE','2026-11-18 16:30:20','2026-11-18 16:30:20'),(15,'Macbook Neo 2026 - Chip A18 Pro - 6 core CPU | 5 core GPU | RAM 8GB | SSD 256GB |13 Inch Liquid Retina','macbook-neo-2026-chip-a18-pro-6-core-cpu-5-core-gpu-ram-8gb-ssd-256gb-13-inch-liquid-retina-69588',1990000,18290000,40,'Macbook Neo A18 Pro 256GB - Chiếc Macbook GIÁ RẺ - Hiệu năng ổn định - Màn hình Liquid Retina 13 inch\n \n\nMacbook Neo 256GB là lựa chọn phù hợp cho người dùng cần một chiếc laptop/máy tính xách tay gọn nhẹ, hiệu năng ổn định và thời lượng pin dài để phục vụ học tập, làm việc và giải trí cơ bản. Chiếc Macbook này được trang bị chip Apple A18 Pro, màn hình Liquid Retina sắc nét cùng thiết kế tối ưu cho tính di động. Cùng Laptop88 tìm hiểu chi tiết chiếc Macbook Neo ở nội dung dưới đây nhé!!!\n\n \n\n \n\n \n\n	\n \n\nMacbook Neo A18 Pro 256GB: Thiết kế mỏng nhẹ, tối ưu cho di chuyển\nVề thiết kế, MacBook Neo mang lại cảm giác khá quen thuộc khi có nhiều điểm tương đồng với dòng MacBook Air. Máy vẫn giữ được độ mỏng nhẹ đặc trưng, dễ dàng mang theo khi di chuyển và phù hợp với môi trường học tập hay làm việc linh hoạt.\n\nDù là phiên bản có giá “dễ chịu” hơn, nhưng độ hoàn thiện của máy vẫn được giữ ở mức cao, mang lại cảm giác chắc chắn khi cầm nắm. Điểm khác biệt đáng chú ý nằm ở phần màu sắc khi Apple mang đến nhiều tùy chọn trẻ trung hơn, giúp thiết bị trở nên nổi bật và bớt đi sự đơn điệu thường thấy trên các dòng laptop văn phòng.\n\n\n\n\n \n\n	\n \n\nHiệu năng ổn định với chip Apple A18 Pro\nMacBook Neo sử dụng chip A18 Pro cùng với 8GB RAM - một cấu hình không quá nổi bật nếu so với các laptop Windows cùng tầm giá. Tuy nhiên, trong thực tế sử dụng, máy vẫn xử lý tốt các tác vụ cơ bản như làm việc văn phòng, lướt web hay chỉnh sửa nội dung nhẹ.\n\n \n\n \n\n \n\nGPU 5 lõi hỗ trợ xử lý đồ họa ở mức cơ bản đến trung bình, đáp ứng tốt nhu cầu xem video độ phân giải cao, chỉnh sửa hình ảnh nhẹ hoặc làm việc với các ứng dụng văn phòng.\n\n \n\nNgoài ra, Neural Engine 16 lõi giúp tăng tốc các tác vụ liên quan đến xử lý hình ảnh và video. Băng thông bộ nhớ 60GB/s hỗ trợ truyền tải dữ liệu nhanh hơn, giúp hệ thống hoạt động mượt mà hơn khi đa nhiệm.\n\n \n\n	\n \n\nRAM 8GB và SSD 256GB đáp ứng nhu cầu phổ thông\nMacbook Neo A18 Pro được trang bị RAM 8GB, phù hợp với nhu cầu sử dụng cơ bản như làm việc văn phòng, học online, lướt web và sử dụng nhiều ứng dụng cùng lúc ở mức vừa phải.\n\n \n\n\n\n \n\nNgay cả khi mở nhiều tab trình duyệt hoặc chạy nhiều ứng dụng cùng lúc, thiết bị vẫn duy trì được độ mượt nhất định. Tuy nhiên, khi chuyển sang các tác vụ nặng hơn như chỉnh sửa video dài, thiết kế đồ họa hoặc đa nhiệm cường độ cao, máy có thể bắt đầu nóng lên và hiệu năng giảm dần.\n\n \n\nMàn hình Liquid Retina 13 inch hiển thị rõ nét\nMacbook A18 Pro 256GB được trang bị màn hình Liquid Retina 13 inch sử dụng tấm nền IPS với độ phân giải 2408 x 1506 pixel và mật độ điểm ảnh 219 ppi, mang lại khả năng hiển thị chi tiết rõ ràng, chữ và hình ảnh sắc nét trong quá trình sử dụng.\n\n \n\nĐộ sáng 500 nit giúp màn hình hiển thị ổn định trong nhiều điều kiện ánh sáng khác nhau, từ môi trường trong nhà đến nơi có ánh sáng mạnh. Màn hình hỗ trợ 1 tỷ màu và dải màu sRGB, giúp tái tạo màu sắc tương đối chính xác, phù hợp cho các nhu cầu như xem phim, chỉnh sửa hình ảnh cơ bản hoặc làm việc với nội dung hiển thị. Công nghệ IPS cũng giúp góc nhìn rộng, hạn chế tình trạng biến đổi màu khi nhìn từ các góc khác nhau.\n\n\n\n\n \n\nTrong trải nghiệm thực tế, việc xem phim, lướt web hay xử lý các nội dung cơ bản đều cho cảm giác khá “đã mắt”, đặc biệt là với những người không quá khắt khe về màu sắc. Tuy nhiên, do chỉ dừng ở chuẩn sRGB, màn hình này sẽ chưa thực sự phù hợp với các công việc yêu cầu độ chính xác màu cao như thiết kế đồ họa chuyên sâu.\n\n \n\n	\n \n\nKết nối hiện đại với Wi-Fi 6E và Bluetooth 6\nMacbook Neo A18 Pro 256GB hỗ trợ Wi-Fi 6E (802.11ax), mang lại tốc độ kết nối nhanh và ổn định hơn trong môi trường mạng hiện đại. Bluetooth 6 giúp kết nối tốt với các thiết bị ngoại vi như tai nghe, chuột và bàn phím không dây.\n\n \n\nBàn phím Magic Keyboard và trackpad chính xác\nMacbook Neo A18 Pro 256GB được trang bị Magic Keyboard với 78 hoặc 79 phím tùy phiên bản tiêu chuẩn. Bàn phím có hành trình phím ổn định, phù hợp cho việc nhập liệu trong thời gian dài.\n\n \n\n\n\n \n\nTrackpad Multi-Touch hỗ trợ thao tác chính xác và các cử chỉ điều khiển, giúp nâng cao trải nghiệm sử dụng mà không cần chuột rời.\n\n \n\n	\n \n\nHệ thống cổng kết nối đáp ứng nhu cầu cơ bản\nMacbook Neo A18 Pro 256GB được trang bị các cổng kết nối gồm:\n\n- 1 cổng USB-C hỗ trợ USB 3 (tốc độ lên đến 10Gb/s), sạc và DisplayPort\n\n- 1 cổng USB-C hỗ trợ USB 2 (tốc độ 480Mb/s)\n\n- Jack tai nghe 3.5 mm\n\nMáy hỗ trợ kết nối một màn hình ngoài độ phân giải tối đa 4K ở tần số 60Hz, đồng thời vẫn duy trì màn hình tích hợp.\n\n \n\nÂm thanh và camera phục vụ học tập, họp trực tuyến\nMacbook Neo A18 Pro 256GB được trang bị hệ thống hai loa, hỗ trợ âm thanh không gian Dolby Atmos khi phát nhạc hoặc video. Điều này giúp nâng cao trải nghiệm giải trí và xem nội dung.\n\n \n\nDãy hai micro tích hợp hỗ trợ thu âm rõ ràng, đi kèm các chế độ cải thiện giọng nói trong cuộc gọi. Camera FaceTime HD 1080p đáp ứng tốt nhu cầu học online và họp trực tuyến.\n\n \n\nThời lượng pin dài, đáp ứng cả ngày sử dụng\nVới dung lượng pin 36,5Wh, MacBook Neo cho thời gian trải nghiệm thực tế lên tới 12 tiếng sử dụng. Nhờ đó, thiết bị có thể đáp ứng tốt các tác vụ cơ bản như soạn thảo văn bản, lướt web, nghe nhạc… trong suốt một ngày làm việc.\n\nĐiều này là một điểm mạnh cho những người thường xuyên di chuyển, học tập hoặc làm việc bên ngoài, khi không cần phải phụ thuộc quá nhiều vào nguồn điện.\n\nMáy đi kèm bộ sạc USB-C 20W và cáp sạc USB-C dài 1,5 m, thuận tiện cho việc sử dụng và sạc pin.\n\n \n\n \n\n \n\nHệ điều hành macOS tối ưu trải nghiệm\nMacbook Neo A18 Pro 256GB được cài sẵn hệ điều hành macOS, mang lại giao diện thân thiện, khả năng tối ưu phần cứng tốt và hệ sinh thái ổn định. Người dùng có thể sử dụng các ứng dụng phục vụ công việc, học tập và giải trí một cách mượt mà.\n\n \n\nKết luận: Macbook Neo A18 Pro 256GB phù hợp với ai?\nMacBook Neo sẽ phù hợp với những người dùng có nhu cầu cơ bản như học sinh, sinh viên cần một thiết bị gọn nhẹ để học tập và giải trí, hoặc nhân viên văn phòng thường xuyên xử lý các công việc hàng ngày như soạn thảo văn bản, lướt web và trao đổi với khách hàng.\n\nBên cạnh đó, những người dùng phổ thông không yêu cầu hiệu năng cao cũng sẽ thấy chiếc máy này đáp ứng tốt trong trải nghiệm thực tế. Đặc biệt, với những ai đang sử dụng iPhone, MacBook Neo sẽ phát huy tối đa lợi thế nhờ khả năng đồng bộ và kết nối nhanh chóng trong hệ sinh thái Apple.','Apple',603,'ACTIVE','2026-11-18 17:11:10','2026-11-18 17:11:10');
/*!40000 ALTER TABLE `SanPham` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ThongSoKyThuat`
--

DROP TABLE IF EXISTS `ThongSoKyThuat`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ThongSoKyThuat` (
  `maThongSo` bigint NOT NULL AUTO_INCREMENT,
  `maSanPham` bigint NOT NULL,
  `tenThongSo` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `giaTri` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value_number` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`maThongSo`),
  KEY `idx_tskt_filter` (`tenThongSo`,`value_number`),
  KEY `idx_tskt_sp` (`maSanPham`),
  CONSTRAINT `fk_tskt_sp` FOREIGN KEY (`maSanPham`) REFERENCES `SanPham` (`maSanPham`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=121 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ThongSoKyThuat`
--

LOCK TABLES `ThongSoKyThuat` WRITE;
/*!40000 ALTER TABLE `ThongSoKyThuat` DISABLE KEYS */;
INSERT INTO `ThongSoKyThuat` VALUES (1,1,'CPU','Intel Core i5-1334U',1334.00),(2,1,'RAM','8GB DDR4',8.00),(3,1,'Storage','512GB SSD NVMe',512.00),(4,1,'Screen','15.6 inch Full HD',15.60),(5,2,'CPU','Intel Core Ultra 5 225U',225.00),(6,2,'RAM','8GB DDR5',8.00),(7,2,'Storage','512GB SSD',512.00),(8,2,'Screen','15.6 inch Full HD',15.60),(9,3,'CPU','Intel Core 5 120',120.00),(10,3,'RAM','16GB LPDDR5',16.00),(11,3,'Storage','512GB SSD',512.00),(12,3,'Screen','16 inch WUXGA (1920x1200)',16.00),(13,4,'CPU','Intel Core i5-12450H',12450.00),(14,4,'RAM','8GB DDR5',8.00),(15,4,'Storage','512GB SSD',512.00),(16,4,'GPU','NVIDIA GeForce RTX 3050 6GB',3050.00),(17,4,'Screen','15.6 inch FHD 144Hz',15.60),(18,5,'CPU','Intel Core 5 120U',120.00),(19,5,'RAM','16GB DDR4',16.00),(20,5,'Storage','512GB SSD',512.00),(21,5,'Screen','15.6 inch Full HD',15.60),(22,6,'CPU','AMD Ryzen 5 7530U',7530.00),(23,6,'RAM','16GB DDR4',16.00),(24,6,'Storage','512GB SSD',512.00),(25,6,'Screen','15.6 inch OLED Full HD',15.60),(26,7,'cpu','Intel Core i5-13420H',NULL),(27,7,'ram','16GB DDR5',NULL),(28,7,'storage','512GB SSD',NULL),(29,7,'gpu','NVIDIA GeForce RTX 4050 6GB',NULL),(30,7,'screen','15.6 inch 144Hz',NULL),(31,8,'cpu','Intel Core i5-1334U',NULL),(32,8,'ram','16GB DDR4',NULL),(33,8,'storage','512GB SSD NVMe',NULL),(34,8,'screen','15.6 inch FHD IPS',NULL),(35,8,'gpu','Intel Iris Xe',NULL),(36,9,'cpu','Intel Core i5-1334U',NULL),(37,9,'ram','16GB DDR4',NULL),(38,9,'storage','512GB SSD NVMe',NULL),(39,9,'screen','15.6 inch FHD IPS',NULL),(40,9,'gpu','Intel Iris Xe',NULL),(51,10,'cpu','Intel Core i5-1334U',NULL),(52,10,'ram','16GB DDR4',NULL),(53,10,'storage','512GB SSD NVMe',NULL),(54,10,'screen','15.6 inch FHD IPS',NULL),(55,10,'gpu','Intel Iris Xe',NULL),(56,10,'Ổ cứng','d',NULL),(57,10,'Card đồ họa','d',NULL),(58,10,'Màn hình','d',NULL),(59,10,'Pin','vip',NULL),(60,10,'Bàn phím','led',NULL),(61,11,'CPU','Intel Core 5 120U',NULL),(62,11,'RAM','16GB DDR4 3200MHz',NULL),(63,11,'Số nhân / luồng','10 nhân / 12 luồng',NULL),(65,11,'Khả năng nâng cấp RAM','Tối đa 32GB',NULL),(67,11,'Màn hình','14 inch IPS',NULL),(68,11,'Độ phân giải','1920 × 1080',NULL),(69,11,'Độ sáng','300 nits',NULL),(70,11,'Độ phủ màu','45% NTSC',NULL),(71,11,'Wi-Fi','Wi-Fi 6',NULL),(72,11,'Bluetooth','5.4',NULL),(73,11,'Cổng kết nối','USB-A, USB-C, HDMI, Audio 3.5mm',NULL),(74,11,'Pin','3 cell – 41.04Wh',NULL),(75,11,'Webcam','HD 720p',NULL),(76,11,'Hệ điều hành','Windows 11 Home SL',NULL),(77,11,'Trọng lượng','1.402kg',NULL),(78,11,'Chất liệu','Nhựa',NULL),(79,11,'Ổ cứng','512GB PCIe M.2',NULL),(80,11,'Card đồ họa','Intel UHD Graphics',NULL),(81,12,'CPU','Intel Core 3 100U',NULL),(82,12,'Số nhân / luồng','6 nhân / 8 luồng',NULL),(83,12,'GPU','Intel Graphics',NULL),(84,12,'RAM','8GB',NULL),(85,12,'SSD','256GB',NULL),(86,12,'Màn hình','14 inch',NULL),(87,12,'Độ phân giải','Full HD 1920 × 1080',NULL),(88,12,'Tấm nền','IPS-level',NULL),(89,12,'Webcam','HD',NULL),(90,12,'Kết nối','Wi-Fi, Bluetooth',NULL),(91,12,'Cổng kết nối','USB-A, USB-C, HDMI, Audio 3.5mm',NULL),(92,12,'Hệ điều hành','Windows 11',NULL),(93,12,'Pin','Li-ion',NULL),(94,12,'Trọng lượng','Khoảng 1.4kg',NULL),(95,12,'Chất liệu','Nhựa',NULL),(96,13,'CPU','AMD Ryzen 5 7530U',NULL),(97,13,'Số nhân / luồng','6 nhân / 12 luồng',NULL),(98,13,'Xung nhịp','2.0 – 4.5 GHz',NULL),(99,13,'GPU','AMD Radeon Graphics',NULL),(100,13,'RAM','16GB DDR4 3200MHz',NULL),(101,13,'SSD','512GB M.2 NVMe',NULL),(102,13,'Màn hình','15.6 inch WVA',NULL),(103,13,'Độ phân giải','1920 × 1080',NULL),(104,13,'Tần số quét','120Hz',NULL),(105,13,'Độ phủ màu','100% sRGB',NULL),(106,13,'Độ sáng','250 nits',NULL),(107,13,'Wi-Fi','Wi-Fi 5',NULL),(108,13,'Bluetooth','5.3',NULL),(109,13,'Cổng kết nối','USB-A, USB-C, HDMI, Audio 3.5mm, SD',NULL),(110,13,'Pin','41Wh',NULL),(111,13,'Webcam','HD',NULL),(112,13,'Hệ điều hành','Windows 11 Home SL',NULL),(113,13,'Trọng lượng','1.63kg',NULL),(114,13,'Chất liệu','Nhựa',NULL),(115,14,'Kiểu kết nối','Chuột không dây',NULL),(116,14,'Kết nối','2.4 GHz Wireless',NULL),(117,14,'Số nút bấm','3',NULL),(118,14,'Kích thước','101 x 60 x 25.3 mm',NULL),(119,14,'Trọng lượng','50g',NULL),(120,15,'CPU','Chip Apple A18 Pro  CPU 6 lõi với 2 lõi hiệu năng và 4 lõi tiết kiệm điện GPU 5 lõi Công nghệ dò tia tốc độ cao bằng phần cứng Neural Engine 16 lõi Băng thông bộ nhớ 60GB/s',NULL);
/*!40000 ALTER TABLE `ThongSoKyThuat` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `TinNhan`
--

DROP TABLE IF EXISTS `TinNhan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TinNhan` (
  `maTinNhan` bigint NOT NULL AUTO_INCREMENT,
  `maCuocHoiThoai` bigint NOT NULL,
  `vaiTro` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `noiDung` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `thoiGianGui` datetime DEFAULT NULL,
  PRIMARY KEY (`maTinNhan`),
  KEY `ix_TinNhan_maCuocHoiThoai` (`maCuocHoiThoai`),
  CONSTRAINT `TinNhan_ibfk_1` FOREIGN KEY (`maCuocHoiThoai`) REFERENCES `CuocHoiThoai` (`maCuocHoiThoai`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TinNhan`
--

LOCK TABLES `TinNhan` WRITE;
/*!40000 ALTER TABLE `TinNhan` DISABLE KEYS */;
INSERT INTO `TinNhan` VALUES (1,1,'user','hello','2026-11-18 00:55:03'),(2,1,'bot','Dạ, theo nhu cầu của quý khách, Laptop88 xin gợi ý 3 mẫu máy cấu hình chuẩn, giá tốt nhất hiện tại:','2026-11-18 00:55:06'),(3,1,'user','Laptop mỏng nhẹ văn phòng pin trâu','2026-11-18 00:55:28'),(4,1,'bot','Dạ, theo nhu cầu của quý khách, Laptop88 xin gợi ý 3 mẫu máy cấu hình chuẩn, giá tốt nhất hiện tại:','2026-11-18 00:55:29'),(5,1,'user','Tìm laptop học sinh sinh viên dưới 17 triệu','2026-11-18 00:55:38'),(6,1,'bot','Dạ, theo nhu cầu của quý khách, Laptop88 xin gợi ý 3 mẫu máy cấu hình chuẩn, giá tốt nhất hiện tại:','2026-11-18 00:55:40'),(7,2,'user','Tôi cần mua laptop Dell để học lập trình, ngân sách khoảng 20 triệu. Hãy tư vấn cho tôi.','2026-11-18 00:57:14'),(8,2,'bot','Dạ, theo nhu cầu của quý khách, Laptop88 xin gợi ý 1 mẫu máy cấu hình chuẩn, giá tốt nhất hiện tại:','2026-11-18 00:57:15'),(9,2,'user','tôi cần laptop gaming','2026-11-18 00:57:34'),(10,2,'bot','Dạ, theo nhu cầu của quý khách, Laptop88 xin gợi ý 3 mẫu máy cấu hình chuẩn, giá tốt nhất hiện tại:','2026-11-18 00:57:35'),(11,2,'user','tư vấn laptop gaming tầm 25 triệu','2026-11-18 01:03:29'),(12,2,'bot','Dạ, với nhu cầu chơi game mượt mà và làm đồ họa, Laptop88 xin tư vấn các dòng laptop Gaming chuyên dụng được trang bị card đồ họa rời NVIDIA GeForce RTX, màn hình tần số quét cao 144Hz và hệ thống tản nhiệt kép tối ưu chiến tốt mọi tựa game hiện nay:','2026-11-18 01:03:32'),(13,2,'user','cho tôi một số phụ kiện','2026-11-18 01:03:43'),(14,2,'bot','Dạ em là trợ lý tư vấn sản phẩm của Laptop88. Em chỉ có thể hỗ trợ quý khách các thông tin về sản phẩm, cấu hình kỹ thuật (CPU, RAM, GPU), giá bán laptop và chính sách bảo hành của cửa hàng. Quý khách vui lòng đặt câu hỏi liên quan đến nhu cầu tìm laptop để em hỗ trợ tốt nhất ạ!','2026-11-18 01:03:43'),(15,2,'user','cho tôi sản phẩm có chip i5','2026-11-18 01:04:16'),(16,2,'bot','Dạ em là trợ lý tư vấn sản phẩm của Laptop88. Em chỉ có thể hỗ trợ quý khách các thông tin về sản phẩm, cấu hình kỹ thuật (CPU, RAM, GPU), giá bán laptop và chính sách bảo hành của cửa hàng. Quý khách vui lòng đặt câu hỏi liên quan đến nhu cầu tìm laptop để em hỗ trợ tốt nhất ạ!','2026-11-18 01:04:16'),(17,2,'user','cho tôi sản phẩm có ram 8gb','2026-11-18 01:06:56'),(18,2,'bot','Dạ, theo nhu cầu của quý khách, Laptop88 xin gợi ý 3 mẫu máy cấu hình chuẩn, giá tốt nhất hiện tại:','2026-11-18 01:06:57'),(19,3,'user','Tìm laptop học sinh sinh viên dưới 17 triệu','2026-11-18 01:10:27'),(20,3,'bot','Dạ, với nhu cầu học tập và làm việc văn phòng, Laptop88 xin giới thiệu các mẫu máy thiết kế thanh lịch, mỏng nhẹ, pin bền bỉ, bàn phím gõ êm và vi xử lý thế hệ mới tiết kiệm điện năng:','2026-11-18 01:10:27'),(21,3,'user','Tư vấn laptop Gaming cấu hình khỏe tầm 25 triệu','2026-11-18 01:10:33'),(22,3,'bot','Dạ, với nhu cầu chơi game mượt mà và làm đồ họa, Laptop88 xin tư vấn các dòng laptop Gaming chuyên dụng được trang bị card đồ họa rời NVIDIA GeForce RTX, màn hình tần số quét cao 144Hz và hệ thống tản nhiệt kép tối ưu chiến tốt mọi tựa game hiện nay:','2026-11-18 01:10:33');
/*!40000 ALTER TABLE `TinNhan` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;

-- ==============================================================================
-- === SEED MORE PRODUCTS ===
-- Thêm 55 sản phẩm (5 sản phẩm / mỗi danh mục x 11 danh mục) vào SanPham, Anh, ThongSoKyThuat
-- ==============================================================================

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
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/dell-inspiron-14-5440-core-5-120u-2026.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core 5 120U (10 nhân, 12 luồng)', 120.00),
(@pid, 'RAM', '16GB DDR5 5200MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe PCIe Gen 4', 512.00),
(@pid, 'Screen', '14 inch FHD+ (1920x1200) IPS Anti-Glare', 14.00);

-- 1.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Asus Vivobook S 14 OLED S5406MA', 'asus-vivobook-s-14-oled-s5406ma-2026', 26990000, 23990000, 12, 'Thế hệ Vivobook S mới trang bị Intel Core Ultra 5 tích hợp NPU AI, màn hình Lumina OLED 100% DCI-P3 siêu rực rỡ.', 'Asus', @cat_laptop_moi, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/asus-vivobook-s-14-oled-s5406ma-2026.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 5 125H', 125.00),
(@pid, 'RAM', '16GB LPDDR5X Onboard', 16.00),
(@pid, 'Storage', '512GB SSD NVMe PCIe 4.0', 512.00),
(@pid, 'Screen', '14 inch OLED FHD+ 100% DCI-P3', 14.00);

-- 1.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('HP Pavilion 16-AF0053TU Core Ultra 5', 'hp-pavilion-16-af0053tu-core-ultra-5-2026', 23990000, 21490000, 15, 'HP Pavilion 16 thế hệ mới màn hình lớn tỉ lệ 16:10, bàn phím số tiện lợi, chip AI tiết kiệm điện.', 'HP', @cat_laptop_moi, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/hp-pavilion-16-af0053tu-core-ultra-5-2026.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 5 125U', 125.00),
(@pid, 'RAM', '16GB LPDDR5 6400MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe M.2', 512.00),
(@pid, 'Screen', '16 inch WUXGA (1920x1200) IPS', 16.00);

-- 1.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Lenovo IdeaPad Slim 5 14IMH9 OLED', 'lenovo-ideapad-slim-5-14imh9-oled-2026', 24490000, 21990000, 14, 'Laptop Lenovo thế hệ mới đạt chuẩn độ bền quân đội MIL-STD-810H, màn hình OLED 400 nits cùng chip Intel Core Ultra.', 'Lenovo', @cat_laptop_moi, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lenovo-ideapad-slim-5-14imh9-oled-2026.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 5 125H', 125.00),
(@pid, 'RAM', '16GB LPDDR5X 7467MHz', 16.00),
(@pid, 'Storage', '512GB SSD M.2 PCIe 4.0', 512.00),
(@pid, 'Screen', '14 inch WUXGA OLED 400 nits', 14.00);

-- 1.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Acer Aspire Lite 16 AL16-51P New 2026', 'acer-aspire-lite-16-al16-51p-2026', 15990000, 13990000, 25, 'Mẫu laptop mới giá tốt màn hình 16 inch rộng rãi, phù hợp học sinh sinh viên với RAM 16GB cài sẵn.', 'Acer', @cat_laptop_moi, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/acer-aspire-lite-16-al16-51p-2026.png', @pid);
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
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/asus-tuf-gaming-a15-fa507nvr-rtx-4060.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'AMD Ryzen 7 7435HS (8 nhân, 16 luồng)', 7435.00),
(@pid, 'RAM', '16GB DDR5 4800MHz', 16.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 4060 8GB GDDR6', 4060.00),
(@pid, 'Screen', '15.6 inch FHD IPS 144Hz 100% sRGB', 15.60);

-- 2.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Acer Predator Helios Neo 16 PHN16-72', 'acer-predator-helios-neo-16-phn16-72', 39990000, 35990000, 7, 'Laptop gaming cao cấp với tản nhiệt kim loại lỏng, màn hình 2K 165Hz chuẩn màu và CPU Intel Core i7 Gen 14.', 'Acer', @cat_laptop_gaming, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/acer-predator-helios-neo-16-phn16-72.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i7-14700HX', 14700.00),
(@pid, 'RAM', '16GB DDR5 5600MHz', 16.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 4060 8GB', 4060.00),
(@pid, 'Screen', '16 inch WQXGA (2560x1600) 165Hz', 16.00);

-- 2.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Lenovo Legion Slim 5 16AHP9 Ryzen 7', 'lenovo-legion-slim-5-16ahp9-ryzen-7', 36990000, 33490000, 9, 'Thiết kế tối giản nhưng mang sức mạnh khủng khiếp của dòng Legion, tản nhiệt Coldfront cực mát mẻ.', 'Lenovo', @cat_laptop_gaming, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lenovo-legion-slim-5-16ahp9-ryzen-7.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'AMD Ryzen 7 8845HS', 8845.00),
(@pid, 'RAM', '16GB DDR5 5600MHz', 16.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 4060 8GB', 4060.00),
(@pid, 'Screen', '16 inch WQXGA 165Hz 100% sRGB', 16.00);

-- 2.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MSI Katana 15 B13VEK Core i7 RTX 4050', 'msi-katana-15-b13vek-i7-rtx-4050', 28990000, 25490000, 11, 'Bàn phím RGB 4 vùng nổi bật, hệ thống tản nhiệt Cooler Boost 5 cùng hiệu năng mạnh mẽ từ Intel i7-13620H.', 'MSI', @cat_laptop_gaming, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/msi-katana-15-b13vek-i7-rtx-4050.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i7-13620H', 13620.00),
(@pid, 'RAM', '16GB DDR5 5200MHz', 16.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 4050 6GB', 4050.00),
(@pid, 'Screen', '15.6 inch FHD IPS 144Hz', 15.60);

-- 2.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('HP Victus 16-R0376TX Core i5 RTX 3050', 'hp-victus-16-r0376tx-i5-rtx-3050', 24490000, 20990000, 13, 'Laptop gaming màn hình lớn 16.1 inch với ngoại hình lịch sự, dễ dàng mang đi học và làm việc.', 'HP', @cat_laptop_gaming, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/hp-victus-16-r0376tx-i5-rtx-3050.svg', @pid);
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
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/dell-latitude-3440-core-i5-1335u.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i5-1335U', 1335.00),
(@pid, 'RAM', '16GB DDR4 3200MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe PCIe', 512.00),
(@pid, 'Screen', '14 inch FHD IPS Anti-Glare', 14.00);

-- 3.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('HP ProBook 450 G10 Core i5-1335U', 'hp-probook-450-g10-core-i5-1335u', 22490000, 19890000, 16, 'Vỏ nhôm nguyên khối chắc chắn, bàn phím có cụm phím số riêng biệt cho kế toán và nhân viên văn phòng.', 'HP', @cat_laptop_van_phong, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/hp-probook-450-g10-core-i5-1335u.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i5-1335U', 1335.00),
(@pid, 'RAM', '16GB DDR4 3200MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe', 512.00),
(@pid, 'Screen', '15.6 inch Full HD IPS', 15.60);

-- 3.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Lenovo ThinkBook 14 G6 IRL Core i5', 'lenovo-thinkbook-14-g6-irl-core-i5', 19490000, 17290000, 18, 'Thiết kế vỏ kim loại 2 tông màu thời thượng, hỗ trợ sạc nhanh Type-C và cổng mạng LAN RJ45 tiện dụng.', 'Lenovo', @cat_laptop_van_phong, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lenovo-thinkbook-14-g6-irl-core-i5.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i5-13420H', 13420.00),
(@pid, 'RAM', '16GB DDR5 5200MHz', 16.00),
(@pid, 'Storage', '512GB SSD NVMe PCIe 4.0', 512.00),
(@pid, 'Screen', '14 inch WUXGA IPS 300 nits', 14.00);

-- 3.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Asus ExpertBook B1 B1402CBA Core i5', 'asus-expertbook-b1-b1402cba-core-i5', 17490000, 14990000, 22, 'Laptop doanh nhân siêu bền đạt chuẩn quân đội, bản lề mở 180 độ linh hoạt và trọng lượng chỉ 1.49kg.', 'Asus', @cat_laptop_van_phong, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/asus-expertbook-b1-b1402cba-core-i5.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i5-1235U', 1235.00),
(@pid, 'RAM', '16GB DDR4', 16.00),
(@pid, 'Storage', '512GB SSD NVMe', 512.00),
(@pid, 'Screen', '14 inch Full HD Anti-Glare', 14.00);

-- 3.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MSI Modern 14 C13M Core i5-1335U', 'msi-modern-14-c13m-core-i5-1335u', 15490000, 13490000, 19, 'Gọn nhẹ, thanh lịch, bàn phím có đèn nền trắng và thời lượng pin ổn định cho sinh viên và dân công sở.', 'MSI', @cat_laptop_van_phong, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/msi-modern-14-c13m-core-i5-1335u.png', @pid);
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
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/dell-precision-5570-i7-rtx-a2000.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i7-12700H', 12700.00),
(@pid, 'RAM', '32GB DDR5 4800MHz', 32.00),
(@pid, 'GPU', 'NVIDIA RTX A2000 8GB GDDR6', 2000.00),
(@pid, 'Screen', '15.6 inch FHD+ 100% sRGB 500 nits', 15.60);

-- 4.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Asus ProArt Studiobook 16 OLED H7604', 'asus-proart-studiobook-16-oled-h7604', 52990000, 47990000, 5, 'Cỗ máy dành riêng cho nhà sáng tạo nội dung với núm xoay ASUS Dial độc quyền và màn hình 3.2K OLED chuẩn màu Pantone.', 'Asus', @cat_laptop_do_hoa, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/asus-proart-studiobook-16-oled-h7604.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i9-13980HX', 13980.00),
(@pid, 'RAM', '32GB DDR5', 32.00),
(@pid, 'GPU', 'NVIDIA GeForce RTX 4060 8GB Studio', 4060.00),
(@pid, 'Screen', '16 inch 3.2K OLED 120Hz 100% DCI-P3', 16.00);

-- 4.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('HP ZBook Firefly 14 G10 Core i7 RTX A500', 'hp-zbook-firefly-14-g10-i7-rtx-a500', 34990000, 29990000, 8, 'Workstation gọn nhẹ 1.45kg, đạt chứng chỉ ISV cho các phần mềm Adobe, Autodesk và SolidWorks.', 'HP', @cat_laptop_do_hoa, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/hp-zbook-firefly-14-g10-i7-rtx-a500.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core i7-1365U', 1365.00),
(@pid, 'RAM', '32GB DDR5 5200MHz', 32.00),
(@pid, 'GPU', 'NVIDIA RTX A500 4GB GDDR6', 500.00),
(@pid, 'Screen', '14 inch WUXGA IPS 100% sRGB', 14.00);

-- 4.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Lenovo ThinkPad P16s Gen 2 Ryzen 7 Pro', 'lenovo-thinkpad-p16s-gen-2-ryzen-7-pro', 35990000, 31990000, 7, 'Bền bỉ huyền thoại của dòng ThinkPad kết hợp hiệu năng đồ họa ổn định cho kỹ sư kiến trúc và dựng phim.', 'Lenovo', @cat_laptop_do_hoa, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lenovo-thinkpad-p16s-gen-2-ryzen-7-pro.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'AMD Ryzen 7 PRO 7840U', 7840.00),
(@pid, 'RAM', '32GB LPDDR5X', 32.00),
(@pid, 'Storage', '1TB SSD NVMe PCIe Gen 4', 1024.00),
(@pid, 'Screen', '16 inch WUXGA IPS 100% sRGB', 16.00);

-- 4.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MSI Creator M16 HX C14VFG RTX 4060', 'msi-creator-m16-hx-c14vfg-rtx-4060', 41990000, 36990000, 6, 'Hiệu năng render cực nhanh nhờ chip Intel Core i7-14700HX 20 nhân kết hợp màn hình QHD+ 240Hz 100% DCI-P3.', 'MSI', @cat_laptop_do_hoa, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/msi-creator-m16-hx-c14vfg-rtx-4060.svg', @pid);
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
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/asus-zenbook-14-oled-ux3405ma-ultra-5.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 5 125H', 125.00),
(@pid, 'RAM', '16GB LPDDR5X', 16.00),
(@pid, 'Storage', '512GB SSD NVMe PCIe 4.0', 512.00),
(@pid, 'Screen', '14 inch 3K OLED 120Hz (1.2kg)', 14.00);

-- 5.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Dell XPS 13 9340 Core Ultra 7', 'dell-xps-13-9340-core-ultra-7', 42990000, 38490000, 7, 'Biểu tượng ultrabook cao cấp với khung nhôm nguyên khối cắt CNC, viền màn hình InfinityEdge siêu mỏng, nặng chỉ 1.19kg.', 'Dell', @cat_laptop_mong_nhe, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/dell-xps-13-9340-core-ultra-7.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 7 155H', 155.00),
(@pid, 'RAM', '16GB LPDDR5X 7467MHz', 16.00),
(@pid, 'Storage', '1TB SSD NVMe', 1024.00),
(@pid, 'Screen', '13.4 inch FHD+ 120Hz InfinityEdge', 13.40);

-- 5.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('HP Aero 13-BG0012AU Ryzen 5 8640U', 'hp-aero-13-bg0012au-ryzen-5-8640u', 24990000, 21990000, 12, 'Trọng lượng siêu nhẹ dưới 1kg (990g) bằng hợp kim magie, lý tưởng cho người thường xuyên di chuyển công tác.', 'HP', @cat_laptop_mong_nhe, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/hp-aero-13-bg0012au-ryzen-5-8640u.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'AMD Ryzen 5 8640U', 8640.00),
(@pid, 'RAM', '16GB LPDDR5X', 16.00),
(@pid, 'Storage', '512GB SSD NVMe', 512.00),
(@pid, 'Screen', '13.3 inch WUXGA IPS 400 nits (0.99kg)', 13.30);

-- 5.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('LG Gram 14 2025 14Z90S Core Ultra 5', 'lg-gram-14-2025-14z90s-core-ultra-5', 31990000, 27990000, 9, 'Huyền thoại siêu nhẹ chỉ 1.12kg, viên pin cực trâu 72Wh dùng liên tục nhiều giờ mà vẫn bền bỉ chuẩn quân đội.', 'LG', @cat_laptop_mong_nhe, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lg-gram-14-2025-14z90s-core-ultra-5.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Intel Core Ultra 5 125H', 125.00),
(@pid, 'RAM', '16GB LPDDR5X', 16.00),
(@pid, 'Storage', '512GB SSD NVMe Gen 4', 512.00),
(@pid, 'Screen', '14 inch WUXGA IPS 99% DCI-P3', 14.00);

-- 5.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Lenovo Yoga Slim 7 14IMH9 Core Ultra 7', 'lenovo-yoga-slim-7-14imh9-core-ultra-7', 33990000, 29990000, 10, 'Ultrabook vỏ nhôm cao cấp, 4 loa Dolby Atmos sống động và màn hình OLED sắc nét chuẩn màu điện ảnh.', 'Lenovo', @cat_laptop_mong_nhe, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/lenovo-yoga-slim-7-14imh9-core-ultra-7.png', @pid);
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
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/macbook-air-13-m2-16gb-256gb.png', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Apple M2 8-Core CPU, 8-Core GPU', 2.00),
(@pid, 'RAM', '16GB Unified Memory', 16.00),
(@pid, 'Storage', '256GB SSD', 256.00),
(@pid, 'Screen', '13.6 inch Liquid Retina 500 nits', 13.60);

-- 6.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MacBook Air 13 inch M3 16GB/512GB', 'macbook-air-13-m3-16gb-512gb', 31990000, 28990000, 15, 'Chip Apple M3 tiến trình 3nm mạnh mẽ, hỗ trợ Wi-Fi 6E, xuất 2 màn hình ngoài khi gập máy và lưu trữ rộng rãi 512GB.', 'Apple', @cat_macbook, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/macbook-air-13-m3-16gb-512gb.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Apple M3 8-Core CPU, 10-Core GPU', 3.00),
(@pid, 'RAM', '16GB Unified Memory', 16.00),
(@pid, 'Storage', '512GB SSD', 512.00),
(@pid, 'Screen', '13.6 inch Liquid Retina True Tone', 13.60);

-- 6.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MacBook Air 15 inch M3 16GB/256GB', 'macbook-air-15-m3-16gb-256gb', 34990000, 31490000, 12, 'Màn hình lớn 15.3 inch rộng rãi, hệ thống 6 loa sống động nhưng vẫn giữ độ mỏng ấn tượng chỉ 11.5mm.', 'Apple', @cat_macbook, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/macbook-air-15-m3-16gb-256gb.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Apple M3 8-Core CPU, 10-Core GPU', 3.00),
(@pid, 'RAM', '16GB Unified Memory', 16.00),
(@pid, 'Storage', '256GB SSD', 256.00),
(@pid, 'Screen', '15.3 inch Liquid Retina 500 nits', 15.30);

-- 6.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MacBook Pro 14 inch M4 16GB/512GB', 'macbook-pro-14-m4-16gb-512gb', 41990000, 38990000, 10, 'Sức mạnh vượt trội từ chip Apple M4 mới nhất, màn hình Liquid Retina XDR 120Hz ProMotion và đầy đủ cổng HDMI, SDXC, Thunderbolt 4.', 'Apple', @cat_macbook, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/macbook-pro-14-m4-16gb-512gb.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'CPU', 'Apple M4 10-Core CPU, 10-Core GPU', 4.00),
(@pid, 'RAM', '16GB Unified Memory', 16.00),
(@pid, 'Storage', '512GB SSD', 512.00),
(@pid, 'Screen', '14.2 inch Liquid Retina XDR 120Hz', 14.20);

-- 6.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('MacBook Pro 14 inch M4 Pro 24GB/512GB', 'macbook-pro-14-m4-pro-24gb-512gb', 52990000, 49490000, 6, 'Dành cho lập trình viên và chuyên gia dựng phim 4K/8K với chip M4 Pro 12 nhân, RAM 24GB băng thông cực lớn và Thunderbolt 5.', 'Apple', @cat_macbook, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/macbook-pro-14-m4-pro-24gb-512gb.svg', @pid);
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
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/cpu-intel-core-i5-12400f-box.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Socket', 'LGA 1700', 1700.00),
(@pid, 'Số nhân / luồng', '6 nhân / 12 luồng', 6.00),
(@pid, 'Xung nhịp tối đa', '4.4 GHz', 4.40),
(@pid, 'Bộ nhớ đệm', '18MB Intel Smart Cache', 18.00);

-- 7.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('CPU Intel Core i5-14600K (14 Nhân 20 Luồng)', 'cpu-intel-core-i5-14600k-box', 8290000, 7490000, 20, 'Vi xử lý thế hệ 14 hỗ trợ ép xung, hiệu năng đa nhân vượt trội cho cả gaming lẫn render video chuyên nghiệp.', 'Intel', @cat_cpu, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/cpu-intel-core-i5-14600k-box.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Socket', 'LGA 1700', 1700.00),
(@pid, 'Số nhân / luồng', '14 nhân (6P + 8E) / 20 luồng', 14.00),
(@pid, 'Xung nhịp tối đa', '5.3 GHz', 5.30),
(@pid, 'Bộ nhớ đệm', '24MB Intel Smart Cache', 24.00);

-- 7.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('CPU Intel Core i7-14700K (20 Nhân 28 Luồng)', 'cpu-intel-core-i7-14700k-box', 11490000, 10290000, 15, 'Sức mạnh 20 nhân 28 luồng hàng đầu phân khúc cao cấp, đáp ứng xuất sắc các tác vụ nặng như 3D, AI và livestream.', 'Intel', @cat_cpu, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/cpu-intel-core-i7-14700k-box.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Socket', 'LGA 1700', 1700.00),
(@pid, 'Số nhân / luồng', '20 nhân (8P + 12E) / 28 luồng', 20.00),
(@pid, 'Xung nhịp tối đa', '5.6 GHz', 5.60),
(@pid, 'Bộ nhớ đệm', '33MB Intel Smart Cache', 33.00);

-- 7.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('CPU AMD Ryzen 5 7500F (AM5, 6 Nhân 12 Luồng)', 'cpu-amd-ryzen-5-7500f-am5', 4390000, 3890000, 30, 'Lựa chọn tối ưu hiệu năng/giá thành trên nền tảng AM5 DDR5 mới, chiến game cực mượt với xung nhịp lên tới 5.0 GHz.', 'AMD', @cat_cpu, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/cpu-amd-ryzen-5-7500f-am5.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Socket', 'AM5', 5.00),
(@pid, 'Số nhân / luồng', '6 nhân / 12 luồng', 6.00),
(@pid, 'Xung nhịp tối đa', '5.0 GHz', 5.00),
(@pid, 'Bộ nhớ đệm', '32MB L3 Cache', 32.00);

-- 7.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('CPU AMD Ryzen 7 7800X3D (3D V-Cache)', 'cpu-amd-ryzen-7-7800x3d-am5', 11990000, 10890000, 12, 'Ông vua CPU Gaming nhờ công nghệ 3D V-Cache dung lượng 96MB L3 giúp đẩy khung hình FPS lên mức tối đa.', 'AMD', @cat_cpu, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/cpu-amd-ryzen-7-7800x3d-am5.svg', @pid);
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
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ram-laptop-crucial-8gb-ddr4-3200mhz.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '8GB (1x8GB)', 8.00),
(@pid, 'Chuẩn RAM', 'DDR4 SODIMM (Laptop)', 4.00),
(@pid, 'Tốc độ Bus', '3200MHz', 3200.00),
(@pid, 'Điện áp', '1.2V', 1.20);

-- 8.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('RAM Laptop Kingston Fury Impact 16GB DDR5 5600MHz', 'ram-laptop-kingston-fury-16gb-ddr5-5600mhz', 1690000, 1450000, 40, 'RAM DDR5 hiệu năng cao dành cho laptop Gaming và Workstation thế hệ mới với tính năng Plug N Play tự động nhận bus cao.', 'Kingston', @cat_ram, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ram-laptop-kingston-fury-16gb-ddr5-5600mhz.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '16GB (1x16GB)', 16.00),
(@pid, 'Chuẩn RAM', 'DDR5 SODIMM (Laptop)', 5.00),
(@pid, 'Tốc độ Bus', '5600MHz', 5600.00),
(@pid, 'Độ trễ', 'CL40', 40.00);

-- 8.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('RAM PC Corsair Vengeance LPX 16GB (2x8GB) DDR4 3200MHz', 'ram-pc-corsair-vengeance-lpx-16gb-ddr4-3200', 1290000, 1090000, 35, 'Kit RAM Dual Channel tản nhiệt nhôm thấp tương thích mọi tản nhiệt khí, ổn định vượt trội với Intel XMP 2.0.', 'Corsair', @cat_ram, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ram-pc-corsair-vengeance-lpx-16gb-ddr4-3200.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '16GB (2x8GB)', 16.00),
(@pid, 'Chuẩn RAM', 'DDR4 DIMM (PC)', 4.00),
(@pid, 'Tốc độ Bus', '3200MHz', 3200.00),
(@pid, 'Độ trễ', 'CL16', 16.00);

-- 8.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('RAM PC G.Skill Trident Z5 RGB 32GB (2x16GB) DDR5 6000MHz', 'ram-pc-gskill-trident-z5-rgb-32gb-ddr5-6000', 3490000, 3150000, 22, 'Thiết kế tản nhiệt nhôm phay xước kèm dải LED RGB cực đẹp, tốc độ 6000MHz tối ưu cho cả Intel XMP 3.0 và AMD EXPO.', 'G.Skill', @cat_ram, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ram-pc-gskill-trident-z5-rgb-32gb-ddr5-6000.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '32GB (2x16GB)', 32.00),
(@pid, 'Chuẩn RAM', 'DDR5 DIMM (PC)', 5.00),
(@pid, 'Tốc độ Bus', '6000MHz', 6000.00),
(@pid, 'Độ trễ', 'CL30', 30.00);

-- 8.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('RAM PC Kingston Fury Beast 32GB (2x16GB) DDR5 5600MHz', 'ram-pc-kingston-fury-beast-32gb-ddr5-5600', 2990000, 2690000, 28, 'Bộ RAM DDR5 32GB bền bỉ từ Kingston, trang bị tính năng On-Die ECC giúp tăng độ ổn định khi làm việc và chơi game lâu dài.', 'Kingston', @cat_ram, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ram-pc-kingston-fury-beast-32gb-ddr5-5600.svg', @pid);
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
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ssd-samsung-990-pro-1tb-nvme-gen4.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '1TB', 1024.00),
(@pid, 'Chuẩn giao tiếp', 'M.2 2280 PCIe Gen 4.0 x4 NVMe', 4.00),
(@pid, 'Tốc độ đọc', '7450 MB/s', 7450.00),
(@pid, 'Tốc độ ghi', '6900 MB/s', 6900.00);

-- 9.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Ổ cứng SSD Kingston NV2 500GB M.2 PCIe Gen4', 'ssd-kingston-nv2-500gb-nvme-gen4', 1090000, 890000, 60, 'Giải pháp nâng cấp tốc độ cao giá rẻ, tiết kiệm điện năng và tỏa nhiệt thấp cho laptop và PC văn phòng.', 'Kingston', @cat_ssd, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ssd-kingston-nv2-500gb-nvme-gen4.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '500GB', 500.00),
(@pid, 'Chuẩn giao tiếp', 'M.2 2280 PCIe Gen 4.0 x4 NVMe', 4.00),
(@pid, 'Tốc độ đọc', '3500 MB/s', 3500.00),
(@pid, 'Tốc độ ghi', '2100 MB/s', 2100.00);

-- 9.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Ổ cứng SSD WD Black SN850X 1TB NVMe Gen4', 'ssd-wd-black-sn850x-1tb-nvme-gen4', 2990000, 2650000, 20, 'SSD chuyên game dòng WD Black hỗ trợ Game Mode 2.0 giúp rút ngắn thời gian load màn chơi xuống mức thấp nhất.', 'Western Digital', @cat_ssd, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ssd-wd-black-sn850x-1tb-nvme-gen4.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '1TB', 1024.00),
(@pid, 'Chuẩn giao tiếp', 'M.2 2280 PCIe Gen 4.0 x4 NVMe', 4.00),
(@pid, 'Tốc độ đọc', '7300 MB/s', 7300.00),
(@pid, 'Tốc độ ghi', '6300 MB/s', 6300.00);

-- 9.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Ổ cứng SSD Crucial P3 Plus 1TB M.2 NVMe Gen4', 'ssd-crucial-p3-plus-1tb-nvme-gen4', 1990000, 1690000, 35, 'Dung lượng 1TB rộng rãi sử dụng chip nhớ Micron 3D NAND chất lượng cao, cân bằng hoàn hảo giữa giá và tốc độ.', 'Crucial', @cat_ssd, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ssd-crucial-p3-plus-1tb-nvme-gen4.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Dung lượng', '1TB', 1024.00),
(@pid, 'Chuẩn giao tiếp', 'M.2 2280 PCIe Gen 4.0 x4 NVMe', 4.00),
(@pid, 'Tốc độ đọc', '5000 MB/s', 5000.00),
(@pid, 'Tốc độ ghi', '3600 MB/s', 3600.00);

-- 9.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Ổ cứng SSD Lexar NM790 2TB M.2 NVMe Gen4', 'ssd-lexar-nm790-2tb-nvme-gen4', 4490000, 3990000, 15, 'Không gian lưu trữ khổng lồ 2TB với tốc độ đọc 7400 MB/s, lý tưởng cho thư viện game AAA và dự án video lớn.', 'Lexar', @cat_ssd, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ssd-lexar-nm790-2tb-nvme-gen4.svg', @pid);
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
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/chuot-khong-day-logitech-mx-master-3s.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Kết nối', 'Bluetooth / Logi Bolt USB (3 thiết bị)', 3.00),
(@pid, 'DPI', '8000 DPI Darkfield', 8000.00),
(@pid, 'Pin', 'Sạc USB-C, dùng tới 70 ngày', 70.00),
(@pid, 'Trọng lượng', '141g', 141.00);

-- 10.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Chuột Gaming Logitech G Pro X Superlight 2', 'chuot-gaming-logitech-g-pro-x-superlight-2', 3990000, 3490000, 18, 'Chuột eSports siêu nhẹ chỉ 60g, trang bị cảm biến HERO 2 32000 DPI và switch quang cơ Lightforce tốc độ cực nhanh.', 'Logitech', @cat_chuot, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/chuot-gaming-logitech-g-pro-x-superlight-2.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Kết nối', 'LIGHTSPEED Wireless 2.4GHz / USB-C', 2.40),
(@pid, 'DPI', '32000 DPI HERO 2', 32000.00),
(@pid, 'Polling Rate', '4000Hz', 4000.00),
(@pid, 'Trọng lượng', '60g', 60.00);

-- 10.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Chuột Gaming Razer DeathAdder V3 Pro Wireless', 'chuot-gaming-razer-deathadder-v3-pro', 3690000, 3190000, 16, 'Form công thái học huyền thoại được tinh chỉnh siêu nhẹ 63g, mắt đọc Focus Pro 30K chính xác tuyệt đối.', 'Razer', @cat_chuot, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/chuot-gaming-razer-deathadder-v3-pro.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Kết nối', 'Razer HyperSpeed Wireless / USB-C', 2.40),
(@pid, 'DPI', '30000 DPI Focus Pro', 30000.00),
(@pid, 'Switch', 'Razer Optical Gen-3 (90 triệu lần nhấn)', 90.00),
(@pid, 'Trọng lượng', '63g', 63.00);

-- 10.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Chuột không dây Logitech M650 Silent', 'chuot-khong-day-logitech-m650-silent', 790000, 649000, 45, 'Công nghệ SilentTouch giảm 90% tiếng ồn click, cuộn thông minh SmartWheel và thời lượng pin AA lên đến 24 tháng.', 'Logitech', @cat_chuot, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/chuot-khong-day-logitech-m650-silent.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Kết nối', 'Bluetooth / Logi Bolt USB', 2.40),
(@pid, 'DPI', '4000 DPI', 4000.00),
(@pid, 'Pin', '1 viên pin AA (lên đến 24 tháng)', 24.00),
(@pid, 'Trọng lượng', '101.2g', 101.20);

-- 10.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Chuột Gaming DareU EM908 RGB', 'chuot-gaming-dareu-em908-rgb', 450000, 329000, 50, 'Chuột gaming giá rẻ có dải LED RGB vòng quanh thân cực bắt mắt, cảm biến quang học nhạy và dây dù chống rối.', 'DareU', @cat_chuot, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/chuot-gaming-dareu-em908-rgb.svg', @pid);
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
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ban-phim-co-keychron-k2-pro-qmk-via.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Layout', '75% (84 phím)', 84.00),
(@pid, 'Kết nối', 'Bluetooth 5.1 / USB-C', 5.10),
(@pid, 'Hotswap', 'Có (Hỗ trợ 3-pin & 5-pin)', 5.00),
(@pid, 'Pin', '4000mAh', 4000.00);

-- 11.2
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Bàn phím cơ AULA F75 3 Mode Gasket Mount', 'ban-phim-co-aula-f75-3-mode-gasket', 1290000, 1090000, 40, 'Bàn phím cơ quốc dân với cấu trúc Gasket Mount 5 lớp tiêu âm cho âm gõ trầm ấm cực đã tai, kèm núm xoay âm lượng tiện dụng.', 'AULA', @cat_ban_phim, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ban-phim-co-aula-f75-3-mode-gasket.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Layout', '75% (80 phím + Núm xoay)', 80.00),
(@pid, 'Kết nối', '3 Mode: 2.4GHz / Bluetooth / USB-C', 3.00),
(@pid, 'Switch', 'Leobog Reaper Linear (Pre-lubed)', 45.00),
(@pid, 'Pin', '4000mAh', 4000.00);

-- 11.3
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Bàn phím cơ Akko 5075B Plus Shine-Through RGB', 'ban-phim-co-akko-5075b-plus-rgb', 2190000, 1890000, 25, 'Thiết kế trẻ trung, đèn LED RGB xuyên thấu rực rỡ, switch Akko V3 Cream Yellow mượt mà và hỗ trợ Hotswap.', 'Akko', @cat_ban_phim, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ban-phim-co-akko-5075b-plus-rgb.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Layout', '75% (82 phím + Núm xoay)', 82.00),
(@pid, 'Kết nối', '3 Mode: 2.4GHz / Bluetooth 5.0 / USB-C', 3.00),
(@pid, 'Switch', 'Akko V3 Cream Yellow Pro', 50.00),
(@pid, 'Pin', '3000mAh', 3000.00);

-- 11.4
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Bàn phím cơ Logitech G Pro X TKL Lightspeed', 'ban-phim-co-logitech-g-pro-x-tkl-lightspeed', 4990000, 4490000, 12, 'Bàn phím cơ không dây chuẩn thi đấu eSports, độ trễ cực thấp Lightspeed, đi kèm hộp đựng cao cấp tiện mang đi.', 'Logitech', @cat_ban_phim, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ban-phim-co-logitech-g-pro-x-tkl-lightspeed.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Layout', 'TKL (87 phím)', 87.00),
(@pid, 'Kết nối', 'LIGHTSPEED Wireless / Bluetooth / USB-C', 3.00),
(@pid, 'Switch', 'GX Brown Tactile', 50.00),
(@pid, 'Keycap', 'PBT Double-shot xuyên LED', 1.00);

-- 11.5
INSERT INTO SanPham (tenSanPham, slug, giaGoc, giaBan, soLuongCo, gioiThieuSanPham, thuongHieu, maDMCon, trangThaiSP)
VALUES ('Bàn phím cơ DareU EK87 Pro 3 Mode Wireless', 'ban-phim-co-dareu-ek87-pro-3-mode', 990000, 790000, 45, 'Bàn phím cơ TKL không dây giá mềm, trang bị foam tiêu âm, LED RGB đa chế độ và switch DareU Dream êm ái.', 'DareU', @cat_ban_phim, 'ACTIVE');
SET @pid = LAST_INSERT_ID();
INSERT INTO Anh (duongDanAnh, maSanPham) VALUES ('/images/products/ban-phim-co-dareu-ek87-pro-3-mode.svg', @pid);
INSERT INTO ThongSoKyThuat (maSanPham, tenThongSo, giaTri, value_number) VALUES
(@pid, 'Layout', 'TKL (87 phím)', 87.00),
(@pid, 'Kết nối', '3 Mode: 2.4GHz / Bluetooth / USB-C', 3.00),
(@pid, 'Switch', 'DareU Dream Linear', 40.00),
(@pid, 'Pin', '4000mAh', 4000.00);

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-18 15:25:41
