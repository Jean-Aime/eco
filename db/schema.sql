-- EcoHealth & Transport Solutions — MySQL schema
-- Apply with: mysql -u root < db/schema.sql
-- (phpMyAdmin: paste into the SQL tab of any database — this file selects
--  ecohealth itself, so "No database selected" cannot happen.)
--
-- The application also applies these statements lazily on first use, so a fresh
-- database works without running this file. It exists for provisioning,
-- review and backup automation.

CREATE DATABASE IF NOT EXISTS ecohealth
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ecohealth;

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL DEFAULT '',
  organisation VARCHAR(160) NOT NULL DEFAULT '',
  notes TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_customer_email (email),
  KEY idx_customer_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference VARCHAR(20) NOT NULL,
  customer_id INT NULL,
  service VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'new',
  priority VARCHAR(10) NOT NULL DEFAULT 'normal',
  assigned_to VARCHAR(120) NOT NULL DEFAULT '',
  due_at DATETIME NULL,
  data JSON NOT NULL,
  notes JSON NOT NULL,
  history JSON NOT NULL,
  received_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_reference (reference),
  KEY idx_service (service),
  KEY idx_status (status),
  KEY idx_customer (customer_id),
  CONSTRAINT fk_enquiry_customer FOREIGN KEY (customer_id)
    REFERENCES customers (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enquiry_updates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference VARCHAR(20) NOT NULL,
  body TEXT NOT NULL,
  author VARCHAR(120) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_update_reference (reference)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Service catalogue, managed from /admin/services and published to /services.
CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) NOT NULL DEFAULT '',
  name VARCHAR(160) NOT NULL,
  slug VARCHAR(80) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT '',
  short VARCHAR(400) NOT NULL DEFAULT '',
  summary TEXT NULL,
  deliverables TEXT NULL,
  audience TEXT NULL,
  tagline VARCHAR(400) NULL,
  image_alt VARCHAR(500) NULL,
  image_caption VARCHAR(500) NULL,
  preparation MEDIUMTEXT NULL,
  benefits MEDIUMTEXT NULL,
  faqs MEDIUMTEXT NULL,
  next_step VARCHAR(500) NULL,
  response_time VARCHAR(255) NULL,
  confirmation_note TEXT NULL,
  form_note TEXT NULL,
  image_url VARCHAR(1000) NOT NULL DEFAULT '',
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_service_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Training programme, managed from /admin/training and published to /training.
CREATE TABLE IF NOT EXISTS training_courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(16) NOT NULL,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT '',
  summary TEXT NULL,
  outcomes TEXT NULL,
  audience VARCHAR(500) NOT NULL DEFAULT '',
  level VARCHAR(40) NOT NULL DEFAULT 'Awareness',
  duration_hours INT NOT NULL DEFAULT 0,
  formats VARCHAR(160) NOT NULL DEFAULT '',
  fee_rwf INT NULL,
  certificate VARCHAR(160) NOT NULL DEFAULT '',
  image_url VARCHAR(1000) NOT NULL DEFAULT '',
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_course_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS training_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  starts_on DATE NOT NULL,
  ends_on DATE NULL,
  location VARCHAR(160) NOT NULL DEFAULT '',
  format VARCHAR(40) NOT NULL DEFAULT '',
  seats INT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'scheduled',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_session_course (course_id),
  KEY idx_session_start (starts_on),
  CONSTRAINT fk_session_course FOREIGN KEY (course_id)
    REFERENCES training_courses (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Vehicle catalogue, managed from /admin/car-rental and published to /car-rental.
CREATE TABLE IF NOT EXISTS rental_vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT '',
  seats INT NOT NULL DEFAULT 0,
  transmission VARCHAR(40) NOT NULL DEFAULT '',
  fuel VARCHAR(40) NOT NULL DEFAULT '',
  rate_rwf INT NULL,
  summary VARCHAR(500) NOT NULL DEFAULT '',
  image_url VARCHAR(1000) NOT NULL DEFAULT '',
  gallery_images MEDIUMTEXT NULL,
  features MEDIUMTEXT NULL,
  rental_terms MEDIUMTEXT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One-time markers, e.g. whether the catalogue seed has been applied.
CREATE TABLE IF NOT EXISTS app_meta (
  k VARCHAR(64) NOT NULL PRIMARY KEY,
  v VARCHAR(255) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Named admin accounts. Passwords are bcrypt hashes.
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120) NOT NULL DEFAULT 'Operations Administrator',
  email VARCHAR(190) NOT NULL DEFAULT '',
  role VARCHAR(40) NOT NULL DEFAULT 'super_admin',
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  failed_login_attempts INT NOT NULL DEFAULT 0,
  locked_until DATETIME NULL,
  last_login_at DATETIME NULL,
  password_changed_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_sessions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  token_hash CHAR(64) NOT NULL,
  user_id INT NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked_at DATETIME NULL,
  last_seen_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(64) NOT NULL DEFAULT '',
  user_agent VARCHAR(300) NOT NULL DEFAULT '',
  UNIQUE KEY uniq_session_token (token_hash),
  KEY idx_session_user (user_id),
  KEY idx_session_expiry (expires_at),
  CONSTRAINT fk_admin_session_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS login_attempts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL,
  success TINYINT(1) NOT NULL DEFAULT 0,
  ip_address VARCHAR(64) NOT NULL DEFAULT '',
  user_agent VARCHAR(300) NOT NULL DEFAULT '',
  attempted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_login_attempt_username (username, attempted_at),
  KEY idx_login_attempt_ip (ip_address, attempted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_audit (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  username VARCHAR(120) NOT NULL DEFAULT '',
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id VARCHAR(120) NOT NULL DEFAULT '',
  before_values JSON NULL,
  after_values JSON NULL,
  ip_address VARCHAR(64) NOT NULL DEFAULT '',
  user_agent VARCHAR(300) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_audit_created (created_at),
  KEY idx_audit_action (action),
  KEY idx_audit_entity (entity_type, entity_id),
  KEY idx_audit_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS company_settings (
  k VARCHAR(64) NOT NULL PRIMARY KEY,
  v TEXT NULL,
  verified TINYINT(1) NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  recipient_type VARCHAR(20) NOT NULL,
  recipient VARCHAR(190) NOT NULL,
  subject VARCHAR(240) NOT NULL,
  body TEXT NOT NULL,
  channel VARCHAR(20) NOT NULL DEFAULT 'email',
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  attempts INT NOT NULL DEFAULT 0,
  last_error TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sent_at DATETIME NULL,
  KEY idx_notification_status (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS insight_articles (
  slug VARCHAR(80) NOT NULL PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  standfirst VARCHAR(500) NOT NULL DEFAULT '',
  category VARCHAR(80) NOT NULL DEFAULT '',
  published_on DATE NOT NULL,
  reading_minutes INT NOT NULL DEFAULT 1,
  draft TINYINT(1) NOT NULL DEFAULT 1,
  image_url VARCHAR(1000) NOT NULL DEFAULT '',
  body JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_insight_published (draft, published_on)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_case_studies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL,
  title VARCHAR(160) NOT NULL,
  client_name VARCHAR(160) NOT NULL DEFAULT '',
  show_client_name TINYINT(1) NOT NULL DEFAULT 0,
  client_approved TINYINT(1) NOT NULL DEFAULT 0,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  sector VARCHAR(100) NOT NULL DEFAULT '',
  service_area VARCHAR(120) NOT NULL DEFAULT '',
  location VARCHAR(160) NOT NULL DEFAULT '',
  completed_on DATE NULL,
  summary VARCHAR(500) NOT NULL DEFAULT '',
  challenge TEXT NOT NULL,
  work_delivered MEDIUMTEXT NOT NULL,
  verified_outcome MEDIUMTEXT NOT NULL,
  image_url VARCHAR(1000) NOT NULL DEFAULT '',
  image_alt VARCHAR(500) NOT NULL DEFAULT '',
  draft TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_project_case_slug (slug),
  KEY idx_project_case_public (draft, client_approved, completed_on)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS team_members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  position VARCHAR(120) NOT NULL,
  biography TEXT NOT NULL,
  photo_url VARCHAR(1000) NOT NULL DEFAULT '',
  photo_alt VARCHAR(500) NOT NULL DEFAULT '',
  publication_approved TINYINT(1) NOT NULL DEFAULT 0,
  published TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_team_publication (published, publication_approved, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
