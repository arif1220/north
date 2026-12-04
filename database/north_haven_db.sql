-- ====================================================================
-- NORTH HAVEN FINE FURNITURE - MYSQL DATABASE SCHEMA & INITIAL DATA DUMP
-- Compatible with Hostinger Shared MySQL / MariaDB Database Engines
-- ====================================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(100) NOT NULL UNIQUE,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) DEFAULT 'admin',
  `auth_token` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `categories` (
  `id` VARCHAR(100) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `description` TEXT,
  `image` VARCHAR(500) DEFAULT NULL,
  `subcategories_json` TEXT DEFAULT NULL,
  `display_order` INT(11) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `products` (
  `id` VARCHAR(100) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `sku` VARCHAR(100) DEFAULT NULL,
  `category` VARCHAR(100) NOT NULL,
  `subcategory` VARCHAR(100) DEFAULT NULL,
  `description` TEXT,
  `short_description` TEXT,
  `material` VARCHAR(255) DEFAULT NULL,
  `color` VARCHAR(100) DEFAULT NULL,
  `finish` VARCHAR(100) DEFAULT NULL,
  `dimensions` VARCHAR(255) DEFAULT NULL,
  `features_json` TEXT DEFAULT NULL,
  `specifications_json` TEXT DEFAULT NULL,
  `availability` VARCHAR(100) DEFAULT 'In Stock',
  `lead_time` VARCHAR(100) DEFAULT NULL,
  `image` VARCHAR(500) DEFAULT NULL,
  `gallery_json` TEXT DEFAULT NULL,
  `is_featured` TINYINT(1) DEFAULT 0,
  `is_bestseller` TINYINT(1) DEFAULT 0,
  `is_new` TINYINT(1) DEFAULT 0,
  `published` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `category` (`category`),
  KEY `slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_images` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `product_id` VARCHAR(100) NOT NULL,
  `image_url` VARCHAR(500) NOT NULL,
  `alt_text` VARCHAR(255) DEFAULT NULL,
  `display_order` INT(11) DEFAULT 0,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pages` (
  `id` VARCHAR(100) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `content` LONGTEXT,
  `meta_description` VARCHAR(500) DEFAULT NULL,
  `published` TINYINT(1) DEFAULT 1,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `page_sections` (
  `id` VARCHAR(100) NOT NULL,
  `page_slug` VARCHAR(100) DEFAULT 'home',
  `title` VARCHAR(255) DEFAULT NULL,
  `subtitle` TEXT DEFAULT NULL,
  `section_type` VARCHAR(100) DEFAULT NULL,
  `content_json` LONGTEXT DEFAULT NULL,
  `section_order` INT(11) DEFAULT 0,
  `enabled` TINYINT(1) DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `site_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `brand_name` VARCHAR(255) DEFAULT 'NORTH HAVEN',
  `domain` VARCHAR(255) DEFAULT 'northhavenca.com',
  `phone` VARCHAR(100) DEFAULT '+1 438-985-7452',
  `whatsapp_number` VARCHAR(100) DEFAULT '+14389857452',
  `email` VARCHAR(255) DEFAULT 'Info@northhavenca.com',
  `address` TEXT,
  `settings_json` LONGTEXT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `header_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `logo_text` VARCHAR(255) DEFAULT 'NORTH HAVEN',
  `logo_subtext` VARCHAR(255) DEFAULT 'FINE FURNITURE & SHOWROOM',
  `announcement_text` TEXT,
  `show_announcement` TINYINT(1) DEFAULT 1,
  `enable_whatsapp` TINYINT(1) DEFAULT 1,
  `enable_ai_chat` TINYINT(1) DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `footer_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `about_text` TEXT,
  `copyright_text` VARCHAR(255) DEFAULT '© 2026 North Haven Fine Furniture. All rights reserved.',
  `quick_links_json` TEXT,
  `category_links_json` TEXT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `theme_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `primary_color` VARCHAR(50) DEFAULT '#1a1d20',
  `accent_color` VARCHAR(50) DEFAULT '#c5a880',
  `background_color` VARCHAR(50) DEFAULT '#fbfbfb',
  `font_heading` VARCHAR(100) DEFAULT 'Playfair Display, serif',
  `font_body` VARCHAR(100) DEFAULT 'Plus Jakarta Sans, sans-serif',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `media` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `file_name` VARCHAR(255) NOT NULL,
  `file_path` VARCHAR(500) NOT NULL,
  `file_type` VARCHAR(100) DEFAULT 'image/jpeg',
  `file_size` INT(11) DEFAULT 0,
  `uploaded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `contact_inquiries` (
  `id` VARCHAR(100) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) DEFAULT NULL,
  `phone` VARCHAR(100) DEFAULT NULL,
  `product_interest` VARCHAR(255) DEFAULT NULL,
  `message` TEXT,
  `status` VARCHAR(50) DEFAULT 'new',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ai_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `bot_name` VARCHAR(100) DEFAULT 'NORTH HAVEN CONCIERGE',
  `welcome_message` TEXT,
  `system_instructions` LONGTEXT,
  `suggested_questions_json` TEXT,
  `model_alias` VARCHAR(100) DEFAULT 'gemini-3.6-flash',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ai_conversations` (
  `id` VARCHAR(100) NOT NULL,
  `user_session_id` VARCHAR(100) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ai_messages` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `conversation_id` VARCHAR(100) NOT NULL,
  `role` VARCHAR(20) NOT NULL,
  `content` TEXT NOT NULL,
  `recommended_products_json` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`conversation_id`) REFERENCES `ai_conversations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `seo_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `page_slug` VARCHAR(100) NOT NULL UNIQUE,
  `meta_title` VARCHAR(255) NOT NULL,
  `meta_description` TEXT NOT NULL,
  `canonical_url` VARCHAR(255) DEFAULT NULL,
  `og_image` VARCHAR(500) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `site_settings` (`id`, `brand_name`, `domain`, `phone`, `whatsapp_number`, `email`, `address`, `settings_json`) VALUES
(1, 'NORTH HAVEN', 'northhavenca.com', '+1 438-985-7452', '+14389857452', 'Info@northhavenca.com', '120 Norfinch Dr, North York, ON M3N 1X1', '{"brandName":"NORTH HAVEN","domain":"northhavenca.com"}');

COMMIT;
SET FOREIGN_KEY_CHECKS = 1;
