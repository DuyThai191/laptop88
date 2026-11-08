-- ==============================================================================
-- Flyway Migration V1__init.sql: Laptop88 Database Schema
-- Based on the ERD specification from CLAUDE.md
-- ==============================================================================

CREATE TABLE users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(150) NOT NULL,
  phone         VARCHAR(20),
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  status        VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',    -- ACTIVE | LOCKED
  role          VARCHAR(20)  NOT NULL DEFAULT 'CUSTOMER',  -- CUSTOMER | ADMIN
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE parent_categories (
  id   BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categories (
  id                 BIGINT AUTO_INCREMENT PRIMARY KEY,
  name               VARCHAR(100) NOT NULL,
  parent_category_id BIGINT NOT NULL,
  CONSTRAINT fk_cat_parent FOREIGN KEY (parent_category_id) REFERENCES parent_categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE products (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(255) NOT NULL,
  slug           VARCHAR(255) NOT NULL UNIQUE,
  original_price DECIMAL(12,0) NOT NULL CHECK (original_price >= 0),
  price          DECIMAL(12,0) NOT NULL CHECK (price >= 0),
  stock          INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  description    TEXT,
  brand          VARCHAR(100) NOT NULL,
  category_id    BIGINT NOT NULL,
  status         VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_prod_cat FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_products_filter (status, category_id, brand, price)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE product_images (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT NOT NULL,
  url        VARCHAR(500) NOT NULL,
  CONSTRAINT fk_img_prod FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE product_colors (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT NOT NULL,
  name       VARCHAR(50) NOT NULL,
  UNIQUE (product_id, name),
  CONSTRAINT fk_color_prod FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE product_specs (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id   BIGINT NOT NULL,
  name         VARCHAR(100) NOT NULL,
  value        VARCHAR(255) NOT NULL,
  value_number DECIMAL(10,2),
  UNIQUE (product_id, name),
  INDEX idx_spec_filter (name, value_number),
  CONSTRAINT fk_spec_prod FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE promotions (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  name             VARCHAR(150) NOT NULL,
  discount_percent TINYINT NOT NULL CHECK (discount_percent BETWEEN 1 AND 90),
  start_date       DATETIME NOT NULL,
  end_date         DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE promotion_products (
  promotion_id BIGINT NOT NULL,
  product_id   BIGINT NOT NULL,
  PRIMARY KEY (promotion_id, product_id),
  CONSTRAINT fk_pp_promo FOREIGN KEY (promotion_id) REFERENCES promotions(id) ON DELETE CASCADE,
  CONSTRAINT fk_pp_prod  FOREIGN KEY (product_id)   REFERENCES products(id)   ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE carts (
  id      BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cart_items (
  cart_id    BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  quantity   INT NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(12,0) NOT NULL,
  color_id   BIGINT,
  PRIMARY KEY (cart_id, product_id),
  CONSTRAINT fk_ci_cart  FOREIGN KEY (cart_id)    REFERENCES carts(id)          ON DELETE CASCADE,
  CONSTRAINT fk_ci_prod  FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_ci_color FOREIGN KEY (color_id)   REFERENCES product_colors(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE orders (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  code          VARCHAR(30) NOT NULL UNIQUE,
  customer_info VARCHAR(500) NOT NULL,
  note          VARCHAR(500),
  ordered_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total_amount  DECIMAL(12,0) NOT NULL,
  status        VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  user_id       BIGINT NOT NULL,
  CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_orders_user   (user_id, ordered_at),
  INDEX idx_orders_status (status, ordered_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE order_items (
  order_id     BIGINT NOT NULL,
  product_id   BIGINT NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  quantity     INT NOT NULL CHECK (quantity > 0),
  unit_price   DECIMAL(12,0) NOT NULL,
  color_id     BIGINT,
  PRIMARY KEY (order_id, product_id),
  CONSTRAINT fk_oi_order FOREIGN KEY (order_id)   REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_oi_prod  FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_oi_color FOREIGN KEY (color_id)   REFERENCES product_colors(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE payment_methods (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(255),
  status      VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO payment_methods (name, description) VALUES
  ('COD',   'Thanh toán khi nhận hàng'),
  ('VNPAY', 'Thanh toán trực tuyến qua VNPay');

CREATE TABLE payment_transactions (
  id                BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id          BIGINT NOT NULL,
  payment_method_id BIGINT NOT NULL,
  amount            DECIMAL(12,0) NOT NULL,
  status            VARCHAR(20) NOT NULL,
  external_txn_id   VARCHAR(100) UNIQUE,
  paid_at           DATETIME,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pt_order  FOREIGN KEY (order_id)          REFERENCES orders(id),
  CONSTRAINT fk_pt_method FOREIGN KEY (payment_method_id) REFERENCES payment_methods(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
