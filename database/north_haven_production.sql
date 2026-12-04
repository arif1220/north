-- ====================================================================
-- NORTH HAVEN FINE FURNITURE - CANONICAL PRODUCTION MYSQL / MARIADB DUMP
-- Target Database: u463894253_NorthHavenCa2
-- Target User: u463894253_northhavenca
-- Hostinger Shared Hosting Compatible (PHP 8.0+ / MySQL 5.7+ / MariaDB)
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
-- 1. Table structure for table `users`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(100) NOT NULL UNIQUE,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) DEFAULT 'admin',
  `auth_token` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed initial unclaimed admin record; claim/set password on first login via /admin/login
INSERT INTO `users` (`id`, `username`, `email`, `password_hash`, `role`) VALUES
(1, 'admin', 'admin@northhavenca.com', '__UNCLAIMED__', 'admin');

-- --------------------------------------------------------
-- 2. Table structure for table `categories`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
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

INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image`, `subcategories_json`, `display_order`) VALUES
('cat-1', 'Sofas & Sectionals', 'sofas-and-sectionals', 'Modular sectionals, reversible pull-out sleeper sectionals, power reclining sets, and tailored sofas.', '/assets/images/hero_luna_sectional_1796358996933.jpg', '["Sectionals","Pull-Out Sleeper Sectionals","Sofas","Power Reclining Sets","Sofa Beds & Futons"]', 1),
('cat-2', 'Mattresses', 'mattresses', 'Hybrid pocket-coil, orthopedic firm, and pressure-relieving plush mattresses with a 120-night trial.', '/assets/images/product_royal_mattress_1796358997224.jpg', '["Hybrid Mattresses","Plush Memory Foam","Orthopedic Support"]', 2),
('cat-3', 'Beds & Bedroom Sets', 'beds-and-bedroom-sets', 'Complete contemporary bedroom suites, sleigh beds, custom LED wingback storage beds, and upholstered frames.', '/assets/images/product_bedroom_suite_1796391227352.jpg', '["Bedroom Suites","Upholstered Beds","LED & Storage Beds","Sleigh Beds"]', 3),
('cat-7', 'Bunk Beds & Bedframes', 'bunk-beds', 'Solid wood storage staircase bunk beds, steel twin bunk frames, and heavy-duty foundations.', '/assets/images/category_bunk_bed_1796391226305.jpg', '["Staircase Bunks","Metal Bunks & Bedframes"]', 4),
('cat-6', 'Dining Sets & Chairs', 'dining-sets', 'Sintered Calacatta marble tables, solid white oak dining tables, and upholstered dining chairs.', '/assets/images/product_marble_dining_set_1796391229092.jpg', '["Marble & Glass Dining","Solid Wood Tables","Dining Chairs"]', 5),
('cat-8', 'Coffee & Occasional Tables', 'coffee-tables', '3-piece Calacatta marble & wood coffee and end table sets and console tables.', '/assets/images/category_coffee_table_set_1796391226653.jpg', '["3-Piece Table Sets","Console & Coffee Tables"]', 6),
('cat-5', 'Accent Chairs', 'accent-chairs', 'Sculptural solid walnut lounge chairs and plush swivel accents.', '/assets/images/category_accent_chair_1796358998526.jpg', '["Lounge Chairs","Swivel Chairs"]', 7),
('cat-4', 'Bedding', 'bedding', 'Stonewashed organic flax linen duvet covers, sheets, and supportive down pillows.', '/assets/images/category_bedding_linen_1796358998498.jpg', '["Linen Duvet Sets","Sheet Sets","Down Pillows"]', 8);

-- --------------------------------------------------------
-- 3. Table structure for table `products`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` VARCHAR(100) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `sku` VARCHAR(100) DEFAULT NULL,
  `category` VARCHAR(100) NOT NULL,
  `subcategory` VARCHAR(100) DEFAULT NULL,
  `description` TEXT,
  `short_description` TEXT,
  `price` VARCHAR(100) DEFAULT NULL,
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
  `tags_json` TEXT DEFAULT NULL,
  `seo_title` VARCHAR(255) DEFAULT NULL,
  `seo_description` TEXT DEFAULT NULL,
  `is_featured` TINYINT(1) DEFAULT 0,
  `is_bestseller` TINYINT(1) DEFAULT 0,
  `is_new` TINYINT(1) DEFAULT 0,
  `published` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `category` (`category`),
  KEY `slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `products` (`id`, `name`, `slug`, `sku`, `category`, `subcategory`, `description`, `short_description`, `price`, `material`, `color`, `finish`, `dimensions`, `features_json`, `specifications_json`, `availability`, `lead_time`, `image`, `gallery_json`, `tags_json`, `seo_title`, `seo_description`, `is_featured`, `is_bestseller`, `is_new`, `published`) VALUES
('nh-101', 'Luna Modular Sectional Sofa', 'luna-modular-sectional-sofa', 'NH-SOF-101', 'Sofas & Sectionals', 'Sectionals', 'Designed around relaxed Canadian living, the Luna Modular Sectional Sofa features deep modular cushions wrapped in stain-resistant oatmeal boucle linen, kiln-dried solid birch joinery, and sculpted walnut support legs.', 'Modular oatmeal boucle sectional with deep lounge cushions and solid hardwood framing.', '$1,899', 'Performance Oatmeal Boucle, Kiln-Dried Solid Birch', 'Warm Oatmeal Cream', 'Matte Natural Linen Weave', '112" W x 84" D x 31" H (Seat Depth: 25")', '["Modular reversible chaise configuration","Spill-resistant performance woven upholstery","Kiln-dried solid Canadian hardwood frame","High-resilience multi-density plush foam cushions"]', '{"Frame Material":"Kiln-Dried Solid Birch","Upholstery":"Performance Boucle Linen","Seat Cushion":"Feather-Wrap High Resilience Core","Origin":"Crafted in Canada"}', 'In Stock', 'Free Delivery Canada Wide', '/assets/images/hero_luna_sectional_1796358996933.jpg', '["/assets/images/hero_luna_sectional_1796358996933.jpg","/assets/images/hero_banner_living_1786538805572.jpg","/assets/images/product_aria_sofa_1796358997439.jpg"]', '["Luna Sectional","Sectionals","Sofas","Bestseller"]', '', '', 1, 1, 0, 1),
('nh-102', 'Royal Comfort Hybrid Mattress', 'royal-comfort-hybrid-mattress', 'NH-MAT-102', 'Mattresses', 'Hybrid Mattresses', 'Engineered with 1,200+ individually wrapped pocket coils, a breathable diamond-quilted organic cotton top, and zoned lumbar transition foam for restorative spinal alignment and zero partner motion transfer.', 'Zoned hybrid pocket-coil mattress with breathable diamond-quilted pillow top.', 'From $699', 'Organic Quilted Cotton, Cooling Gel Foam, Encased Steel Coils', 'Crisp Ivory & Charcoal Knit Trim', 'Tailored Diamond-Quilted Top', 'Twin / Double / Queen (60"x80"x13.5") / King (76"x80"x13.5")', '["120-Night Risk-Free Sleep Trial","15-Year North Haven Structural Warranty","5-Zone lumbar pocket coil alignment system","Zero motion transfer edge-to-edge reinforcement"]', '{"Firmness":"Medium-Firm (6.5 / 10)","Profile Height":"13.5 Inches","Sizes":"Twin, Double, Queen, King","Trial & Warranty":"120-Night Trial • 15-Year Warranty"}', 'In Stock', 'Free Delivery Canada Wide', '/assets/images/product_royal_mattress_1796358997224.jpg', '["/assets/images/product_royal_mattress_1796358997224.jpg","/assets/images/product_cloud_mattress_1796358996894.jpg"]', '["Mattress","Hybrid","Royal Comfort","Bestseller"]', '', '', 1, 1, 0, 1),
('nh-103', 'Cloud Plush Eurotop Mattress', 'cloud-plush-eurotop-mattress', 'NH-MAT-103', 'Mattresses', 'Plush Memory Foam', 'Built for weightless pressure relief, the Cloud Plush Eurotop Mattress pairs airy gel-infused memory foam layers with contoured support cores that adapt seamlessly to side and combination sleepers.', 'Ultra-plush pressure-relieving Eurotop mattress with cooling organic knit cover.', 'From $899', 'Cashmere-Blend Knit, Cooling Gel Memory Foam, Pocket Coils', 'Warm Cream & Stone Piping', 'Plush Quilted Eurotop', 'Twin / Double / Queen (60"x80"x14.5") / King (76"x80"x14.5")', '["Deep pressure relief for shoulders and hips","Breathable open-cell gel temperature regulation","Backed by our 120-Night Trial & 15-Year Warranty","CertiPUR-US certified eco-conscious foams"]', '{"Firmness":"Plush Medium (5 / 10)","Profile Height":"14.5 Inches","Cover":"Removable Breathable Organic Blend"}', 'In Stock', 'Free Delivery Canada Wide', '/assets/images/product_cloud_mattress_1796358996894.jpg', '["/assets/images/product_cloud_mattress_1796358996894.jpg","/assets/images/product_royal_mattress_1796358997224.jpg"]', '["Mattress","Plush","Cloud Plush","Bestseller"]', '', '', 1, 1, 0, 1),
('nh-104', 'Aria Tailored Linen Sofa', 'aria-tailored-linen-sofa', 'NH-SOF-104', 'Sofas & Sectionals', 'Sofas', 'Refined architectural lines meet everyday sink-in comfort. The Aria Tailored Linen Sofa pairs tailored Belgian-inspired linen upholstery with slim solid walnut legs and a generous lounge chaise.', 'Tailored cream linen chaise sofa perched on solid American walnut legs.', '$1,599', 'Belgian Weave Linen, Solid American Walnut Frame', 'Alabaster Linen', 'Hand-Rubbed Satin Walnut Legs', '92" W x 62" D x 32" H', '["Tailored removable & cleanable seat cushion covers","Solid kiln-dried walnut plinth and legs","Compact footprint ideal for modern living rooms and condos","High-density responsive seat cores"]', '{"Seating Capacity":"3-4 Adults","Upholstery":"Stain-Resistant Performance Linen","Legs":"Solid American Walnut"}', 'In Stock', '3-5 Business Days', '/assets/images/product_aria_sofa_1796358997439.jpg', '["/assets/images/product_aria_sofa_1796358997439.jpg","/assets/images/hero_luna_sectional_1796358996933.jpg"]', '["Sofa","Aria Sofa","Linen","Bestseller"]', '', '', 1, 1, 0, 1),
('nh-109', 'Norfinch Reversible Pull-Out Sleeper Sectional', 'norfinch-reversible-pull-out-sleeper-sectional', 'NH-SOF-109', 'Sofas & Sectionals', 'Pull-Out Sleeper Sectionals', 'Engineered for effortless entertaining and overnight hosting, the Norfinch Sleeper Sectional converts in seconds from a tailored L-shaped lounge into a full pull-out guest bed, complete with a hidden hydraulic storage chaise for blankets and pillows.', 'Reversible L-shaped pull-out sleeper sectional with hidden storage chaise.', '$1,699', 'Heathered Performance Chenille, Solid Oak Plinth, Steel Glider Track', 'Warm Stone Grey', 'Textured Matte Chenille & Light Oak', '90" W x 60" D x 34" H (Sleeper Open: 80" x 54")', '["Smooth pull-out steel rail sleeper drawer converts in seconds","Reversible left or right chaise with cavernous hidden storage","3 plush lumbar throw pillows included","Kiln-dried solid hardwood frame built in Canada"]', '{"Configuration":"Reversible Left/Right Storage Chaise","Mechanism":"Heavy-Duty Pull-Out Sleeper Trundle","Seating":"4 Adults / Sleeps 2 Comfortably"}', 'In Stock', '2-4 Business Days', '/assets/images/product_pullout_sectional_1796391227211.jpg', '["/assets/images/product_pullout_sectional_1796391227211.jpg","/assets/images/hero_banner_living_1786538805572.jpg"]', '["Pull-Out Sectional","Sleeper Sofa","Storage Chaise","Sectionals"]', '', '', 1, 0, 1, 1),
('nh-110', 'St. Clair Power Reclining Sofa & Loveseat Set', 'st-clair-power-reclining-sofa-set', 'NH-SOF-110', 'Sofas & Sectionals', 'Power Reclining Sets', 'Cinema-grade ergonomic comfort meets refined living room tailoring. Features dual Whisper-Quiet power reclining motors, articulated power headrests, concealed USB-C charging ports, and plush channeled backrests.', 'Dual-motor power reclining living room sofa set with power headrests and USB-C.', '$2,499', 'Breathable Performance Leatherette, Steel Reclining Mechanism', 'Warm Espresso Taupe', 'Soft-Touch Top-Grain Matte', 'Sofa: 86" W x 39" D x 41" H | Loveseat: 64" W x 39" D x 41" H', '["Zero-wall clearance smooth power recline + power headrest","Integrated USB-A & USB-C side control panels","High-density pocket-coil core seating prevents sagging","Available as 3-Seat Sofa, Console Loveseat, or Complete Set"]', '{"Recline Type":"Electric Power Motion + Power Headrest","Frame":"Reinforced Kiln-Dried Hardwood & Tubular Steel","Wall Clearance":"4 Inches"}', 'In Stock', '3-5 Business Days', '/assets/images/hero_banner_living_1786538805572.jpg', '["/assets/images/hero_banner_living_1786538805572.jpg","/assets/images/product_pullout_sectional_1796391227211.jpg"]', '["Recliner","Power Reclining","Sofa Set","Living Room"]', '', '', 0, 0, 1, 1),
('nh-111', 'Yorkville Tufted Convertible Sofa Bed', 'yorkville-tufted-convertible-sofa-bed', 'NH-SOF-111', 'Sofas & Sectionals', 'Sofa Beds & Futons', 'Tailored split-back click-clack convertible sofa bed crafted for modern condos, studios, and multipurpose guest suites. Transitions cleanly between upright lounging, relaxed recline, and flat guest sleeping.', 'Compact 3-position tufted linen click-clack sleeper sofa with walnut taper legs.', '$899', 'Woven Oatmeal Linen, Solid Rubberwood Tapered Legs', 'Warm Sand Grey', 'Matte Linen / Espresso Walnut Legs', '81" W x 35" D x 33" H (Open Flat: 81" x 44")', '["Split backrest adjusts independently to 3 locking angles","Button-tufted tailored cushions over pocketed comfort coils","Fold-down central beverage armrest console","Compact doorway-friendly box packaging"]', '{"Mechanism":"3-Position Click-Clack Multi-Angle Hinge","Weight Capacity":"650 lbs","Ideal For":"Condos, Guest Rooms, Home Offices"}', 'In Stock', '2-3 Business Days', '/assets/images/product_aria_sofa_1796358997439.jpg', '["/assets/images/product_aria_sofa_1796358997439.jpg","/assets/images/product_pullout_sectional_1796391227211.jpg"]', '["Sofa Bed","Futon","Sleeper","Condo Friendly"]', '', '', 0, 0, 0, 1),
('nh-105', 'Chateau Upholstered Platform Bed', 'chateau-upholstered-platform-bed', 'NH-BED-105', 'Beds & Bedroom Sets', 'Upholstered Beds', 'Transform your bedroom sanctuary with our signature Chateau Upholstered Platform Bed featuring tailored cushioned side rails, solid birch slat foundation, and warm neutral performance fabric.', 'Architectural upholstered platform bed with solid birch slat support.', '$1,499', 'Warm Boucle Upholstery, Solid Birch Slat System', 'Warm Sand Ivory', 'Tailored French Seam Upholstery', 'Double / Queen (66" W x 86" L) / King (82" W x 86" L)', '["No box spring required — reinforced multi-slat foundation","Noise-free steel corner bracket joinery","Low-profile timeless silhouette"]', '{"Sizes Available":"Double / Queen / King","Slat System":"Kiln-Dried Solid Birch","Assembly":"White-Glove Service Available"}', 'In Stock', '2-5 Business Days', '/assets/images/category_bedroom_1786538819887.jpg', '["/assets/images/category_bedroom_1786538819887.jpg"]', '["Bed","Bedroom","Platform Bed","Upholstered"]', '', '', 1, 0, 0, 1),
('nh-112', 'Ashford Contemporary 5-Piece Bedroom Suite', 'ashford-contemporary-bedroom-suite', 'NH-BED-112', 'Beds & Bedroom Sets', 'Bedroom Suites', 'A sleek, hardware-free architectural bedroom collection crafted in weathered ash grey veneer over kiln-dried Asian hardwood. Complete with a low-profile storage platform bed (footboard storage drawers + full wooden slat kit), handleless 6-drawer dresser with framed mirror, and matching nightstands.', 'Handleless weathered ash bedroom suite featuring footboard storage drawers, dresser, mirror, and nightstands.', '$2,599', 'Weathered Ash Wood Veneer, Solid Hardwood Core, English Dovetail Drawers', 'Weathered Ash Grey', 'Brushed Matte Wood Grain', 'Queen Bed: 64"W x 85"L | Dresser: 60"W x 17"D x 37"H', '["Clean handleless mitered drawer fronts for modern restraint","Built-in twin footboard storage drawers on heavy-duty glides","Full wooden slat system included — no box spring needed","Suite includes Storage Bed, 6-Drawer Dresser, Mirror, and 2 Nightstands"]', '{"Included Pieces":"Bed, Dresser, Mirror, 2 Nightstands (5-Drawer Chest Optional)","Bed Sizes":"Queen / King","Box Spring Required":"No — Complete Slat System Included"}', 'In Stock', '3-5 Business Days', '/assets/images/product_bedroom_suite_1796391227352.jpg', '["/assets/images/product_bedroom_suite_1796391227352.jpg","/assets/images/category_bedroom_1786538819887.jpg"]', '["Bedroom Set","Ashford","Storage Bed","Dresser"]', '', '', 1, 0, 1, 1),
('nh-113', 'Wellington Sleigh Solid Wood Bedroom Set', 'wellington-sleigh-bedroom-set', 'NH-BED-113', 'Beds & Bedroom Sets', 'Sleigh Beds', 'Inspired by timeless Louis Philippe proportions, the Wellington Bedroom Set showcases gentle sweeping sleigh curves, stepped crown moldings, antique brushed brass pull handles, and dovetailed storage across dressers, chests, and nightstands.', 'Classic gently curving solid wood sleigh bed with matching molded 6-drawer dresser and mirror.', '$2,399', 'Solid Asian Hardwood & Choice Veneers, Brushed Brass Hardware', 'Available in Dark Cherry, Classic White, or Warm Grey', 'Satin Hand-Rubbed Lacquer', 'Twin / Double / Queen (64"W x 90"L) / King (80"W x 90"L)', '["Iconic curved sleigh headboard and matching low footboard","Center-guided solid wood drawers with antique brass pulls","Available in all four bed sizes from Twin through King","Individual Dresser, Mirror, Chest, and Nightstand pieces available"]', '{"Finish Options":"Dark Cherry, Pure White, Dove Grey","Construction":"Mortise & Tenon Joinery","Sizes":"Twin, Double, Queen, King"}', 'In Stock', '3-6 Business Days', '/assets/images/category_bedroom_1786538819887.jpg', '["/assets/images/category_bedroom_1786538819887.jpg","/assets/images/product_bedroom_suite_1796391227352.jpg"]', '["Sleigh Bed","Bedroom Set","Cherry","White","Classic"]', '', '', 0, 0, 0, 1),
('nh-114', 'Champagne Wingback LED Halo Storage Bed', 'champagne-wingback-led-storage-bed', 'NH-BED-114', 'Beds & Bedroom Sets', 'LED & Storage Beds', 'Custom handcrafted in Canada to anchor grand primary bedrooms. Features a 62-inch wingback vertical channel-tufted headboard framed with warm dimmable perimeter LED halo lighting, upholstered side rails, and optional gas-lift hydraulic or drawer storage.', 'Custom vertical channel-tufted champagne velvet wingback bed with ambient LED halo light.', '$1,799', 'Performance Champagne Velvet, Canadian Kiln-Dried Pine, Warm LED Halo Strip', 'Champagne Velvet (25+ Custom Fabrics at Showroom)', 'Plush Velvet / Dark Walnut Block Legs', 'Queen: 68" W x 88" L x 62" H | King: 84" W x 88" L x 62" H', '["Warm 2700K touch-dimmable LED ambient headboard perimeter lighting","Custom made in Canada with choice of 48\" to 66\" headboard height","Heavy-duty steel-reinforced center spine and solid birch slats","Upgradeable to under-bed storage drawers or lift platform"]', '{"Craftsmanship":"Custom Built in Canada","Headboard Heights":"Standard 54\" or Tall 62\" Wingback","LED Control":"Inline Warm Touch Dimmer Switch"}', 'Custom Order', '2-3 Weeks Custom Crafted', '/assets/images/product_led_storage_bed_1796391228695.jpg', '["/assets/images/product_led_storage_bed_1796391228695.jpg","/assets/images/category_bedroom_1786538819887.jpg"]', '["LED Bed","Wingback Bed","Custom Bed","Tufted","Canadian Made"]', '', '', 1, 0, 1, 1),
('nh-115', 'Muskoka Twin-Over-Full Staircase Bunk Bed', 'muskoka-twin-over-full-staircase-bunk-bed', 'NH-BNK-115', 'Bunk Beds & Bedframes', 'Staircase Bunks', 'Designed for safety, everyday practicality, and enduring style. Constructed from 100% kiln-dried solid pine and hardwood in warm espresso walnut or crisp white, featuring an integrated storage staircase with 4 full-depth drawers and full-length upper guardrails.', 'Solid hardwood Twin-over-Full bunk bed with integrated 4-drawer storage staircase.', '$1,399', '100% Solid Kiln-Dried Pine & Hardwood, Steel Barrel Nut Bolts', 'Warm Walnut Espresso / Classic White', 'Child-Safe Non-Toxic Satin Lacquer', '98" L x 58" W x 65" H (Fits Twin Top + Double Bottom)', '["Reversible storage staircase installs cleanly on left or right side","4 deep dovetailed staircase drawers + built-in display cubby","Full slat rolls included top and bottom — zero box spring needed","Convertible design separates into two standalone beds later"]', '{"Top Bunk Capacity":"275 lbs (Twin)","Bottom Bunk Capacity":"450 lbs (Full / Double)","Optional Add-On":"Under-Bed Rolling Storage Trundle"}', 'In Stock', '3-5 Business Days', '/assets/images/category_bunk_bed_1796391226305.jpg', '["/assets/images/category_bunk_bed_1796391226305.jpg"]', '["Bunk Bed","Staircase Bunk","Kids Bedroom","Solid Wood"]', '', '', 1, 0, 1, 1),
('nh-116', 'Aurora Heavy-Gauge Steel Twin-Over-Twin Bunk', 'aurora-steel-twin-bunk-bed', 'NH-BNK-116', 'Bunk Beds & Bedframes', 'Metal Bunks & Bedframes', 'Clean-lined tubular heavy-gauge powder-coated steel bunk bed engineered for quiet durability in guest cottages, youth rooms, and loft apartments. Features welded safety guardrails, integrated wide-step ladder, and rigid steel mattress support decks.', 'Heavy-gauge powder-coated steel Twin-over-Twin bunk frame with integrated ladder.', '$649', '2-Inch Heavy-Gauge Tubular Steel, Electrostatic Powder Coat', 'Matte Charcoal Slate', 'Scratch-Resistant Powder Coat', '79" L x 42" W x 64" H (Separates into 2 Twin Frames)', '["22 integrated steel slats per bunk — no foundation needed","Anti-squeak nylon bushing joints for silent rest","Wide flat ladder treads comfortable on bare feet","Matches our universal Heavy-Duty Metal Bedframes"]', '{"Config":"Twin over Twin (Also Available Twin over Full)","Tube Gauge":"1.2mm Structural Carbon Steel","Box Spring Required":"None"}', 'In Stock', '2-4 Business Days', '/assets/images/category_bunk_bed_1796391226305.jpg', '["/assets/images/category_bunk_bed_1796391226305.jpg"]', '["Steel Bunk","Bedframe","Twin Bunk","Metal Frame"]', '', '', 0, 0, 0, 1),
('nh-117', 'Calacatta Sintered Stone 7-Piece Dining Set', 'calacatta-sintered-stone-dining-set', 'NH-DNG-117', 'Dining Sets & Chairs', 'Marble & Glass Dining', 'A dramatic dining centerpiece pairing a heat-proof, stain-proof Calacatta porcelain sintered stone slab top with an architectural matte bronze pedestal base and six tailored linen & brushed brass dining chairs.', 'Heat-proof Calacatta marble-vein sintered stone dining table with 6 upholstered chairs.', '$2,149', '12mm Sintered Porcelain Stone, Architectural Steel Pedestal, Linen Chairs', 'Calacatta White Gold / Antique Bronze', 'Matte Velvet-Touch Honed Stone', 'Table: 79" L x 39" W x 30" H (Seats 6-8)', '["Scratch-proof, heat-resistant, and non-porous sintered stone surface","Chamfered safety corners with architectural butterfly pedestal legs","Includes 6 curved ergonomic oatmeal linen dining chairs","Wipes effortlessly clean with zero sealing required"]', '{"Top Material":"Calacatta Sintered Stone (Zero Maintenance)","Base":"Sculptural Powder-Coated Bronze Steel","Chair Upholstery":"Performance Oatmeal Linen & Brass"}', 'In Stock', '3-5 Business Days', '/assets/images/product_marble_dining_set_1796391229092.jpg', '["/assets/images/product_marble_dining_set_1796391229092.jpg","/assets/images/category_dining_1786538832000.jpg"]', '["Marble Dining","Sintered Stone","Dining Set","Dining Chairs"]', '', '', 1, 0, 1, 1),
('nh-108', 'Montcalm Solid Oak Dining Set', 'montcalm-solid-oak-dining-set', 'NH-DNG-108', 'Dining Sets & Chairs', 'Solid Wood Tables', 'Crafted from sustainably harvested solid white oak paired with upholstered dining armchairs. Built to host intimate dinners and celebratory gatherings alike.', 'Solid European white oak dining table and matching upholstered dining chairs.', '$2,299', 'Solid European White Oak, Performance Linen', 'Smoked Natural Oak', 'Low-Sheen Protective Matte Seal', 'Table: 86" L x 40" W x 30" H (Seats 6-8)', '["Sustainable FSC-certified solid white oak lumber","Scratch-resistant satin water-based finish","Includes matching set of 6 upholstered chairs"]', '{"Table Seating":"6-8 Guests","Lumber":"Solid White Oak"}', 'In Stock', '3-5 Business Days', '/assets/images/category_dining_1786538832000.jpg', '["/assets/images/category_dining_1786538832000.jpg","/assets/images/product_marble_dining_set_1796391229092.jpg"]', '["Dining Set","Solid Oak","Dining Room"]', '', '', 1, 0, 0, 1),
('nh-118', 'Kensington 3-Piece Marble & Brass Table Set', 'kensington-3pc-marble-table-set', 'NH-COF-118', 'Coffee & Occasional Tables', '3-Piece Table Sets', 'Elevate your living room arrangement with this matched 3-piece occasional table suite. Features one generous oval Calacatta marble-finish coffee table and two cylindrical side end tables anchored on tapered brushed antique brass legs.', '3-piece Calacatta oval coffee table & twin round end tables with brushed brass legs.', '$799', 'Genuine/Engineered Calacatta Marble Top, Brushed Antique Brass Steel', 'Calacatta Ivory / Brushed Gold Brass', 'Sealed High-Clarity Stone Polish', 'Coffee: 48"L x 26"W x 18"H | 2x End Tables: 20"Dia x 22"H', '["Includes 1 Oval Coffee Table and 2 Matching End Tables","Rounded beveled perimeter edges ideal for family living rooms","Moisture-resistant sealed stone tops protect against cup rings","Adjustable floor-leveler feet protect hardwood floors"]', '{"Set Includes":"1 Coffee Table + 2 End Tables","Frame":"Tapered Brushed Antique Brass","Assembly":"10-Minute Tool-Light Leg Attachment"}', 'In Stock', '2-3 Business Days', '/assets/images/category_coffee_table_set_1796391226653.jpg', '["/assets/images/category_coffee_table_set_1796391226653.jpg"]', '["Coffee Table","3-Piece Set","End Tables","Marble","Brass"]', '', '', 1, 0, 1, 1),
('nh-119', 'Halifax 3-Piece Wood Coffee & End Table Set', 'halifax-wood-coffee-end-table-set', 'NH-COF-119', 'Coffee & Occasional Tables', 'Console & Coffee Tables', 'Warm plank-top occasional table collection showcasing subtle distressed wood grain, lower display shelving for coffee-table books, and clean block legs built from solid pine and birch veneers.', '3-piece warm walnut wood coffee and matching end table set with lower display shelves.', '$649', 'Solid Pine & Ash Veneers, Cast Iron Accent Corners', 'Warm Driftwood Oak', 'Wire-Brushed Matte Polyurethane', 'Coffee: 48" x 24" x 18" | End Tables (x2): 22" x 22" x 23"', '["Full lower shelf tiers keep magazines and remotes neatly stored","Matched 3-piece coffee + twin end table ensemble","Optional matching sofa console table available in showroom"]', '{"Pieces":"1 Coffee Table + 2 End Tables","Wood Tone":"Warm Driftwood / Smoky Walnut"}', 'In Stock', '2-4 Business Days', '/assets/images/hero_banner_living_1786538805572.jpg', '["/assets/images/hero_banner_living_1786538805572.jpg","/assets/images/category_coffee_table_set_1796391226653.jpg"]', '["Coffee Table","Console Table","Wood Table Set"]', '', '', 0, 0, 0, 1),
('nh-107', 'Belgrave Sculptural Lounge Chair', 'belgrave-sculptural-lounge-chair', 'NH-CHR-107', 'Accent Chairs', 'Lounge Chairs', 'Sculptural solid walnut frame cradling an enveloping taupe boucle seat. Designed to anchor a reading corner, primary bedroom, or living room seating arrangement.', 'Warm walnut architectural frame paired with deeply cushioned taupe boucle.', '$749', 'Solid American Walnut, Performance Taupe Boucle', 'Warm Charcoal Taupe / Walnut', 'Hand-Rubbed Oil Walnut', '31" W x 33" D x 31" H', '["Ergonomic sculpted backrest and padded armrests","Mortise-and-tenon solid walnut frame","High-abrasion residential & hospitality fabric"]', '{"Frame":"Solid American Walnut","Weight Capacity":"320 lbs"}', 'In Stock', '2-4 Business Days', '/assets/images/category_accent_chair_1796358998526.jpg', '["/assets/images/category_accent_chair_1796358998526.jpg"]', '["Accent Chair","Lounge Chair","Walnut"]', '', '', 0, 0, 1, 1),
('nh-106', 'Organic Washed Linen Duvet Set', 'organic-washed-linen-duvet-set', 'NH-BDD-106', 'Bedding', 'Linen Duvet Sets', 'Stonewashed European flax linen woven for effortless drape, natural thermoregulation, and cloud-soft texture that grows even softer with every wash.', 'Stonewashed 100% organic flax linen duvet cover and two matching shams.', '$289', '100% OEKO-TEX Certified European Flax Linen', 'Warm Oatmeal & Pure White', 'Stonewashed Matte Finish', 'Queen (90" x 92") | King (106" x 92")', '["Breathable all-season temperature regulation","Interior corner duvet ties and hidden coconut buttons","Includes duvet cover and two envelope pillow shams"]', '{"Weave Weight":"175 GSM Luxury Linen","Certification":"OEKO-TEX Standard 100"}', 'In Stock', '1-3 Business Days', '/assets/images/category_bedding_linen_1796358998498.jpg', '["/assets/images/category_bedding_linen_1796358998498.jpg"]', '["Bedding","Linen","Duvet Set"]', '', '', 0, 0, 1, 1),
('nh-120', 'Orthopedic Posture-Core Firm Mattress', 'orthopedic-posture-core-firm-mattress', 'NH-MAT-120', 'Mattresses', 'Orthopedic Support', 'Extra-firm spinal support engineered for back and stomach sleepers seeking crisp, buoyant alignment without sinking. Built with reinforced perimeter edge coils and high-density Canadian foam.', 'Extra-firm orthopedic continuous-coil mattress with high-density edge perimeter support.', 'From $649', 'High-Density Support Foam, Tempered Steel Coils, Breathable Knit', 'Alabaster & Slate Trim', 'Firm Tight-Top Quilted Surface', 'Twin / Double / Queen (60"x80"x12") / King (76"x80"x12")', '["Designed for firm lumbar alignment & chronic back comfort","Zero box spring needed with any North Haven platform bed","120-Night Home Trial & 15-Year Warranty included"]', '{"Firmness":"Firm (8 / 10)","Profile Height":"12 Inches","Sizes":"Twin, Double, Queen, King"}', 'In Stock', 'Free Delivery Canada Wide', '/assets/images/product_royal_mattress_1796358997224.jpg', '["/assets/images/product_royal_mattress_1796358997224.jpg","/assets/images/product_cloud_mattress_1796358996894.jpg"]', '["Mattress","Orthopedic","Firm Support"]', '', '', 0, 0, 0, 1);

-- --------------------------------------------------------
-- 4. Table structure for table `pages`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `pages`;
CREATE TABLE `pages` (
  `id` VARCHAR(100) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `content` LONGTEXT,
  `meta_description` VARCHAR(500) DEFAULT NULL,
  `published` TINYINT(1) DEFAULT 1,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `pages` (`id`, `title`, `slug`, `content`, `meta_description`, `published`) VALUES
('page-story', 'Our Story', 'our-story', '{"text":"Founded in Canada with a passion for quiet luxury and restorative rest, North Haven crafts enduring sofas, pull-out sectionals, solid wood bedroom suites, bunk beds, sintered stone dining sets, and hybrid mattresses. Every silhouette combines kiln-dried hardwood joinery, OEKO-TEX certified textiles, and timeless proportions made for everyday living.","seoTitle":"Our Story | North Haven Fine Furniture","blocks":[],"draftBlocks":[]}', 'Discover the craftsmanship, Canadian heritage, and materials behind North Haven furniture and mattresses.', 1),
('page-why', 'Why Choose North Haven', 'why-choose-us', '{"text":"• Premium Materials: Kiln-dried birch, solid white oak, walnut veneers, Calacatta sintered stone, and breathable performance fabrics.\n• 120-Night Sleep Trial: Test any North Haven mattress at home with confidence.\n• 15-Year Warranty: Long-term protection covering structural frames and coil systems.\n• Free Delivery Canada Wide: Direct white-glove and courier options coast to coast.","seoTitle":"Why Choose Us | North Haven","blocks":[],"draftBlocks":[]}', 'Learn why thousands of Canadian households trust North Haven for sofas, mattresses, and bedroom furniture.', 1),
('page-sustainability', 'Sustainability & Materials', 'sustainability', '{"text":"We partner exclusively with responsible North American lumber mills, OEKO-TEX certified European linen weavers, and CertiPUR-US certified foam formulators free from ozone depleters and heavy metals.","seoTitle":"Sustainability | North Haven","blocks":[],"draftBlocks":[]}', 'Eco-conscious materials and responsibly sourced hardwood craftsmanship at North Haven.', 1),
('page-track', 'Track My Order', 'track-order', '{"text":"Once your furniture or mattress dispatches from our North York warehouse, our logistics coordinator sends an SMS and email tracking link with your delivery window. For live updates, call 1.800.555.1234 or message our showroom team on WhatsApp with your order reference.","seoTitle":"Track My Order | North Haven","blocks":[],"draftBlocks":[]}', 'Check dispatch and Canada-wide delivery updates for your North Haven furniture order.', 1),
('page-returns', 'Returns & Exchanges', 'returns-exchanges', '{"text":"Every North Haven mattress includes our 120-Night Sleep Trial. Furniture and bedding items eligible for return may be exchanged or refunded within 30 days in unused condition. Contact Info@northhavenca.com or call 1.800.555.1234 to arrange an effortless pickup.","seoTitle":"Returns & Exchanges | North Haven","blocks":[],"draftBlocks":[]}', 'Hassle-free returns and 120-night mattress sleep trial policy at North Haven.', 1),
('page-shipping', 'Shipping Information', 'shipping-information', '{"text":"North Haven offers Free Delivery Canada Wide on furniture and mattress orders. In-stock GTA orders typically arrive within 2–5 business days via white-glove or doorstep courier, while coast-to-coast shipments arrive in 5–10 business days.","seoTitle":"Shipping Information | North Haven","blocks":[],"draftBlocks":[]}', 'Free delivery Canada wide details and Greater Toronto Area white-glove service.', 1),
('page-faqs', 'Frequently Asked Questions', 'faqs', '{"text":"How long is the mattress trial?\nAll North Haven mattresses include a 120-night home sleep trial.\n\nDo your sofas require assembly?\nOur modular sectionals connect in minutes without tools, and optional room-of-choice assembly is available across the GTA.\n\nCan I visit in person?\nYes — visit our North York showroom at 120 Norfinch Dr 7 days a week.","seoTitle":"FAQs | North Haven","blocks":[],"draftBlocks":[]}', 'Answers to common questions about delivery, sleep trials, sizing, and warranties.', 1),
('page-warranty', '15-Year Warranty & Care Guide', 'warranty-care', '{"text":"Every North Haven mattress and kiln-dried sofa frame is backed by our 15-Year Warranty against structural defects. Spot-clean performance boucle and linen fabrics with mild soap and lukewarm water.","seoTitle":"15-Year Warranty & Care | North Haven","blocks":[],"draftBlocks":[]}', '15-year structural warranty coverage and care instructions for North Haven furniture.', 1),
('page-privacy', 'Privacy Policy', 'privacy-policy', '{"text":"North Haven respects your privacy and collects only the contact details required to fulfill furniture consultations, showroom appointments, and Canada-wide deliveries. We never sell or rent customer information.","seoTitle":"Privacy Policy | North Haven","blocks":[],"draftBlocks":[]}', 'Privacy practices for North Haven Fine Furniture customers.', 1),
('page-terms', 'Terms of Service', 'terms-of-service', '{"text":"All product dimensions, pricing, and delivery timelines are provided in Canadian Dollars (CAD). Please ensure stairwells and doorways accommodate packaged furniture dimensions prior to delivery.","seoTitle":"Terms of Service | North Haven","blocks":[],"draftBlocks":[]}', 'Customer terms of purchase and service for North Haven Fine Furniture.', 1);

-- --------------------------------------------------------
-- 5. Table structure for table `page_sections`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `page_sections`;
CREATE TABLE `page_sections` (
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

INSERT INTO `page_sections` (`id`, `page_slug`, `title`, `subtitle`, `section_type`, `content_json`, `section_order`, `enabled`) VALUES
('sec-hero', 'home', 'Elevate Your Space.\nElevate Your Life.', 'Luxury furniture, complete bedroom suites, and hybrid mattresses crafted for unmatched comfort across Canada.', 'hero', '{"content":"Free Delivery Canada Wide • 120-Night Sleep Trial • 15-Year Warranty • Secure Payments","image":"/assets/images/hero_luna_sectional_1796358996933.jpg","buttonText":"SHOP NOW","buttonUrl":"/shop","secondaryButtonText":"EXPLORE 3D STUDIO","secondaryButtonUrl":"#studio-3d"}', 1, 1),
('sec-categories', 'home', 'SHOP BY CATEGORY', 'Explore curated collections for every room', 'categories', '{"buttonText":"VIEW ALL","buttonUrl":"/shop"}', 2, 1),
('sec-studio-3d', 'home', 'INTERACTIVE 3D FURNITURE STUDIO', 'Rotate, switch upholstery finishes, and inspect internal craftsmanship in real time before bringing North Haven home.', 'studio_3d', '{"buttonText":"BROWSE FULL CATALOG","buttonUrl":"/shop"}', 3, 1),
('sec-value-props', 'home', 'THE NORTH HAVEN STANDARD', 'Handcrafted comfort backed by honest materials', 'value_props', '{}', 4, 1),
('sec-bestsellers', 'home', 'BEST SELLERS', 'Our most loved sofas, bedroom suites, and sleep essentials', 'bestsellers', '{"buttonText":"VIEW ALL","buttonUrl":"/shop"}', 5, 1),
('sec-featured', 'home', 'CURATED ROOM ESSENTIALS', 'New arrivals across Dining, Bunk Beds, Bedroom Suites & Occasional Tables', 'featured_products', '{"buttonText":"EXPLORE ALL","buttonUrl":"/shop"}', 6, 1),
('sec-promo-sleep', 'home', 'Better Sleep Starts Here', 'Experience the perfect balance of support and comfort with North Haven Mattresses.', 'promo_banner', '{"image":"/assets/images/product_royal_mattress_1796358997224.jpg","buttonText":"EXPLORE MATTRESSES","buttonUrl":"/category/mattresses"}', 7, 1),
('sec-testimonials', 'home', 'WHAT OUR CUSTOMERS SAY', '4.9 (2,500+ Reviews)', 'testimonials', '{}', 8, 1),
('sec-guarantees', 'home', 'CANADA WIDE PROMISES', 'Peace of mind with every order', 'guarantees', '{}', 9, 1),
('sec-showroom', 'home', 'VISIT OUR NORTH YORK SHOWROOM', '120 Norfinch Dr, North York, ON M3N, Canada', 'showroom_banner', '{"content":"Experience our custom sectionals, beds, bunk beds, dining sets, coffee tables, and mattresses in person. Open 7 days a week.","image":"/assets/images/product_bedroom_suite_1796391227352.jpg","buttonText":"GET SHOWROOM DIRECTIONS","buttonUrl":"/showroom"}', 10, 0);

-- --------------------------------------------------------
-- 6. Table structure for table `site_settings`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `site_settings`;
CREATE TABLE `site_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `brand_name` VARCHAR(255) DEFAULT 'NORTH HAVEN',
  `domain` VARCHAR(255) DEFAULT 'northhavenca.com',
  `phone` VARCHAR(100) DEFAULT '1.800.555.1234',
  `whatsapp_number` VARCHAR(100) DEFAULT '+14389857452',
  `email` VARCHAR(255) DEFAULT 'Info@northhavenca.com',
  `address` TEXT,
  `settings_json` LONGTEXT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `site_settings` (`id`, `brand_name`, `domain`, `phone`, `whatsapp_number`, `email`, `address`, `settings_json`) VALUES
(1, 'NORTH HAVEN', 'northhavenca.com', '1.800.555.1234', '+14389857452', 'Info@northhavenca.com', '120 Norfinch Dr, North York, ON M3N, Canada', '{"brandName":"NORTH HAVEN","domain":"northhavenca.com","phone":"1.800.555.1234","whatsAppNumber":"+14389857452","email":"Info@northhavenca.com","showroomAddress":"120 Norfinch Dr, North York, ON M3N, Canada","googleMapsEmbedUrl":"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2881.56428987402!2d-79.526233!3d43.76121!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b300f890731bd%3A0x861bc9942a78ff5a!2s120%20Norfinch%20Dr%2C%20North%20York%2C%20ON%20M3N%201X1%2C%20Canada!5e0!3m2!1sen!2sca!4v1710000000000!5m2!1sen!2sca","themeColorPrimary":"#2F2D2A","themeColorAccent":"#B4925A","header":{"announcementText":"Free Delivery Canada Wide  |  120-Night Sleep Trial  |  15-Year Warranty","showAnnouncement":true,"logoText":"NORTH HAVEN","logoSubtext":"Dream in Luxury, Sleep in Comfort.","logoImageUrl":"","phoneNumber":"1.800.555.1234","whatsAppNumber":"+14389857452","enableSearch":true,"enableWhatsApp":true,"enableAIChat":true,"navItems":[]},"footer":{"logoText":"NORTH HAVEN","aboutText":"Luxury furniture and mattresses designed for better living.","address":"120 Norfinch Dr, North York, ON M3N, Canada","phone":"1.800.555.1234","email":"Info@northhavenca.com","whatsApp":"+14389857452","hours":"Monday – Saturday: 10:00 AM – 8:00 PM | Sunday: 11:00 AM – 6:00 PM","copyright":"© 2026 North Haven. All Rights Reserved.","socialLinks":{"facebook":"https://facebook.com/northhavenca","instagram":"https://instagram.com/northhavenca","pinterest":"https://pinterest.com/northhavenca","linkedin":"https://youtube.com/@northhavenca"},"footerColumns":[{"title":"SHOP","links":[{"label":"Sofas & Sectionals","url":"/category/sofas-and-sectionals"},{"label":"Beds & Bedroom Sets","url":"/category/beds-and-bedroom-sets"},{"label":"Bunk Beds & Bedframes","url":"/category/bunk-beds"},{"label":"Mattresses","url":"/category/mattresses"},{"label":"Dining Sets & Chairs","url":"/category/dining-sets"},{"label":"Coffee & Occasional Tables","url":"/category/coffee-tables"}]},{"title":"CUSTOMER SERVICE","links":[{"label":"Track My Order","url":"/page/track-order"},{"label":"Returns & Exchanges","url":"/page/returns-exchanges"},{"label":"Shipping Information","url":"/page/shipping-information"},{"label":"FAQs","url":"/page/faqs"},{"label":"Contact Us","url":"/contact"}]},{"title":"ABOUT US","links":[{"label":"Our Story","url":"/page/our-story"},{"label":"Why Choose Us","url":"/page/why-choose-us"},{"label":"Sustainability","url":"/page/sustainability"},{"label":"North York Showroom","url":"/showroom"},{"label":"15-Year Warranty","url":"/page/warranty-care"}]}]},"theme":{"primaryColor":"#2F2D2A","accentColor":"#B4925A","bgColor":"#FAF8F4","surfaceColor":"#FFFFFF","textColor":"#2F2D2A","mutedTextColor":"#6D655C","buttonBg":"#B4925A","buttonText":"#FFFFFF","borderRadius":"6px","buttonRadius":"4px","fontHeading":"Playfair Display","fontBody":"Plus Jakarta Sans"}}');

-- --------------------------------------------------------
-- 7. Table structure for table `media`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `media`;
CREATE TABLE `media` (
  `id` VARCHAR(100) NOT NULL,
  `file_name` VARCHAR(255) NOT NULL,
  `file_path` VARCHAR(500) NOT NULL,
  `file_type` VARCHAR(100) DEFAULT 'image/jpeg',
  `file_size` VARCHAR(50) DEFAULT '0 KB',
  `uploaded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 8. Table structure for table `contact_inquiries`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `contact_inquiries`;
CREATE TABLE `contact_inquiries` (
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
-- 9. Table structure for table `ai_settings`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `ai_settings`;
CREATE TABLE `ai_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `enabled` TINYINT(1) DEFAULT 1,
  `bot_name` VARCHAR(100) DEFAULT 'North Haven Concierge',
  `welcome_message` TEXT,
  `system_instructions` LONGTEXT,
  `suggested_questions_json` TEXT,
  `whatsapp_cta_text` VARCHAR(255) DEFAULT 'Inquire on WhatsApp (+1 438-985-7452)',
  `model_alias` VARCHAR(100) DEFAULT 'gemini-4-hydrogen',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `ai_settings` (`id`, `enabled`, `bot_name`, `welcome_message`, `system_instructions`, `suggested_questions_json`, `whatsapp_cta_text`, `model_alias`) VALUES
(1, 1, 'North Haven Concierge', 'Hello! Welcome to North Haven. How can I help you choose the right sofa, bedroom suite, bunk bed, dining table, or mattress today?', 'You are the official Furniture & Sleep Concierge for NORTH HAVEN (northhavenca.com). Be warm, articulate, and helpful. Reference our real catalog items (Luna Modular Sectional Sofa, Norfinch Reversible Pull-Out Sleeper Sectional, St. Clair Power Reclining Sofa Set, Ashford Contemporary 5-Piece Bedroom Suite, Wellington Sleigh Solid Wood Bedroom Set, Champagne Wingback LED Halo Storage Bed, Muskoka Twin-Over-Full Staircase Bunk Bed, Calacatta Sintered Stone Dining Set, Kensington 3-Piece Marble & Brass Table Set, Royal Comfort Mattress, Cloud Plush Mattress) and mention our 120-night sleep trial, 15-year warranty, free Canada-wide delivery, and North York showroom at 120 Norfinch Dr.', '["Show me pull-out sleeper sectionals with storage","Compare Ashford vs Wellington Bedroom Suites","Tell me about the Muskoka Staircase Bunk Bed","Where is your North York showroom located?"]', 'Inquire on WhatsApp (+1 438-985-7452)', 'gemini-4-hydrogen');

-- --------------------------------------------------------
-- 10. Table structure for table `ai_conversations`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `ai_conversations`;
CREATE TABLE `ai_conversations` (
  `id` VARCHAR(100) NOT NULL,
  `session_id` VARCHAR(100) DEFAULT NULL,
  `user_message` TEXT NOT NULL,
  `ai_reply` LONGTEXT NOT NULL,
  `recommended_product_ids` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `session_id` (`session_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;
SET FOREIGN_KEY_CHECKS = 1;
