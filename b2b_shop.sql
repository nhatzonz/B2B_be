CREATE SCHEMA b2b_shop;

USE b2b_shop;

-- ========== USERS ==========
CREATE TABLE users (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  role ENUM('admin', 'supplier', 'customer') DEFAULT 'customer',
  full_name VARCHAR(255),
  full_name_normalized VARCHAR(255),
  phone VARCHAR(50),
  address TEXT,
  banking_info VARCHAR(255),
  status ENUM('active', 'disabled') DEFAULT 'active',
  provider ENUM('local', 'google', 'facebook') DEFAULT 'local',
  provider_id VARCHAR(255) DEFAULT NULL,
  avatar_url VARCHAR(500) DEFAULT NULL,
  metadata JSON,
  isDeleted BOOLEAN DEFAULT FALSE,
  deleted_at DATETIME DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tạo bảng OTP cho xác thực email
CREATE TABLE otps (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  code VARCHAR(6) NOT NULL,
  type ENUM('registration', 'password_reset', 'email_change') DEFAULT 'registration',
  is_used BOOLEAN DEFAULT FALSE,
  expires_at DATETIME NOT NULL,
  metadata JSON ,
  attempts INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ========== SHOPS ==========
CREATE TABLE shops (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  owner_user_id BIGINT UNSIGNED,
  name VARCHAR(255),
  name_normalized VARCHAR(255), 
  slug VARCHAR(255) UNIQUE,
  domain VARCHAR(100) UNIQUE,
  description TEXT,
  logo_url VARCHAR(1000),
  banner_url VARCHAR(1000),
  facebook_url VARCHAR(1000),
  instagram_url VARCHAR(1000),
  youtube_url VARCHAR(1000),
  tiktok_url VARCHAR(1000),
  status ENUM('pending', 'active','rejected', 'inactive') DEFAULT 'pending',
  isDeleted BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  deleted_at DATETIME DEFAULT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ========== BANNERS ==========
CREATE TABLE admin_banners (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255),
  image_url VARCHAR(1000),
  link_url VARCHAR(1000),
  position ENUM('top', 'middle', 'bottom') DEFAULT 'top',
  sort_order int default 0,
  is_main BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE shop_banners (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED,
  title VARCHAR(255),
  image_url VARCHAR(1000),
  link_url VARCHAR(1000),
  position ENUM('top', 'middle', 'bottom') DEFAULT 'top',
  sort_order int default 0,
  is_main BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
);

-- ========== CATEGORIES ==========*******
CREATE TABLE categories (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  parent_id BIGINT UNSIGNED,
  name VARCHAR(255),
  name_normalized VARCHAR(255),
  slug VARCHAR(255),
  description TEXT,
  image_url VARCHAR(1000),
  link_url VARCHAR(1000),
  isDeleted BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME DEFAULT NULL,
  FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- -----------**************--------------
CREATE TABLE categories_shops (
  category_id BIGINT UNSIGNED,
  shop_id BIGINT UNSIGNED,
  PRIMARY KEY (category_id, shop_id),
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
);

-- ========== PRODUCTS ==========
CREATE TABLE products (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED,
  category_id BIGINT UNSIGNED,
  name VARCHAR(255),
  name_normalized VARCHAR(255), 
  code VARCHAR(255), 
  slug VARCHAR(255),
  short_description VARCHAR(512),
  description TEXT,
  is_visible BOOLEAN DEFAULT FALSE,
  is_approved BOOLEAN DEFAULT TRUE,
  is_request_price BOOLEAN DEFAULT FALSE,
  main_image VARCHAR(1000),
  metadata JSON,
  isDeleted BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE product_media (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT UNSIGNED,
  type ENUM('image', 'video') DEFAULT 'image',
  url TEXT,
  is_primary BOOLEAN DEFAULT FALSE,
  position INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE attributes (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED,
  name VARCHAR(255),          -- Tên thuộc tính, ví dụ: "Màu sắc"
  slug VARCHAR(255),          -- Không dấu, ví dụ: "mau-sac"
  isDeleted BOOLEAN DEFAULT FALSE,
  deleted_at DATETIME DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
);

CREATE TABLE attribute_values (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  attribute_id BIGINT UNSIGNED,
  value VARCHAR(255), 
  isDeleted BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (attribute_id) REFERENCES attributes(id) ON DELETE CASCADE
);

CREATE TABLE product_variants (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT UNSIGNED,
  sku VARCHAR(100),
  barcode VARCHAR(100),            
  cost_price DECIMAL(14,2) DEFAULT 0,   -- giá nhập
  sell_price DECIMAL(14,2) DEFAULT 0,   -- giá bán
  wholesale_price DECIMAL(14,2) DEFAULT 0,
  discount_price DECIMAL(14,2),
  stock_quantity INT DEFAULT 0,
  stock_status ENUM('in_stock','out_of_stock') DEFAULT 'in_stock',
  isDeleted BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE product_variant_attributes (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  variant_id BIGINT UNSIGNED,
  attribute_value_id BIGINT UNSIGNED,
  FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE,
  FOREIGN KEY (attribute_value_id) REFERENCES attribute_values(id) ON DELETE CASCADE
);


-- ========== CUSTOMERS ==========
CREATE TABLE customers (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT UNSIGNED UNIQUE,
  points INT DEFAULT 0,
  isDeleted BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE customer_addresses (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  customer_id BIGINT UNSIGNED,
  label VARCHAR(100),                -- ví dụ: "Nhà riêng", "Văn phòng"
  recipient_name VARCHAR(255), -- tên người nhận hàng
  recipient_name_normalized VARCHAR(255),
  phone_primary VARCHAR(50),
  phone_secondary VARCHAR(50),
  address_line TEXT,        -- địa chỉ chi tiết (đường, phường, quận, tỉnh)
  province VARCHAR(100),
  district VARCHAR(100),
  ward VARCHAR(100),
  postal_code VARCHAR(20),
  is_default BOOLEAN DEFAULT FALSE,
  isDeleted BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);


-- ========== CARTS ==========
CREATE TABLE carts (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  customer_id BIGINT UNSIGNED,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

CREATE TABLE cart_items (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  cart_id BIGINT UNSIGNED,
  variant_id BIGINT UNSIGNED,
  shop_id BIGINT UNSIGNED,
  quantity INT DEFAULT 1,
  unit_price DECIMAL(14,2),
  isDeleted BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
  FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE,
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
);

-- ========== ORDERS ==========
CREATE TABLE orders (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  order_number VARCHAR(100) UNIQUE,
  customer_id BIGINT UNSIGNED,
  shipping_address_id BIGINT UNSIGNED NULL,
  shop_id BIGINT UNSIGNED,
  total_amount DECIMAL(18,2),
  shipping_fee DECIMAL(14,2) DEFAULT 0,
  payment_status ENUM('unpaid','paid','refunded') DEFAULT 'unpaid',
  status ENUM('processing','approve','shipping','completed','cancelled') DEFAULT 'processing',
  isDeleted BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
  FOREIGN KEY (shipping_address_id) REFERENCES customer_addresses(id) ON DELETE SET NULL
);

CREATE TABLE order_items (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  order_id BIGINT UNSIGNED,
  variant_id BIGINT UNSIGNED,
  quantity INT,
  unit_price DECIMAL(14,2),
  total_price DECIMAL(18,2),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
);

-- ========== PAYMENTS ==========
CREATE TABLE payments (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  order_id BIGINT UNSIGNED,
  provider VARCHAR(100),
  provider_payment_id VARCHAR(255),
  amount DECIMAL(18,2),
  currency VARCHAR(10) DEFAULT 'VND',
  status ENUM('pending','succeeded','failed','refunded') DEFAULT 'pending',
  metadata JSON,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
);

-- ========== SHIPMENTS ==========
CREATE TABLE shipments (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  order_id BIGINT UNSIGNED,
  provider VARCHAR(100),
  tracking_number VARCHAR(255), -- mã vận đơn
  status ENUM('pending','picked','in_transit','delivered','exception') DEFAULT 'pending',
  fee DECIMAL(14,2) DEFAULT 0,
  estimated_delivery_date DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);


-- ========== FEEDBACK ==========
CREATE TABLE feedbacks (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT UNSIGNED,
  variant_id BIGINT UNSIGNED,
  order_id BIGINT UNSIGNED,
  customer_id BIGINT UNSIGNED,
  shop_id BIGINT UNSIGNED,
  rating TINYINT CHECK (rating BETWEEN 1 AND 5),
  title VARCHAR(255),
  content TEXT,
  media JSON,
  isDeleted BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
  FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE SET NULL
);

-- ========== Yêu cầu báo giá sỉ ==========
CREATE TABLE quote_requests (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  customer_id BIGINT UNSIGNED,
  shop_id BIGINT UNSIGNED,
  product_id BIGINT UNSIGNED,
  variant_id BIGINT UNSIGNED,
  quantity INT,
  note TEXT,
  status ENUM('pending','replied','cancelled') DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
  FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL
);
