-- ====================================================================
-- NORTH HAVEN FINE FURNITURE - MYSQL DATABASE SCHEMA & INITIAL DATA DUMP
-- Compatible with Hostinger Shared MySQL / MariaDB Database Engines
-- Generated: 2026-08-12
-- ====================================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- --------------------------------------------------------
-- 1. Table: users (Admin CMS Authentication)
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- 2. Table: categories
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- 3. Table: products
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- 4. Table: product_images
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `product_images` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `product_id` VARCHAR(100) NOT NULL,
  `image_url` VARCHAR(500) NOT NULL,
  `alt_text` VARCHAR(255) DEFAULT NULL,
  `display_order` INT(11) DEFAULT 0,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 5. Table: pages
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- 6. Table: page_sections (Homepage & Custom Page Builder)
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- 7. Table: site_settings
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- 8. Table: header_settings
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- 9. Table: footer_settings
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `footer_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `about_text` TEXT,
  `copyright_text` VARCHAR(255) DEFAULT '© 2026 North Haven Fine Furniture. All rights reserved.',
  `quick_links_json` TEXT,
  `category_links_json` TEXT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 10. Table: theme_settings
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `theme_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `primary_color` VARCHAR(50) DEFAULT '#1a1d20',
  `accent_color` VARCHAR(50) DEFAULT '#c5a880',
  `background_color` VARCHAR(50) DEFAULT '#fbfbfb',
  `font_heading` VARCHAR(100) DEFAULT 'Playfair Display, serif',
  `font_body` VARCHAR(100) DEFAULT 'Plus Jakarta Sans, sans-serif',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 11. Table: media (Uploaded Showroom Images & PDFs)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `media` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `file_name` VARCHAR(255) NOT NULL,
  `file_path` VARCHAR(500) NOT NULL,
  `file_type` VARCHAR(100) DEFAULT 'image/jpeg',
  `file_size` INT(11) DEFAULT 0,
  `uploaded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 12. Table: contact_inquiries (Leads Inbox)
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- 13. Table: ai_settings
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ai_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `bot_name` VARCHAR(100) DEFAULT 'NORTH HAVEN CONCIERGE',
  `welcome_message` TEXT,
  `system_instructions` LONGTEXT,
  `suggested_questions_json` TEXT,
  `model_alias` VARCHAR(100) DEFAULT 'gemini-3.6-flash',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 14. Table: ai_conversations
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ai_conversations` (
  `id` VARCHAR(100) NOT NULL,
  `user_session_id` VARCHAR(100) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 15. Table: ai_messages
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- 16. Table: seo_settings
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `seo_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `page_slug` VARCHAR(100) NOT NULL UNIQUE,
  `meta_title` VARCHAR(255) NOT NULL,
  `meta_description` TEXT NOT NULL,
  `canonical_url` VARCHAR(255) DEFAULT NULL,
  `og_image` VARCHAR(500) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- INITIAL SEED DATA
-- ====================================================================

-- Seed Users
INSERT INTO `users` (`username`, `email`, `password_hash`, `role`)
VALUES ('admin', 'admin@northhavenca.com', '$2y$12$i44FqtNXdhwJsXFfgoI7e.6wCHpX5IJ7qmAyWsnfKtgQYOCZdDRBy', 'admin');

-- Seed Categories
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image`, `subcategories_json`, `display_order`) VALUES
('cat-1', 'Living Room', 'living-room', 'Handcrafted curved sectionals, plush velvet sofas, & custom lounge seating.', 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1200', '["Sectionals", "Sofas", "Accent Chairs", "Coffee Tables", "Media Consoles"]', 1),
('cat-2', 'Bedroom', 'bedroom', 'Statement upholstered beds, nightstands, dressers & luxury master suites.', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=1200', '["Upholstered Beds", "Nightstands", "Dressers", "Ottomans"]', 2),
('cat-3', 'Dining Room', 'dining-room', 'Slab marble dining tables, sculptural dining chairs & sideboard buffets.', 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&q=80&w=1200', '["Dining Tables", "Dining Chairs", "Sideboards", "Bar Stools"]', 3),
('cat-4', 'Accent & Decor', 'accent-decor', 'Luxury mirrors, brass accent lighting, sculptural pedestals & lounge rugs.', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=1200', '["Mirrors", "Benches", "Consoles", "Lighting"]', 4);

-- Seed Products
INSERT INTO `products` (`id`, `name`, `slug`, `sku`, `category`, `subcategory`, `description`, `short_description`, `material`, `color`, `finish`, `dimensions`, `features_json`, `specifications_json`, `availability`, `lead_time`, `image`, `gallery_json`, `is_featured`, `is_bestseller`, `is_new`, `published`) VALUES
('nh-101', 'Haven Curved Velvet Sectional', 'haven-curved-sectional', 'NH-SEC-01', 'Living Room', 'Sectionals', 'The Haven Curved Sectional is our flagship architectural loungepiece. Upholstered in performance matte velvet with high-resilience foam core and solid kiln-dried hardwood frame.', 'Signature curved modular sectional in matte olive velvet with solid wood inner framing.', 'Kiln-Dried Hardwood, Performance Velvet', 'Olive Green', 'Matte Velvet', '138"W x 68"D x 31"H', '["Modular 3-piece layout for custom orientation", "High-resilience foam wrapped in feather down blend", "Stain-resistant performance velvet weave"]', '{"Frame":"Solid Kiln-Dried Maple","Seat Height":"17.5 inches","Arm Width":"10 inches","Warranty":"Lifetime Frame Warranty"}', 'In Stock - Showroom Display', 'Immediate Delivery across GTA', 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1200', '["https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1200", "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&q=80&w=1200"]', 1, 1, 0, 1),
('nh-102', 'Aura Calacatta Marble Dining Table', 'aura-calacatta-marble-dining-table', 'NH-DT-02', 'Dining Room', 'Dining Tables', 'Sculpted from genuine Italian Calacatta Viola marble with honed satin seal finish and fluted solid oak pedestal base.', '10-seat oval dining table in honed Italian Calacatta marble.', 'Calacatta Marble, Solid White Oak', 'Calacatta Viola & Honey Oak', 'Satin Honed Seal', '108"L x 48"W x 30"H', '["Hand-selected slab with rich purple & burgundy veining", "Sealed with spill-proof oil-resistant satin coating", "Accommodates 8-10 guests comfortably"]', '{"Slab Thickness":"1.5 inches","Base Type":"Twin Fluted Oak Pedestals","Weight":"380 lbs","Assembly":"Included with White Glove Delivery"}', 'Showroom Sample Available', '1-2 Weeks Lead Time', 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&q=80&w=1200', '["https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&q=80&w=1200"]', 1, 1, 1, 1),
('nh-103', 'Solstice Bouclé Channel Bed', 'solstice-boucle-channel-bed', 'NH-BD-03', 'Bedroom', 'Upholstered Beds', 'Architectural channel-tufted king bed upholstered in heavy-weight cream bouclé with integrated LED perimeter glow accenting.', 'King size channel-tufted bouclé shelter bed with low profile silhouette.', 'Cream Bouclé, Walnut Accents', 'Ivory / Cream', 'Soft Bouclé', '88"W x 92"L x 54"H', '["Deep vertical channel tufting on headboard", "Integrated concealed LED nightlight channel", "Slat system requires no box spring"]', '{"Frame":"Plywood & Solid Ash","Bed Size":"King (Also available in Queen)","Clearance Under Bed":"4 inches"}', 'In Stock', 'Immediate GTA Delivery', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=1200', '["https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&q=80&w=1200"]', 1, 0, 1, 1);

-- Seed Site Settings
INSERT INTO `site_settings` (`id`, `brand_name`, `domain`, `phone`, `whatsapp_number`, `email`, `address`, `settings_json`) VALUES
(1, 'NORTH HAVEN', 'northhavenca.com', '+1 438-985-7452', '+14389857452', 'Info@northhavenca.com', '120 Norfinch Dr, North York, ON M3N, Canada', '{"brandName":"NORTH HAVEN","domain":"northhavenca.com","phone":"+1 438-985-7452","whatsAppNumber":"+14389857452","email":"Info@northhavenca.com","showroomAddress":"120 Norfinch Dr, North York, ON M3N 1X1","showroomHours":"Mon-Sat: 10am - 7pm | Sun: 11am - 5pm","header":{"announcementText":"Visit Our North York Showroom at 120 Norfinch Dr • White Glove Delivery Across GTA","showAnnouncement":true,"logoText":"NORTH HAVEN","logoSubtext":"FINE FURNITURE & SHOWROOM","enableWhatsApp":true,"enableAIChat":true},"footer":{"aboutText":"North Haven is Toronto\'s premier destination for luxury handcrafted furniture, custom sectionals, slab marble dining tables, and bedroom suites. Modeled after North Haven excellence.","copyrightText":"© 2026 North Haven Fine Furniture. All rights reserved."}}');

-- Seed Header Settings
INSERT INTO `header_settings` (`id`, `logo_text`, `logo_subtext`, `announcement_text`, `show_announcement`, `enable_whatsapp`, `enable_ai_chat`) VALUES
(1, 'NORTH HAVEN', 'FINE FURNITURE & SHOWROOM', 'Visit Our North York Showroom at 120 Norfinch Dr • White Glove Delivery Across GTA', 1, 1, 1);

-- Seed AI Settings
INSERT INTO `ai_settings` (`id`, `bot_name`, `welcome_message`, `system_instructions`, `suggested_questions_json`, `model_alias`) VALUES
(1, 'NORTH HAVEN CONCIERGE', 'Welcome to North Haven Fine Furniture! I am your AI Showroom Assistant. How can I help you explore our handcrafted sectionals, dining tables, or custom upholstery at 120 Norfinch Dr?', 'You are North Haven\'s luxury furniture concierge. Help customers find living room, bedroom, and dining furniture in our live catalog. Mention 120 Norfinch Dr showroom, WhatsApp inquiries, and exact specs.', '["I need a large curved sectional for a living room.", "What marble dining tables do you have in stock?", "Which beds feature bouclé fabric?"]', 'gemini-3.6-flash');

COMMIT;
SET FOREIGN_KEY_CHECKS = 1;
