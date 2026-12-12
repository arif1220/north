import { Product, Category, HomepageSection, SiteSettings, AISettings, CustomPage, ThemeSettings } from '../types';
import { IMPORTED_CATALOG_PRODUCTS } from './importedCatalog';

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  primaryColor: '#2F2D2A',
  secondaryColor: '#4A453E',
  accentColor: '#B4925A',
  bgColor: '#FAF8F4',
  surfaceColor: '#FFFFFF',
  textColor: '#2F2D2A',
  mutedTextColor: '#6D655C',
  buttonBg: '#B4925A',
  buttonText: '#FFFFFF',
  borderRadius: '6px',
  globalSpacing: '1rem',
  fontHeading: 'Playfair Display',
  fontBody: 'Plus Jakarta Sans',
  headingSizeMultiplier: 1.0,
  bodySizePx: 16,
  buttonRadius: '4px'
};

const CURATED_PRODUCTS: Product[] = [
  {
    id: 'nh-101',
    name: 'Luna Modular Sectional Sofa',
    slug: 'luna-modular-sectional-sofa',
    sku: 'NH-SOF-101',
    category: 'Sofas & Sectionals',
    subcategory: 'Sectionals',
    description:
      'Designed around relaxed Canadian living, the Luna Modular Sectional Sofa features deep modular cushions wrapped in stain-resistant oatmeal boucle linen, kiln-dried solid birch joinery, and sculpted walnut support legs.',
    shortDescription:
      'Modular oatmeal boucle sectional with deep lounge cushions and solid hardwood framing.',
    price: '$1,899',
    material: 'Performance Oatmeal Boucle, Kiln-Dried Solid Birch',
    color: 'Warm Oatmeal Cream',
    finish: 'Matte Natural Linen Weave',
    dimensions: '112" W x 84" D x 31" H (Seat Depth: 25")',
    features: [
      'Modular reversible chaise configuration',
      'Spill-resistant performance woven upholstery',
      'Kiln-dried solid Canadian hardwood frame',
      'High-resilience multi-density plush foam cushions'
    ],
    specifications: {
      'Frame Material': 'Kiln-Dried Solid Birch',
      'Upholstery': 'Performance Boucle Linen',
      'Seat Cushion': 'Feather-Wrap High Resilience Core',
      'Origin': 'Crafted in Canada'
    },
    availability: 'In Stock',
    leadTime: 'Free Delivery Canada Wide',
    image: '/assets/images/hero_luna_sectional_1796358996933.jpg',
    gallery: [
      '/assets/images/hero_luna_sectional_1796358996933.jpg',
      '/assets/images/hero_banner_living_1786538805572.jpg',
      '/assets/images/product_aria_sofa_1796358997439.jpg'
    ],
    isFeatured: true,
    isBestseller: true,
    published: true,
    tags: ['Luna Sectional', 'Sectionals', 'Sofas', 'Bestseller']
  },
  {
    id: 'nh-109',
    name: 'Norfinch NH-1226 Reversible Pull-Out Sleeper Sectional',
    slug: 'norfinch-nh-1226-reversible-pull-out-sleeper-sectional',
    sku: 'NH-SOF-109',
    category: 'Sofas & Sectionals',
    subcategory: 'Pull-Out Sleeper Sectionals',
    description:
      'All-in-one space-saving living centerpiece upholstered in soft-touch stone chenille. Features a reversible left-or-right storage chaise, smooth pull-out steel sleeper trundle bed, flip-down armrest console storage, and hidden extra seating.',
    shortDescription:
      'Reversible chenille pull-out sleeper sectional with hidden storage chaise and console arm.',
    price: '$1,699',
    material: 'High-Performance Chenille, Solid Oak Plinth, Steel Glider Track',
    color: 'Warm Stone Grey',
    finish: 'Textured Matte Chenille & Light Oak',
    dimensions: '90" W x 60" D x 34" H (Sleeper Open: 80" x 54")',
    features: [
      'Smooth pull-out steel rail sleeper drawer converts in seconds',
      'Reversible left or right chaise with cavernous hidden storage',
      'Drop-down console arm storage + 3 lumbar pillows included',
      'Kiln-dried solid hardwood frame built for daily use'
    ],
    specifications: {
      'Model Code': 'NH-1226 Series',
      'Configuration': 'Reversible Left/Right Storage Chaise',
      'Mechanism': 'Heavy-Duty Pull-Out Sleeper Trundle'
    },
    availability: 'In Stock',
    leadTime: '2-4 Business Days',
    image: '/assets/images/product_pullout_sectional_1796391227211.jpg',
    gallery: [
      '/assets/images/product_pullout_sectional_1796391227211.jpg',
      '/assets/images/hero_banner_living_1786538805572.jpg'
    ],
    isFeatured: true,
    isBestseller: true,
    isNew: true,
    published: true,
    tags: ['Pull-Out Sectional', 'NH-1226', 'Sleeper Sofa', 'Storage Chaise']
  },
  {
    id: 'nh-102',
    name: 'Royal Comfort Hybrid Mattress',
    slug: 'royal-comfort-hybrid-mattress',
    sku: 'NH-MAT-102',
    category: 'Mattresses',
    subcategory: 'Hybrid Mattresses',
    description:
      'Engineered with 1,200+ individually wrapped pocket coils, a breathable diamond-quilted organic cotton top, and zoned lumbar transition foam for restorative spinal alignment and zero partner motion transfer.',
    shortDescription:
      'Zoned hybrid pocket-coil mattress with breathable diamond-quilted pillow top.',
    price: 'From $699',
    material: 'Organic Quilted Cotton, Cooling Gel Foam, Encased Steel Coils',
    color: 'Crisp Ivory & Charcoal Knit Trim',
    finish: 'Tailored Diamond-Quilted Top',
    dimensions: 'Twin / Double / Queen (60"x80"x13.5") / King (76"x80"x13.5")',
    features: [
      '120-Night Risk-Free Sleep Trial',
      '15-Year North Haven Structural Warranty',
      '5-Zone lumbar pocket coil alignment system',
      'Zero motion transfer edge-to-edge reinforcement'
    ],
    specifications: {
      'Firmness': 'Medium-Firm (6.5 / 10)',
      'Profile Height': '13.5 Inches',
      'Sizes': 'Twin, Double, Queen, King',
      'Trial & Warranty': '120-Night Trial • 15-Year Warranty'
    },
    availability: 'In Stock',
    leadTime: 'Free Delivery Canada Wide',
    image: '/assets/images/product_royal_mattress_1796358997224.jpg',
    gallery: [
      '/assets/images/product_royal_mattress_1796358997224.jpg',
      '/assets/images/product_cloud_mattress_1796358996894.jpg'
    ],
    isFeatured: true,
    isBestseller: true,
    published: true,
    tags: ['Mattress', 'Hybrid', 'Royal Comfort', 'Bestseller']
  },
  {
    id: 'nh-103',
    name: 'Cloud Plush Eurotop Mattress',
    slug: 'cloud-plush-eurotop-mattress',
    sku: 'NH-MAT-103',
    category: 'Mattresses',
    subcategory: 'Plush Memory Foam',
    description:
      'Built for weightless pressure relief, the Cloud Plush Eurotop Mattress pairs airy gel-infused memory foam layers with contoured support cores that adapt seamlessly to side and combination sleepers.',
    shortDescription:
      'Ultra-plush pressure-relieving Eurotop mattress with cooling organic knit cover.',
    price: 'From $899',
    material: 'Cashmere-Blend Knit, Cooling Gel Memory Foam, Pocket Coils',
    color: 'Warm Cream & Stone Piping',
    finish: 'Plush Quilted Eurotop',
    dimensions: 'Twin / Double / Queen (60"x80"x14.5") / King (76"x80"x14.5")',
    features: [
      'Deep pressure relief for shoulders and hips',
      'Breathable open-cell gel temperature regulation',
      'Backed by our 120-Night Trial & 15-Year Warranty',
      'CertiPUR-US certified eco-conscious foams'
    ],
    specifications: {
      'Firmness': 'Plush Medium (5 / 10)',
      'Profile Height': '14.5 Inches',
      'Cover': 'Removable Breathable Organic Blend'
    },
    availability: 'In Stock',
    leadTime: 'Free Delivery Canada Wide',
    image: '/assets/images/product_cloud_mattress_1796358996894.jpg',
    gallery: [
      '/assets/images/product_cloud_mattress_1796358996894.jpg',
      '/assets/images/product_royal_mattress_1796358997224.jpg'
    ],
    isFeatured: true,
    isBestseller: true,
    published: true,
    tags: ['Mattress', 'Plush', 'Cloud Plush', 'Bestseller']
  },
  {
    id: 'nh-104',
    name: 'Aria Tailored Linen Sofa',
    slug: 'aria-tailored-linen-sofa',
    sku: 'NH-SOF-104',
    category: 'Sofas & Sectionals',
    subcategory: 'Sofas',
    description:
      'Refined architectural lines meet everyday sink-in comfort. The Aria Tailored Linen Sofa pairs tailored Belgian-inspired linen upholstery with slim solid walnut legs and a generous lounge chaise.',
    shortDescription:
      'Tailored cream linen chaise sofa perched on solid American walnut legs.',
    price: '$1,599',
    material: 'Belgian Weave Linen, Solid American Walnut Frame',
    color: 'Alabaster Linen',
    finish: 'Hand-Rubbed Satin Walnut Legs',
    dimensions: '92" W x 62" D x 32" H',
    features: [
      'Tailored removable & cleanable seat cushion covers',
      'Solid kiln-dried walnut plinth and legs',
      'Compact footprint ideal for modern living rooms and condos',
      'High-density responsive seat cores'
    ],
    specifications: {
      'Seating Capacity': '3-4 Adults',
      'Upholstery': 'Stain-Resistant Performance Linen',
      'Legs': 'Solid American Walnut'
    },
    availability: 'In Stock',
    leadTime: '3-5 Business Days',
    image: '/assets/images/product_aria_sofa_1796358997439.jpg',
    gallery: [
      '/assets/images/product_aria_sofa_1796358997439.jpg',
      '/assets/images/hero_luna_sectional_1796358996933.jpg'
    ],
    isFeatured: true,
    isBestseller: true,
    published: true,
    tags: ['Sofa', 'Aria Sofa', 'Linen', 'Bestseller']
  },
  {
    id: 'nh-110',
    name: 'St. Clair Power Reclining Sofa & Loveseat Set',
    slug: 'st-clair-power-reclining-sofa-set',
    sku: 'NH-SOF-110',
    category: 'Sofas & Sectionals',
    subcategory: 'Power Reclining Sets',
    description:
      'Cinema-grade ergonomic comfort meets refined living room tailoring. Features dual Whisper-Quiet power reclining motors, articulated power headrests, concealed USB-C charging ports, and plush channeled backrests.',
    shortDescription:
      'Dual-motor power reclining living room sofa set with power headrests and USB-C.',
    price: '$2,499',
    material: 'Breathable Performance Leatherette, Steel Reclining Mechanism',
    color: 'Warm Espresso Taupe',
    finish: 'Soft-Touch Top-Grain Matte',
    dimensions: 'Sofa: 86" W x 39" D x 41" H | Loveseat: 64" W x 39" D x 41" H',
    features: [
      'Zero-wall clearance smooth power recline + power headrest',
      'Integrated USB-A & USB-C side control panels',
      'High-density pocket-coil core seating prevents sagging',
      'Available as 3-Seat Sofa, Console Loveseat, or Complete Set'
    ],
    specifications: {
      'Recline Type': 'Electric Power Motion + Power Headrest',
      'Frame': 'Reinforced Kiln-Dried Hardwood & Tubular Steel',
      'Wall Clearance': '4 Inches'
    },
    availability: 'In Stock',
    leadTime: '3-5 Business Days',
    image: '/assets/images/hero_banner_living_1786538805572.jpg',
    gallery: [
      '/assets/images/hero_banner_living_1786538805572.jpg',
      '/assets/images/product_pullout_sectional_1796391227211.jpg'
    ],
    isFeatured: false,
    isNew: true,
    published: true,
    tags: ['Recliner', 'Power Reclining', 'Sofa Set', 'Living Room']
  },
  {
    id: 'nh-111',
    name: 'Yorkville Tufted Convertible Sofa Bed',
    slug: 'yorkville-tufted-convertible-sofa-bed',
    sku: 'NH-SOF-111',
    category: 'Sofas & Sectionals',
    subcategory: 'Sofa Beds & Futons',
    description:
      'Tailored split-back click-clack convertible sofa bed crafted for modern condos, studios, and multipurpose guest suites. Transitions cleanly between upright lounging, relaxed recline, and flat guest sleeping.',
    shortDescription:
      'Compact 3-position tufted linen click-clack sleeper sofa with walnut taper legs.',
    price: '$899',
    material: 'Woven Oatmeal Linen, Solid Rubberwood Tapered Legs',
    color: 'Warm Sand Grey',
    finish: 'Matte Linen / Espresso Walnut Legs',
    dimensions: '81" W x 35" D x 33" H (Open Flat: 81" x 44")',
    features: [
      'Split backrest adjusts independently to 3 locking angles',
      'Button-tufted tailored cushions over pocketed comfort coils',
      'Fold-down central beverage armrest console',
      'Compact doorway-friendly box packaging'
    ],
    specifications: {
      'Mechanism': '3-Position Click-Clack Multi-Angle Hinge',
      'Weight Capacity': '650 lbs',
      'Ideal For': 'Condos, Guest Rooms, Home Offices'
    },
    availability: 'In Stock',
    leadTime: '2-3 Business Days',
    image: '/assets/images/product_aria_sofa_1796358997439.jpg',
    gallery: [
      '/assets/images/product_aria_sofa_1796358997439.jpg',
      '/assets/images/product_pullout_sectional_1796391227211.jpg'
    ],
    published: true,
    tags: ['Sofa Bed', 'Futon', 'Sleeper', 'Condo Friendly']
  },
  {
    id: 'nh-201',
    name: 'Felicia Sculpted 5-Piece Bedroom Suite',
    slug: 'felicia-sculpted-bedroom-suite',
    sku: 'NH-BED-201',
    category: 'Beds & Bedroom Sets',
    subcategory: 'Bedroom Suites',
    description:
      'The signature Felicia Bedroom Suite combines subtle sculpted molding, warm brushed champagne hardware, and smooth dovetail drawers across a Queen/King statement bed, 6-drawer dresser with framed mirror, and twin nightstands.',
    shortDescription:
      'Coordinated 5-piece Felicia bedroom suite with sculpted sleigh panel bed, dresser, mirror, and nightstands.',
    price: '$2,499',
    material: 'Solid Hardwood & Choice Ash Veneers, Brushed Brass Pulls',
    color: 'Warm Pearl Ivory / Antique Espresso Option',
    finish: 'Hand-Rubbed Satin Lacquer',
    dimensions: 'Queen Bed: 65"W x 88"L | Dresser: 60"W x 18"D x 37"H',
    features: [
      'Complete 5-Piece Suite: Bed, Dresser, Mirror & 2 Nightstands',
      'Full extension English dovetail drawer construction',
      'Felt-lined upper jewelry & delicate storage drawers',
      'Available in Queen & King with optional 5-drawer chest'
    ],
    specifications: {
      'Collection': 'Felicia Signature Collection',
      'Sizes': 'Queen / King',
      'Hardware': 'Brushed Champagne Metal Pulls'
    },
    availability: 'In Stock',
    leadTime: '3-5 Business Days',
    image: '/assets/images/product_white_bedroom_set_1796393396586.jpg',
    gallery: [
      '/assets/images/product_white_bedroom_set_1796393396586.jpg',
      '/assets/images/product_bedroom_suite_1796391227352.jpg'
    ],
    isFeatured: true,
    isBestseller: true,
    published: true,
    tags: ['Felicia', 'Bedroom Set', 'Bedroom Suite', 'White']
  },
  {
    id: 'nh-202',
    name: 'Katrina Tufted Velvet & Brass Bedroom Set',
    slug: 'katrina-tufted-velvet-bedroom-set',
    sku: 'NH-BED-202',
    category: 'Beds & Bedroom Sets',
    subcategory: 'Bedroom Suites',
    description:
      'Sophisticated transitional glam meets everyday practicality. The Katrina Bedroom Collection pairs a channel-tufted upholstered headboard framed in warm brushed gold with beveled mirror accents and coordinated case goods.',
    shortDescription:
      'Glam channel-tufted velvet bedroom set accented with champagne brass trim and dresser.',
    price: '$2,699',
    material: 'Performance Velvet, Solid Hardwood Frame, Brushed Gold Trim',
    color: 'Warm Champagne Cream',
    finish: 'Velvet Upholstery & Brushed Brass Accent',
    dimensions: 'Queen Bed: 66"W x 87"L | Dresser: 62"W x 18"D x 38"H',
    features: [
      'Upholstered velvet bed paired with matching dresser, mirror, and nightstands',
      'Whisper-glide ball-bearing drawer tracks',
      'Reinforced hardwood center rail support',
      'Showroom display available at 120 Norfinch Dr'
    ],
    specifications: {
      'Collection': 'Katrina Glamour Suite',
      'Sizes': 'Queen / King',
      'Finish': 'Champagne Velvet & Brass Trim'
    },
    availability: 'In Stock',
    leadTime: '3-6 Business Days',
    image: '/assets/images/product_velvet_storage_bed_1796393397610.jpg',
    gallery: [
      '/assets/images/product_velvet_storage_bed_1796393397610.jpg',
      '/assets/images/product_led_storage_bed_1796391228695.jpg'
    ],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['Katrina', 'Bedroom Set', 'Velvet Bed', 'Storage']
  },
  {
    id: 'nh-203',
    name: 'Charley Weathered Oak 5-Piece Bedroom Set',
    slug: 'charley-weathered-oak-bedroom-set',
    sku: 'NH-BED-203',
    category: 'Beds & Bedroom Sets',
    subcategory: 'Bedroom Suites',
    description:
      'Grounded in organic rustic-modern grain, the Charley Bedroom Set brings tactile plank detailing, recessed matte bronze handles, and heavy-duty wood framing into contemporary Canadian bedrooms.',
    shortDescription:
      'Rustic-modern 5-piece bedroom set in warm textured oak veneer with matte bronze hardware.',
    price: '$2,349',
    material: 'Textured Oak Veneer, Solid Kiln-Dried Poplar',
    color: 'Weathered Natural Oak',
    finish: 'Wire-Brushed Low-Sheen Stain',
    dimensions: 'Queen Bed: 64"W x 86"L | Dresser: 59"W x 17"D x 36"H',
    features: [
      'Includes Platform Bed, 6-Drawer Dresser, Mirror & 2 Nightstands',
      'Full wood slat foundation supports any mattress directly',
      'Recessed matte black metal drawer pulls',
      'Dust-proof solid bottom panels on all drawers'
    ],
    specifications: {
      'Collection': 'Charley Contemporary Line',
      'Sizes': 'Double / Queen / King',
      'Box Spring Required': 'No'
    },
    availability: 'In Stock',
    leadTime: '3-5 Business Days',
    image: '/assets/images/product_bedroom_suite_1796391227352.jpg',
    gallery: [
      '/assets/images/product_bedroom_suite_1796391227352.jpg',
      '/assets/images/category_bedroom_1786538819887.jpg'
    ],
    published: true,
    tags: ['Charley', 'Bedroom Set', 'Oak', 'Modern']
  },
  {
    id: 'nh-204',
    name: 'Jenna Pure White Solid Wood Bedroom Suite',
    slug: 'jenna-pure-white-bedroom-suite',
    sku: 'NH-BED-204',
    category: 'Beds & Bedroom Sets',
    subcategory: 'Bedroom Suites',
    description:
      'Crisp architectural lines and bright white cabinetry define the Jenna Bedroom Suite. Built with paneled headboard millwork, soft-close dovetail storage, and antique brass ring pulls for bright, airy bedrooms.',
    shortDescription:
      'Bright crisp white wood bedroom collection featuring paneled bed, 6-drawer dresser & mirror.',
    price: '$2,449',
    material: 'Solid Pine & Maple Veneer, Antique Brushed Brass Pulls',
    color: 'Gallery Warm White',
    finish: 'Smooth Sealed Matte White',
    dimensions: 'Twin / Double / Queen (64"W x 86"L) / King',
    features: [
      'Brightens primary bedrooms, guest suites, and youth rooms',
      'Available in Twin, Double, Queen, and King bed configurations',
      'Center metal glide drawers with French dovetail joinery'
    ],
    specifications: {
      'Collection': 'Jenna Collection',
      'Sizes': 'Twin, Double, Queen, King',
      'Finish': 'Warm Gallery White'
    },
    availability: 'In Stock',
    leadTime: '3-5 Business Days',
    image: '/assets/images/product_white_bedroom_set_1796393396586.jpg',
    gallery: ['/assets/images/product_white_bedroom_set_1796393396586.jpg'],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['Jenna', 'White Bedroom Set', 'Dresser', 'Nightstand']
  },
  {
    id: 'nh-205',
    name: 'Olivia Dove Grey Architectural Bedroom Set',
    slug: 'olivia-dove-grey-bedroom-set',
    sku: 'NH-BED-205',
    category: 'Beds & Bedroom Sets',
    subcategory: 'Bedroom Suites',
    description:
      'Designed for minimalist elegance, the Olivia Bedroom Set combines dove grey satin surfaces with soft padded headboard inserts and under-bed storage convenience.',
    shortDescription:
      'Minimalist dove grey architectural bedroom suite with padded headboard & coordinated storage.',
    price: '$2,549',
    material: 'Solid Hardwood, Engineered Ash Veneers, Linen Insert',
    color: 'Dove Ash Grey',
    finish: 'Satin Smoke Lacquer',
    dimensions: 'Queen: 65"W x 85"L | Dresser: 60"W x 17"D x 37"H',
    features: [
      'Neutral dove grey wood grain pairs effortlessly with any palette',
      'Includes padded upholstered headboard backrest insert',
      'Complete 4-piece or 5-piece suite options'
    ],
    specifications: {
      'Collection': 'Olivia Architectural Line',
      'Sizes': 'Queen / King'
    },
    availability: 'In Stock',
    leadTime: '3-5 Business Days',
    image: '/assets/images/product_bedroom_suite_1796391227352.jpg',
    gallery: ['/assets/images/product_bedroom_suite_1796391227352.jpg'],
    published: true,
    tags: ['Olivia', 'Bedroom Set', 'Grey Bedroom']
  },
  {
    id: 'nh-206',
    name: 'NH-2196 Low-Profile Winged Linen Platform Bed',
    slug: 'nh-2196-winged-linen-platform-bed',
    sku: 'NH-BED-206',
    category: 'Beds & Bedroom Sets',
    subcategory: 'Upholstered Beds',
    description:
      'Modeled with gentle sloping winged contours, soft rounded footboard corners, and tailored linen upholstery, the NH-2196 platform bed delivers serene Nordic-inspired elegance with sturdy solid wood slat support.',
    shortDescription:
      'Subtle sloping wingback platform bed with rounded corners in soft grey/white linen.',
    price: '$1,199',
    material: 'Woven Linen Blend, Solid Birch Slats, Tapered Espresso Wood Feet',
    color: 'Soft Alabaster White / Mist Grey',
    finish: 'Matte Woven Linen',
    dimensions: 'Queen: 68"W x 87"L x 46"H | King: 84"W x 87"L x 46"H',
    features: [
      'Signature gently sloped low-profile winged headboard',
      'Rounded safety-padded corners protect shins in tight rooms',
      'Complete hardwood slat roll included — zero box spring needed'
    ],
    specifications: {
      'Model Code': 'NH-2196 Series',
      'Sizes': 'Double / Queen / King',
      'Support': 'Multi-Leg Center Support Spine'
    },
    availability: 'In Stock',
    leadTime: '2-4 Business Days',
    image: '/assets/images/category_bedroom_1786538819887.jpg',
    gallery: [
      '/assets/images/category_bedroom_1786538819887.jpg',
      '/assets/images/product_tufted_bench_ottoman_1796393398275.jpg'
    ],
    isFeatured: true,
    published: true,
    tags: ['NH-2196', 'Winged Bed', 'Platform Bed', 'Linen']
  },
  {
    id: 'nh-207',
    name: 'NH-2334 Velvet Gold-Trim 4-Drawer Storage Bed',
    slug: 'nh-2334-velvet-gold-trim-storage-bed',
    sku: 'NH-BED-207',
    category: 'Beds & Bedroom Sets',
    subcategory: 'LED & Storage Beds',
    description:
      'A dramatic boutique-hotel statement bed upholstered in rich cream or onyx velvet with vertical channel tufting, brushed gold brass trim inlay, and four built-in pull-out under-bed storage drawers on smooth casters.',
    shortDescription:
      'Channel-tufted velvet bed framed with brushed gold trim and 4 under-bed storage drawers.',
    price: '$1,699',
    material: 'Plush Velvet Upholstery, Brushed Gold Stainless Trim, Steel Drawer Frames',
    color: 'Cream Ivory Velvet / Noir Charcoal Velvet',
    finish: 'Vertical Channel Tufting & Brushed Gold',
    dimensions: 'Queen: 66"W x 87"L x 55"H | King: 82"W x 87"L x 55"H',
    features: [
      '4 spacious pull-out storage drawers (2 per side) lock cleanly flush',
      'Brushed champagne brass edge inlay along headboard & footboard',
      'Heavy-duty orthopedic slat deck requires no box spring',
      'Shown in Cream Ivory & Midnight Noir Velvet at showroom'
    ],
    specifications: {
      'Model Code': 'NH-2334 Series',
      'Storage': '4 Integrated Pull-Out Storage Drawers',
      'Sizes': 'Queen / King'
    },
    availability: 'In Stock',
    leadTime: '2-5 Business Days',
    image: '/assets/images/product_velvet_storage_bed_1796393397610.jpg',
    gallery: [
      '/assets/images/product_velvet_storage_bed_1796393397610.jpg',
      '/assets/images/product_led_storage_bed_1796391228695.jpg'
    ],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['NH-2334', 'Storage Bed', 'Gold Trim', 'Velvet Bed', '4 Drawers']
  },
  {
    id: 'nh-208',
    name: 'NH-2178 Shelved Tufted Linen Storage Bed',
    slug: 'nh-2178-shelved-linen-storage-bed',
    sku: 'NH-BED-208',
    category: 'Beds & Bedroom Sets',
    subcategory: 'LED & Storage Beds',
    description:
      'Smart condo-engineered grey linen platform bed featuring an adjustable tufted headboard that opens to reveal a recessed bedside shelf, concealed pull-down headboard storage cubby, and deep footboard drawer.',
    shortDescription:
      'Tufted grey linen bed with concealed pull-down headboard storage shelf & USB access.',
    price: '$1,399',
    material: 'Heathered Slate Linen, Solid Pine Frame, Hydraulic Hinge Cubby',
    color: 'Heathered Stone Linen',
    finish: 'Button-Tufted Tailored Linen',
    dimensions: 'Queen: 65"W x 91"L x 48"H | Double: 59"W x 86"L x 48"H',
    features: [
      'Pull-down upholstered headboard conceals shelf & hidden organizer',
      'Built-in storage compartment perfect for laptops, books & remotes',
      'Slatted foundation included — fits snug in compact urban bedrooms'
    ],
    specifications: {
      'Model Code': 'NH-2178 Series',
      'Special Feature': 'Concealed Pull-Down Headboard Storage & Shelf',
      'Sizes': 'Double / Queen / King'
    },
    availability: 'In Stock',
    leadTime: '2-4 Business Days',
    image: '/assets/images/product_led_storage_bed_1796391228695.jpg',
    gallery: [
      '/assets/images/product_led_storage_bed_1796391228695.jpg',
      '/assets/images/product_velvet_storage_bed_1796393397610.jpg'
    ],
    published: true,
    tags: ['NH-2178', 'Storage Headboard', 'Linen Bed', 'Condo Bed']
  },
  {
    id: 'nh-105',
    name: 'Chateau Upholstered Platform Bed',
    slug: 'chateau-upholstered-platform-bed',
    sku: 'NH-BED-105',
    category: 'Beds & Bedroom Sets',
    subcategory: 'Upholstered Beds',
    description:
      'Transform your bedroom sanctuary with our signature Chateau Upholstered Platform Bed featuring tailored cushioned side rails, solid birch slat foundation, and warm neutral performance fabric.',
    shortDescription:
      'Architectural upholstered platform bed with solid birch slat support.',
    price: '$1,499',
    material: 'Warm Boucle Upholstery, Solid Birch Slat System',
    color: 'Warm Sand Ivory',
    finish: 'Tailored French Seam Upholstery',
    dimensions: 'Double / Queen (66" W x 86" L) / King (82" W x 86" L)',
    features: [
      'No box spring required — reinforced multi-slat foundation',
      'Noise-free steel corner bracket joinery',
      'Low-profile timeless silhouette'
    ],
    specifications: {
      'Sizes Available': 'Double / Queen / King',
      'Slat System': 'Kiln-Dried Solid Birch',
      'Assembly': 'White-Glove Service Available'
    },
    availability: 'In Stock',
    leadTime: '2-5 Business Days',
    image: '/assets/images/category_bedroom_1786538819887.jpg',
    gallery: ['/assets/images/category_bedroom_1786538819887.jpg'],
    isFeatured: true,
    published: true,
    tags: ['Bed', 'Bedroom', 'Platform Bed', 'Upholstered']
  },
  {
    id: 'nh-112',
    name: 'Ashford Contemporary 5-Piece Bedroom Suite',
    slug: 'ashford-contemporary-bedroom-suite',
    sku: 'NH-BED-112',
    category: 'Beds & Bedroom Sets',
    subcategory: 'Bedroom Suites',
    description:
      'A sleek, hardware-free architectural bedroom collection crafted in weathered ash grey veneer over kiln-dried hardwood. Complete with a low-profile storage platform bed, handleless 6-drawer dresser with mirror, and matching nightstands.',
    shortDescription:
      'Handleless weathered ash bedroom suite featuring footboard storage drawers, dresser, mirror, and nightstands.',
    price: '$2,599',
    material: 'Weathered Ash Wood Veneer, Solid Hardwood Core, English Dovetail Drawers',
    color: 'Weathered Ash Grey',
    finish: 'Brushed Matte Wood Grain',
    dimensions: 'Queen Bed: 64"W x 85"L | Dresser: 60"W x 17"D x 37"H',
    features: [
      'Clean handleless mitered drawer fronts for modern restraint',
      'Built-in twin footboard storage drawers on heavy-duty glides',
      'Full wooden slat system included — no box spring needed',
      'Suite includes Storage Bed, 6-Drawer Dresser, Mirror, and 2 Nightstands'
    ],
    specifications: {
      'Included Pieces': 'Bed, Dresser, Mirror, 2 Nightstands (5-Drawer Chest Optional)',
      'Bed Sizes': 'Queen / King',
      'Box Spring Required': 'No — Complete Slat System Included'
    },
    availability: 'In Stock',
    leadTime: '3-5 Business Days',
    image: '/assets/images/product_bedroom_suite_1796391227352.jpg',
    gallery: [
      '/assets/images/product_bedroom_suite_1796391227352.jpg',
      '/assets/images/category_bedroom_1786538819887.jpg'
    ],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['Bedroom Set', 'Ashford', 'Storage Bed', 'Dresser']
  },
  {
    id: 'nh-113',
    name: 'Wellington Sleigh Solid Wood Bedroom Set',
    slug: 'wellington-sleigh-bedroom-set',
    sku: 'NH-BED-113',
    category: 'Beds & Bedroom Sets',
    subcategory: 'Sleigh Beds',
    description:
      'Inspired by timeless Louis Philippe proportions, the Wellington Bedroom Set showcases gentle sweeping sleigh curves, stepped crown moldings, antique brushed brass pull handles, and dovetailed storage across dressers, chests, and nightstands.',
    shortDescription:
      'Classic gently curving solid wood sleigh bed with matching molded 6-drawer dresser and mirror.',
    price: '$2,399',
    material: 'Solid Asian Hardwood & Choice Veneers, Brushed Brass Hardware',
    color: 'Available in Dark Cherry, Classic White, or Warm Grey',
    finish: 'Satin Hand-Rubbed Lacquer',
    dimensions: 'Twin / Double / Queen (64"W x 90"L) / King (80"W x 90"L)',
    features: [
      'Iconic curved sleigh headboard and matching low footboard',
      'Center-guided solid wood drawers with antique brass pulls',
      'Available in all four bed sizes from Twin through King',
      'Individual Dresser, Mirror, Chest, and Nightstand pieces available'
    ],
    specifications: {
      'Finish Options': 'Dark Cherry, Pure White, Dove Grey',
      'Construction': 'Mortise & Tenon Joinery',
      'Sizes': 'Twin, Double, Queen, King'
    },
    availability: 'In Stock',
    leadTime: '3-6 Business Days',
    image: '/assets/images/product_white_bedroom_set_1796393396586.jpg',
    gallery: [
      '/assets/images/product_white_bedroom_set_1796393396586.jpg',
      '/assets/images/product_bedroom_suite_1796391227352.jpg'
    ],
    published: true,
    tags: ['Sleigh Bed', 'Bedroom Set', 'Cherry', 'White', 'Classic']
  },
  {
    id: 'nh-114',
    name: 'Champagne Wingback LED Halo Storage Bed',
    slug: 'champagne-wingback-led-storage-bed',
    sku: 'NH-BED-114',
    category: 'Beds & Bedroom Sets',
    subcategory: 'LED & Storage Beds',
    description:
      'Custom handcrafted in Canada to anchor grand primary bedrooms. Features a 62-inch wingback vertical channel-tufted headboard framed with warm dimmable perimeter LED halo lighting, upholstered side rails, and optional gas-lift hydraulic or drawer storage.',
    shortDescription:
      'Custom vertical channel-tufted champagne velvet wingback bed with ambient LED halo light.',
    price: '$1,799',
    material: 'Performance Champagne Velvet, Canadian Kiln-Dried Pine, Warm LED Halo Strip',
    color: 'Champagne Velvet (25+ Custom Fabrics at Showroom)',
    finish: 'Plush Velvet / Dark Walnut Block Legs',
    dimensions: 'Queen: 68" W x 88" L x 62" H | King: 84" W x 88" L x 62" H',
    features: [
      'Warm 2700K touch-dimmable LED ambient headboard perimeter lighting',
      'Custom made in Canada with choice of 48" to 66" headboard height',
      'Heavy-duty steel-reinforced center spine and solid birch slats',
      'Upgradeable to under-bed storage drawers or lift platform'
    ],
    specifications: {
      'Craftsmanship': 'Custom Built in Canada',
      'Headboard Heights': 'Standard 54" or Tall 62" Wingback',
      'LED Control': 'Inline Warm Touch Dimmer Switch'
    },
    availability: 'Custom Order',
    leadTime: '2-3 Weeks Custom Crafted',
    image: '/assets/images/product_led_storage_bed_1796391228695.jpg',
    gallery: [
      '/assets/images/product_led_storage_bed_1796391228695.jpg',
      '/assets/images/product_velvet_storage_bed_1796393397610.jpg'
    ],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['LED Bed', 'Wingback Bed', 'Custom Bed', 'Tufted', 'Canadian Made']
  },
  {
    id: 'nh-209',
    name: 'North Haven Atelier Custom Scandi Platform Bed',
    slug: 'atelier-custom-scandi-platform-bed',
    sku: 'NH-ATL-209',
    category: 'North Haven Atelier Custom',
    subcategory: 'Custom Platform Beds',
    description:
      'Hand-built to order in Toronto under the North Haven Atelier Canadian workshop program. Customize headboard height (48"–66"), fabric swatch (boucle, Belgian linen, performance velvet, leatherette), and walnut leg stain.',
    shortDescription:
      'Custom Canadian-made Scandi low-profile platform bed tailored in 25+ showroom fabrics.',
    price: '$1,649',
    material: '100% Canadian Kiln-Dried Softwood, Custom Designer Swatch Textiles',
    color: '25+ Custom Velvet, Boucle & Linen Swatches',
    finish: 'Bespoke Tailored Upholstery',
    dimensions: 'Twin / Double / Queen / King • Custom Headboard 48"–66" H',
    features: [
      'Custom built to order right here in Toronto, Ontario',
      'Choice of low-profile platform base or deep box-spring rail depth',
      'Over 25 stain-resistant designer fabrics available at 120 Norfinch Dr',
      'Adjustable headboard height from 48" to 66"'
    ],
    specifications: {
      'Workshop': 'North Haven Atelier — Toronto Custom Benchmade',
      'Lead Time': '14–21 Days Custom Craftsmanship',
      'Sizes': 'Twin, Double, Queen, King, Cal King'
    },
    availability: 'Custom Order',
    leadTime: '2-3 Weeks',
    image: '/assets/images/product_tufted_bench_ottoman_1796393398275.jpg',
    gallery: [
      '/assets/images/product_tufted_bench_ottoman_1796393398275.jpg',
      '/assets/images/category_bedroom_1786538819887.jpg'
    ],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['Atelier Custom', 'Canadian Made', 'Platform Bed', 'Custom Fabric']
  },
  {
    id: 'nh-210',
    name: 'North Haven Atelier Hydraulic Storage & Daybed',
    slug: 'atelier-hydraulic-storage-daybed',
    sku: 'NH-ATL-210',
    category: 'North Haven Atelier Custom',
    subcategory: 'Hydraulic Daybeds & Storage',
    description:
      'Dual-purpose Canadian craftsmanship combining deep hydraulic gas-lift under-mattress storage or custom trundle daybeds tailored in luxury tufted upholstery for condos, guest rooms, and primary suites.',
    shortDescription:
      'Canadian bespoke hydraulic lift storage bed and custom tufted daybed collection.',
    price: '$1,899',
    material: 'Heavy-Duty Pneumatic Gas-Lift Pistons, Solid Spruce Frame, Velvet/Linen',
    color: 'Custom Oatmeal, Pewter, Sand, Espresso Velvet',
    finish: 'Button or Diamond-Tufted Custom Upholstery',
    dimensions: 'Twin / Double / Queen / King • Under-Bed Vault: 10.5" Deep',
    features: [
      'Effortless twin pneumatic gas pistons lift entire mattress smoothly',
      'Seals cleanly against floor dust with full fabric deck cover',
      'Available in custom headboard silhouettes and trundle daybeds'
    ],
    specifications: {
      'Workshop': 'North Haven Atelier — Toronto',
      'Storage Vault': 'Full Mattress Footprint (22–34 cu ft)'
    },
    availability: 'Custom Order',
    leadTime: '2-3 Weeks',
    image: '/assets/images/product_velvet_storage_bed_1796393397610.jpg',
    gallery: [
      '/assets/images/product_velvet_storage_bed_1796393397610.jpg',
      '/assets/images/product_led_storage_bed_1796391228695.jpg'
    ],
    isNew: true,
    published: true,
    tags: ['Hydraulic Storage Bed', 'Daybed', 'Atelier', 'Canadian Made']
  },
  {
    id: 'nh-115',
    name: 'Muskoka Twin-Over-Full Staircase Bunk Bed',
    slug: 'muskoka-twin-over-full-staircase-bunk-bed',
    sku: 'NH-BNK-115',
    category: 'Bunk Beds & Bedframes',
    subcategory: 'Staircase Bunks',
    description:
      'Designed for safety, everyday practicality, and enduring style. Constructed from 100% kiln-dried solid pine and hardwood in warm espresso walnut or crisp white, featuring an integrated storage staircase with 4 full-depth drawers and full-length upper guardrails.',
    shortDescription:
      'Solid hardwood Twin-over-Full bunk bed with integrated 4-drawer storage staircase.',
    price: '$1,399',
    material: '100% Solid Kiln-Dried Pine & Hardwood, Steel Barrel Nut Bolts',
    color: 'Warm Walnut Espresso / Classic White',
    finish: 'Child-Safe Non-Toxic Satin Lacquer',
    dimensions: '98" L x 58" W x 65" H (Fits Twin Top + Double Bottom)',
    features: [
      'Reversible storage staircase installs cleanly on left or right side',
      '4 deep dovetailed staircase drawers + built-in display cubby',
      'Full slat rolls included top and bottom — zero box spring needed',
      'Convertible design separates into two standalone beds later'
    ],
    specifications: {
      'Top Bunk Capacity': '275 lbs (Twin)',
      'Bottom Bunk Capacity': '450 lbs (Full / Double)',
      'Optional Add-On': 'Under-Bed Rolling Storage Trundle'
    },
    availability: 'In Stock',
    leadTime: '3-5 Business Days',
    image: '/assets/images/category_bunk_bed_1796391226305.jpg',
    gallery: ['/assets/images/category_bunk_bed_1796391226305.jpg'],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['Bunk Bed', 'Staircase Bunk', 'Kids Bedroom', 'Solid Wood']
  },
  {
    id: 'nh-116',
    name: 'Aurora Heavy-Gauge Steel Twin-Over-Twin Bunk',
    slug: 'aurora-steel-twin-bunk-bed',
    sku: 'NH-BNK-116',
    category: 'Bunk Beds & Bedframes',
    subcategory: 'Metal Bunks & Bedframes',
    description:
      'Clean-lined tubular heavy-gauge powder-coated steel bunk bed engineered for quiet durability in guest cottages, youth rooms, and loft apartments. Features welded safety guardrails, integrated wide-step ladder, and rigid steel mattress support decks.',
    shortDescription:
      'Heavy-gauge powder-coated steel Twin-over-Twin bunk frame with integrated ladder.',
    price: '$649',
    material: '2-Inch Heavy-Gauge Tubular Steel, Electrostatic Powder Coat',
    color: 'Matte Charcoal Slate',
    finish: 'Scratch-Resistant Powder Coat',
    dimensions: '79" L x 42" W x 64" H (Separates into 2 Twin Frames)',
    features: [
      '22 integrated steel slats per bunk — no foundation needed',
      'Anti-squeak nylon bushing joints for silent rest',
      'Wide flat ladder treads comfortable on bare feet',
      'Matches our universal Heavy-Duty Metal Bedframes'
    ],
    specifications: {
      'Config': 'Twin over Twin (Also Available Twin over Full)',
      'Tube Gauge': '1.2mm Structural Carbon Steel',
      'Box Spring Required': 'None'
    },
    availability: 'In Stock',
    leadTime: '2-4 Business Days',
    image: '/assets/images/category_bunk_bed_1796391226305.jpg',
    gallery: ['/assets/images/category_bunk_bed_1796391226305.jpg'],
    published: true,
    tags: ['Steel Bunk', 'Bedframe', 'Twin Bunk', 'Metal Frame']
  },
  {
    id: 'nh-211',
    name: 'NH-T51 Heavy-Duty Adjustable Steel Bedframe',
    slug: 'nh-t51-heavy-duty-adjustable-bedframe',
    sku: 'NH-FRM-211',
    category: 'Bunk Beds & Bedframes',
    subcategory: 'Adjustable Metal Frames',
    description:
      'Engineered to support Twin, Double, or Queen mattresses and headboards with rock-solid zero-creak stability. Built from reinforced high-carbon angle steel with 4 heavy-duty locking casters, 2 wide floor glides, and triple center support legs.',
    shortDescription:
      'Universal Twin/Double/Queen heavy-gauge adjustable steel bedframe with center rail.',
    price: '$149',
    material: 'High-Carbon Angle Iron Steel, Anti-Rust Matte Black Finish',
    color: 'Matte Graphite Black',
    finish: 'Electrostatic Powder Coated Steel',
    dimensions: 'Adjustable 39" / 54" / 60" W x 70" L x 7.5" Floor Clearance',
    features: [
      'Keyhole slot system adjusts effortlessly across Twin, Full, and Queen',
      'Includes headboard bracket plates + 4 casters + 2 glides',
      'Recessed tapered safety leg alignment prevents toe stubs',
      'Tool-free 5-minute snap-lock assembly'
    ],
    specifications: {
      'Model Code': 'NH-T51 Adjustable Frame',
      'Fits Sizes': 'Twin (39"), Double (54"), Queen (60")',
      'Load Rating': '2,200 lbs Static Distributed'
    },
    availability: 'In Stock',
    leadTime: 'Same-Day Showroom Pickup',
    image: '/assets/images/product_steel_bedframe_1796393397729.jpg',
    gallery: ['/assets/images/product_steel_bedframe_1796393397729.jpg'],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['Bedframe', 'NH-T51', 'Steel Frame', 'Queen Frame']
  },
  {
    id: 'nh-117',
    name: 'Calacatta Sintered Stone 7-Piece Dining Set',
    slug: 'calacatta-sintered-stone-dining-set',
    sku: 'NH-DNG-117',
    category: 'Dining Sets & Chairs',
    subcategory: 'Marble & Glass Dining',
    description:
      'A dramatic dining centerpiece pairing a heat-proof, stain-proof Calacatta porcelain sintered stone slab top with an architectural matte bronze pedestal base and six tailored linen & brushed brass dining chairs.',
    shortDescription:
      'Heat-proof Calacatta marble-vein sintered stone dining table with 6 upholstered chairs.',
    price: '$2,149',
    material: '12mm Sintered Porcelain Stone, Architectural Steel Pedestal, Linen Chairs',
    color: 'Calacatta White Gold / Antique Bronze',
    finish: 'Matte Velvet-Touch Honed Stone',
    dimensions: 'Table: 79" L x 39" W x 30" H (Seats 6-8)',
    features: [
      'Scratch-proof, heat-resistant, and non-porous sintered stone surface',
      'Chamfered safety corners with architectural butterfly pedestal legs',
      'Includes 6 curved ergonomic oatmeal linen dining chairs',
      'Wipes effortlessly clean with zero sealing required'
    ],
    specifications: {
      'Top Material': 'Calacatta Sintered Stone (Zero Maintenance)',
      'Base': 'Sculptural Powder-Coated Bronze Steel',
      'Chair Upholstery': 'Performance Oatmeal Linen & Brass'
    },
    availability: 'In Stock',
    leadTime: '3-5 Business Days',
    image: '/assets/images/product_marble_dining_set_1796391229092.jpg',
    gallery: [
      '/assets/images/product_marble_dining_set_1796391229092.jpg',
      '/assets/images/product_fauxmarble_dining_1796393399441.jpg',
      '/assets/images/category_dining_1786538832000.jpg'
    ],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['Marble Dining', 'Sintered Stone', 'Dining Set', 'Dining Chairs']
  },
  {
    id: 'nh-214',
    name: 'NH-3201 High-Gloss Faux Marble 5-Piece Dining Set',
    slug: 'nh-3201-high-gloss-faux-marble-dining-set',
    sku: 'NH-DNG-214',
    category: 'Dining Sets & Chairs',
    subcategory: 'Faux Marble Tables',
    description:
      'Sleek modern rectangular dining table crowned with a UV-sealed high-gloss white faux marble slab and anchored by sculptural matte black steel architectural legs, paired with four tailored charcoal linen chairs.',
    shortDescription:
      'High-gloss white marble-vein dining table with matte black steel base & 4 linen chairs.',
    price: '$1,449',
    material: 'UV High-Gloss Engineered Marble Top, Powder-Coated Black Steel, Linen Chairs',
    color: 'Carrera High-Gloss / Matte Black Base',
    finish: 'Mirror-Gloss Sealed Top',
    dimensions: 'Table: 63" L x 35.5" W x 30" H (Seats 4-6)',
    features: [
      'High-gloss sealed tabletop resists moisture and daily dining spills',
      'Bold geometric open-arch matte black steel undercarriage',
      'Includes 4 contoured charcoal performance linen chairs'
    ],
    specifications: {
      'Model Code': 'NH-3201 Series',
      'Seating': '4 to 6 Guests',
      'Tabletop Finish': 'High-Gloss Engineered Stone Veneer'
    },
    availability: 'In Stock',
    leadTime: '2-4 Business Days',
    image: '/assets/images/product_fauxmarble_dining_1796393399441.jpg',
    gallery: [
      '/assets/images/product_fauxmarble_dining_1796393399441.jpg',
      '/assets/images/product_marble_dining_set_1796391229092.jpg'
    ],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['NH-3201', 'Faux Marble', 'Dining Table', '5-Piece Dining Set']
  },
  {
    id: 'nh-212',
    name: 'NH-3106 Classic Espresso & Linen 5-Piece Dining Set',
    slug: 'nh-3106-classic-5pc-dining-set',
    sku: 'NH-DNG-212',
    category: 'Dining Sets & Chairs',
    subcategory: 'Solid Wood Tables',
    description:
      'Compact architectural proportions meet everyday resilience. Crafted in warm rich espresso hardwood, the NH-3106 5-Piece Dinette includes a 48-inch rectangular table and four cushioned grey/oatmeal linen high-back dining chairs.',
    shortDescription:
      'Compact 5-piece espresso wood dinette set with four cushioned linen dining chairs.',
    price: '$1,199',
    material: 'Solid Malaysian Rubberwood & Ash Veneer, Performance Linen',
    color: 'Rich Espresso / Warm Oatmeal Seats',
    finish: 'Satin Protective Polyurethane',
    dimensions: 'Table: 48" L x 36" W x 30" H | Chairs: 18"W x 38"H',
    features: [
      'Ideal proportions for apartments, breakfast nooks, and townhouses',
      'Includes 1 Dining Table + 4 Linen Upholstered Chairs',
      'Wide supportive high-back ergonomic posture frame'
    ],
    specifications: {
      'Model Code': 'NH-3106 / 248 Series',
      'Set Pieces': '5-Piece Set (Table + 4 Chairs)'
    },
    availability: 'In Stock',
    leadTime: '2-4 Business Days',
    image: '/assets/images/category_dining_1786538832000.jpg',
    gallery: ['/assets/images/category_dining_1786538832000.jpg'],
    isFeatured: true,
    published: true,
    tags: ['NH-3106', 'Dinette', '5-Piece Dining', 'Condo Dining']
  },
  {
    id: 'nh-213',
    name: 'NH-3107 Extended Espresso Solid Wood 7-Piece Dining Set',
    slug: 'nh-3107-espresso-7pc-dining-set',
    sku: 'NH-DNG-213',
    category: 'Dining Sets & Chairs',
    subcategory: 'Solid Wood Tables',
    description:
      'Built for family dinners and formal hosting, the NH-3107 pairs an espresso solid-wood expandable dining table (with removable 18-inch butterfly extension leaf) with six beige/taupe linen upholstered dining chairs.',
    shortDescription:
      'Extendable espresso wood dining table (66"–84") complete with 6 upholstered chairs.',
    price: '$1,599',
    material: 'Solid Hardwood & Acacia Veneer, High-Density Cushioned Chairs',
    color: 'Deep Espresso Walnut / Taupe Linen',
    finish: 'Hand-Rubbed Satin Walnut',
    dimensions: 'Table: 66" (84" w/ Leaf) L x 40" W x 30" H (Seats 6-8)',
    features: [
      'Self-storing 18" extension leaf expands seating from 6 to 8 effortlessly',
      'Padded beige linen seats & tufted backs for multi-hour dining comfort',
      'Corner-blocked apron joinery prevents wobbling over time'
    ],
    specifications: {
      'Model Code': 'NH-3107 / 250 Series',
      'Extension Leaf': 'Yes — 18" Butterfly Leaf Included',
      'Set Pieces': '7-Piece Set (Table + 6 Chairs)'
    },
    availability: 'In Stock',
    leadTime: '3-5 Business Days',
    image: '/assets/images/category_dining_1786538832000.jpg',
    gallery: ['/assets/images/category_dining_1786538832000.jpg'],
    published: true,
    tags: ['NH-3107', 'Extendable Table', '7-Piece Dining', 'Espresso']
  },
  {
    id: 'nh-108',
    name: 'Montcalm Solid Oak Dining Set',
    slug: 'montcalm-solid-oak-dining-set',
    sku: 'NH-DNG-108',
    category: 'Dining Sets & Chairs',
    subcategory: 'Solid Wood Tables',
    description:
      'Crafted from sustainably harvested solid white oak paired with upholstered dining armchairs. Built to host intimate dinners and celebratory gatherings alike.',
    shortDescription:
      'Solid European white oak dining table and matching upholstered dining chairs.',
    price: '$2,299',
    material: 'Solid European White Oak, Performance Linen',
    color: 'Smoked Natural Oak',
    finish: 'Low-Sheen Protective Matte Seal',
    dimensions: 'Table: 86" L x 40" W x 30" H (Seats 6-8)',
    features: [
      'Sustainable FSC-certified solid white oak lumber',
      'Scratch-resistant satin water-based finish',
      'Includes matching set of 6 upholstered chairs'
    ],
    specifications: {
      'Table Seating': '6-8 Guests',
      'Lumber': 'Solid White Oak'
    },
    availability: 'In Stock',
    leadTime: '3-5 Business Days',
    image: '/assets/images/category_dining_1786538832000.jpg',
    gallery: [
      '/assets/images/category_dining_1786538832000.jpg',
      '/assets/images/product_marble_dining_set_1796391229092.jpg'
    ],
    isFeatured: true,
    published: true,
    tags: ['Dining Set', 'Solid Oak', 'Dining Room']
  },
  {
    id: 'nh-215',
    name: 'Vaughan Champagne Velvet Dining Chairs (Set of 2)',
    slug: 'vaughan-velvet-dining-chairs-pair',
    sku: 'NH-CHR-215',
    category: 'Dining Sets & Chairs',
    subcategory: 'Dining Chairs',
    description:
      'Curved ergonomic wrap-around dining chairs upholstered in velvety champagne taupe microfiber over high-resilience pocket foam, supported by tapered bronze steel legs tipped with brushed brass feet.',
    shortDescription:
      'Pair of ergonomic champagne velvet dining chairs with bronze & brushed brass legs.',
    price: '$429',
    material: 'Performance Champagne Velvet, Powder-Coated Steel, Brass Caps',
    color: 'Champagne Taupe / Brushed Brass Tips',
    finish: 'Soft Micro-Velvet & Matte Bronze',
    dimensions: '20.5" W x 23" D x 34" H (Seat Height: 18.5")',
    features: [
      'Sold as matched pair of 2 chairs (Mix & Match with any Dining Table)',
      'Welted contrast piping & lumbar hug curve for long dinners',
      'Water-repellent wipe-clean performance velvet pile'
    ],
    specifications: {
      'Sold As': 'Set of 2 Chairs',
      'Weight Capacity': '300 lbs per chair',
      'Seat Height': '18.5 Inches (Standard Dining Height)'
    },
    availability: 'In Stock',
    leadTime: '2-3 Business Days',
    image: '/assets/images/product_dining_chairs_pair_1796393397758.jpg',
    gallery: ['/assets/images/product_dining_chairs_pair_1796393397758.jpg'],
    isNew: true,
    published: true,
    tags: ['Dining Chairs', 'Velvet Chairs', 'Pair', 'Brass']
  },
  {
    id: 'nh-118',
    name: 'Kensington 3-Piece Marble & Brass Table Set',
    slug: 'kensington-3pc-marble-table-set',
    sku: 'NH-COF-118',
    category: 'Coffee & Occasional Tables',
    subcategory: '3-Piece Table Sets',
    description:
      'Elevate your living room arrangement with this matched 3-piece occasional table suite. Features one generous oval Calacatta marble-finish coffee table and two cylindrical side end tables anchored on tapered brushed antique brass legs.',
    shortDescription:
      '3-piece Calacatta oval coffee table & twin round end tables with brushed brass legs.',
    price: '$799',
    material: 'Genuine/Engineered Calacatta Marble Top, Brushed Antique Brass Steel',
    color: 'Calacatta Ivory / Brushed Gold Brass',
    finish: 'Sealed High-Clarity Stone Polish',
    dimensions: 'Coffee: 48"L x 26"W x 18"H | 2x End Tables: 20"Dia x 22"H',
    features: [
      'Includes 1 Oval Coffee Table and 2 Matching End Tables',
      'Rounded beveled perimeter edges ideal for family living rooms',
      'Moisture-resistant sealed stone tops protect against cup rings',
      'Adjustable floor-leveler feet protect hardwood floors'
    ],
    specifications: {
      'Set Includes': '1 Coffee Table + 2 End Tables',
      'Frame': 'Tapered Brushed Antique Brass',
      'Assembly': '10-Minute Tool-Light Leg Attachment'
    },
    availability: 'In Stock',
    leadTime: '2-3 Business Days',
    image: '/assets/images/category_coffee_table_set_1796391226653.jpg',
    gallery: ['/assets/images/category_coffee_table_set_1796391226653.jpg'],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['Coffee Table', '3-Piece Set', 'End Tables', 'Marble', 'Brass']
  },
  {
    id: 'nh-119',
    name: 'Halifax 3-Piece Wood Coffee & End Table Set',
    slug: 'halifax-wood-coffee-end-table-set',
    sku: 'NH-COF-119',
    category: 'Coffee & Occasional Tables',
    subcategory: 'Console & Coffee Tables',
    description:
      'Warm plank-top occasional table collection showcasing subtle distressed wood grain, lower display shelving for coffee-table books, and clean block legs built from solid pine and birch veneers.',
    shortDescription:
      '3-piece warm walnut wood coffee and matching end table set with lower display shelves.',
    price: '$649',
    material: 'Solid Pine & Ash Veneers, Cast Iron Accent Corners',
    color: 'Warm Driftwood Oak',
    finish: 'Wire-Brushed Matte Polyurethane',
    dimensions: 'Coffee: 48" x 24" x 18" | End Tables (x2): 22" x 22" x 23"',
    features: [
      'Full lower shelf tiers keep magazines and remotes neatly stored',
      'Matched 3-piece coffee + twin end table ensemble',
      'Optional matching sofa console table available in showroom'
    ],
    specifications: {
      'Pieces': '1 Coffee Table + 2 End Tables',
      'Wood Tone': 'Warm Driftwood / Smoky Walnut'
    },
    availability: 'In Stock',
    leadTime: '2-4 Business Days',
    image: '/assets/images/hero_banner_living_1786538805572.jpg',
    gallery: [
      '/assets/images/hero_banner_living_1786538805572.jpg',
      '/assets/images/category_coffee_table_set_1796391226653.jpg'
    ],
    published: true,
    tags: ['Coffee Table', 'Console Table', 'Wood Table Set']
  },
  {
    id: 'nh-107',
    name: 'Belgrave Sculptural Lounge Chair',
    slug: 'belgrave-sculptural-lounge-chair',
    sku: 'NH-CHR-107',
    category: 'Accent Chairs & Benches',
    subcategory: 'Lounge Chairs',
    description:
      'Sculptural solid walnut frame cradling an enveloping taupe boucle seat. Designed to anchor a reading corner, primary bedroom, or living room seating arrangement.',
    shortDescription:
      'Warm walnut architectural frame paired with deeply cushioned taupe boucle.',
    price: '$749',
    material: 'Solid American Walnut, Performance Taupe Boucle',
    color: 'Warm Charcoal Taupe / Walnut',
    finish: 'Hand-Rubbed Oil Walnut',
    dimensions: '31" W x 33" D x 31" H',
    features: [
      'Ergonomic sculpted backrest and padded armrests',
      'Mortise-and-tenon solid walnut frame',
      'High-abrasion residential & hospitality fabric'
    ],
    specifications: {
      'Frame': 'Solid American Walnut',
      'Weight Capacity': '320 lbs'
    },
    availability: 'In Stock',
    leadTime: '2-4 Business Days',
    image: '/assets/images/category_accent_chair_1796358998526.jpg',
    gallery: ['/assets/images/category_accent_chair_1796358998526.jpg'],
    isNew: true,
    published: true,
    tags: ['Accent Chair', 'Lounge Chair', 'Walnut']
  },
  {
    id: 'nh-217',
    name: 'Eglinton Boucle Hinged Storage Bench & Ottoman',
    slug: 'eglinton-boucle-storage-bench',
    sku: 'NH-ACC-217',
    category: 'Accent Chairs & Benches',
    subcategory: 'Storage Benches & Ottomans',
    description:
      'Handcrafted end-of-bed and entryway storage bench wrapped in heavy textured oatmeal boucle over a warm solid walnut plinth with turned brass-capped feet and safety soft-close lid hinges.',
    shortDescription:
      'Soft-close hinged boucle storage bench on solid walnut & brass-tipped legs.',
    price: '$499',
    material: 'Heathered Oatmeal Boucle, Solid Walnut Base, Brass Leg Caps',
    color: 'Warm Oatmeal Boucle / Walnut',
    finish: 'Tailored French Welted Edges',
    dimensions: '52" W x 18.5" D x 19" H',
    features: [
      'Generous blanket & throw storage interior compartment',
      'Dual safety soft-close lid stays prevent sudden slamming',
      'Perfect width for Queen or King bed footboards & mudrooms'
    ],
    specifications: {
      'Storage Volume': '4.6 Cubic Feet',
      'Lid Hinge': 'Twin Soft-Close Stay Arms'
    },
    availability: 'In Stock',
    leadTime: '2-3 Business Days',
    image: '/assets/images/product_tufted_bench_ottoman_1796393398275.jpg',
    gallery: ['/assets/images/product_tufted_bench_ottoman_1796393398275.jpg'],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['Storage Bench', 'Ottoman', 'Bedroom Bench', 'Accessories']
  },
  {
    id: 'nh-120',
    name: 'Orthopedic Posture-Core Firm Mattress',
    slug: 'orthopedic-posture-core-firm-mattress',
    sku: 'NH-MAT-120',
    category: 'Mattresses',
    subcategory: 'Orthopedic Support',
    description:
      'Extra-firm spinal support engineered for back and stomach sleepers seeking crisp, buoyant alignment without sinking. Built with reinforced perimeter edge coils and high-density Canadian foam.',
    shortDescription:
      'Extra-firm orthopedic continuous-coil mattress with high-density edge perimeter support.',
    price: 'From $649',
    material: 'High-Density Support Foam, Tempered Steel Coils, Breathable Knit',
    color: 'Alabaster & Slate Trim',
    finish: 'Firm Tight-Top Quilted Surface',
    dimensions: 'Twin / Double / Queen (60"x80"x12") / King (76"x80"x12")',
    features: [
      'Designed for firm lumbar alignment & chronic back comfort',
      'Zero box spring needed with any North Haven platform bed',
      '120-Night Home Trial & 15-Year Warranty included'
    ],
    specifications: {
      'Firmness': 'Firm (8 / 10)',
      'Profile Height': '12 Inches',
      'Sizes': 'Twin, Double, Queen, King'
    },
    availability: 'In Stock',
    leadTime: 'Free Delivery Canada Wide',
    image: '/assets/images/product_royal_mattress_1796358997224.jpg',
    gallery: [
      '/assets/images/product_royal_mattress_1796358997224.jpg',
      '/assets/images/product_cloud_mattress_1796358996894.jpg'
    ],
    published: true,
    tags: ['Mattress', 'Orthopedic', 'Firm Support']
  },
  {
    id: 'nh-216',
    name: 'NH-10" High-Density Canadian Foam Mattress (T12/T22/T32)',
    slug: 'nh-10-high-density-foam-mattress',
    sku: 'NH-MAT-216',
    category: 'Mattresses',
    subcategory: 'High-Density Foam',
    description:
      'Practical Canadian high-density therapeutic foam core mattress ideal for bunk beds, guest bedrooms, platform bases, and kids rooms. Available in Twin (39"x74"), Double (54"x74"), and Queen (60"x80") profiles.',
    shortDescription:
      'CertiPUR-US 10" high-density Canadian foam mattress built for bunks, trundles, and platform beds.',
    price: 'From $399',
    material: 'High-Density Canadian Support Foam, Breathable Organic Stretch Knit',
    color: 'Soft Cream Knit',
    finish: 'Low-Profile Quilted Top',
    dimensions: 'Twin (39"x74"x10") / Double (54"x74"x10") / Queen (60"x80"x10")',
    features: [
      'Model sizes NH-T12-S (Twin), NH-T22-D (Double), NH-T32-Q (Queen)',
      '10-inch safety height approved for upper staircase bunk beds',
      'Zero spring squeak — quiet motion isolation & firm body support'
    ],
    specifications: {
      'Model Codes': 'NH-T12-S / NH-T22-D / NH-T32-Q',
      'Height': '10 Inches (Bunk Safe)',
      'Origin': 'Made in Canada'
    },
    availability: 'In Stock',
    leadTime: 'Free Delivery Canada Wide',
    image: '/assets/images/product_cloud_mattress_1796358996894.jpg',
    gallery: ['/assets/images/product_cloud_mattress_1796358996894.jpg'],
    isNew: true,
    published: true,
    tags: ['10-Inch Mattress', 'Bunk Mattress', 'Foam Mattress', 'Canadian Made']
  },
  {
    id: 'nh-106',
    name: 'Organic Washed Linen Duvet Set',
    slug: 'organic-washed-linen-duvet-set',
    sku: 'NH-BDD-106',
    category: 'Bedding',
    subcategory: 'Linen Duvet Sets',
    description:
      'Stonewashed European flax linen woven for effortless drape, natural thermoregulation, and cloud-soft texture that grows even softer with every wash.',
    shortDescription:
      'Stonewashed 100% organic flax linen duvet cover and two matching shams.',
    price: '$289',
    material: '100% OEKO-TEX Certified European Flax Linen',
    color: 'Warm Oatmeal & Pure White',
    finish: 'Stonewashed Matte Finish',
    dimensions: 'Queen (90" x 92") | King (106" x 92")',
    features: [
      'Breathable all-season temperature regulation',
      'Interior corner duvet ties and hidden coconut buttons',
      'Includes duvet cover and two envelope pillow shams'
    ],
    specifications: {
      'Weave Weight': '175 GSM Luxury Linen',
      'Certification': 'OEKO-TEX Standard 100'
    },
    availability: 'In Stock',
    leadTime: '1-3 Business Days',
    image: '/assets/images/category_bedding_linen_1796358998498.jpg',
    gallery: ['/assets/images/category_bedding_linen_1796358998498.jpg'],
    isNew: true,
    published: true,
    tags: ['Bedding', 'Linen', 'Duvet Set']
  }
];

export const DEFAULT_PRODUCTS: Product[] = (() => {
  const seenSlugs = new Set(CURATED_PRODUCTS.map(p => p.slug));
  const extra = IMPORTED_CATALOG_PRODUCTS.filter(p => {
    if (seenSlugs.has(p.slug)) return false;
    seenSlugs.add(p.slug);
    return true;
  });
  return [...CURATED_PRODUCTS, ...extra];
})();

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Sofas & Sectionals',
    slug: 'sofas-and-sectionals',
    description: 'Modular sectionals, reversible pull-out sleeper sectionals (NH-1226), power reclining sets, and sofa beds.',
    image: '/assets/images/hero_luna_sectional_1796358996933.jpg',
    subcategories: ['Sectionals', 'Pull-Out Sleeper Sectionals', 'Sofas', 'Power Reclining Sets', 'Sofa Beds & Futons'],
    displayOrder: 1
  },
  {
    id: 'cat-3',
    name: 'Beds & Bedroom Sets',
    slug: 'beds-and-bedroom-sets',
    description: 'Complete bedroom suites (Felicia, Katrina, Charley, Jenna, Olivia, Ashford, Wellington) and velvet/LED storage beds.',
    image: '/assets/images/product_velvet_storage_bed_1796393397610.jpg',
    subcategories: ['Bedroom Suites', 'Upholstered Beds', 'LED & Storage Beds', 'Sleigh Beds'],
    displayOrder: 2
  },
  {
    id: 'cat-9',
    name: 'North Haven Atelier Custom',
    slug: 'north-haven-atelier',
    description: 'Custom Canadian-made Scandi platform beds, adjustable headboards, and hydraulic storage beds crafted in 25+ fabrics.',
    image: '/assets/images/product_led_storage_bed_1796391228695.jpg',
    subcategories: ['Custom Platform Beds', 'Hydraulic Daybeds & Storage'],
    displayOrder: 3
  },
  {
    id: 'cat-7',
    name: 'Bunk Beds & Bedframes',
    slug: 'bunk-beds',
    description: 'Solid pine storage staircase bunk beds, steel twin bunk beds, and NH-T51 heavy-duty adjustable metal bedframes.',
    image: '/assets/images/category_bunk_bed_1796391226305.jpg',
    subcategories: ['Staircase Bunks', 'Metal Bunks & Bedframes', 'Adjustable Metal Frames'],
    displayOrder: 4
  },
  {
    id: 'cat-6',
    name: 'Dining Sets & Chairs',
    slug: 'dining-sets',
    description: 'Calacatta sintered stone tables, NH-3201 high-gloss faux marble tables, NH-3106/3107 wood sets, and dining chairs.',
    image: '/assets/images/product_fauxmarble_dining_1796393399441.jpg',
    subcategories: ['Marble & Glass Dining', 'Faux Marble Tables', 'Solid Wood Tables', 'Dining Chairs'],
    displayOrder: 5
  },
  {
    id: 'cat-8',
    name: 'Coffee & Occasional Tables',
    slug: 'coffee-tables',
    description: '3-piece Calacatta marble & wood coffee and end table sets and console tables.',
    image: '/assets/images/category_coffee_table_set_1796391226653.jpg',
    subcategories: ['3-Piece Table Sets', 'Console & Coffee Tables'],
    displayOrder: 6
  },
  {
    id: 'cat-5',
    name: 'Accent Chairs & Benches',
    slug: 'accent-chairs',
    description: 'Sculptural solid walnut lounge chairs, swivel seating, and boucle hinged storage benches.',
    image: '/assets/images/product_tufted_bench_ottoman_1796393398275.jpg',
    subcategories: ['Lounge Chairs', 'Storage Benches & Ottomans'],
    displayOrder: 7
  },
  {
    id: 'cat-2',
    name: 'Mattresses',
    slug: 'mattresses',
    description: '6", 7", 9" & 12" high-density Canadian foam, cooling bamboo, orthopedic, and pocket-coil hybrid mattresses (Twin to Cal King).',
    image: '/assets/images/nh_mattress_12in_1796406068456.jpg',
    subcategories: ['12-Inch Luxury Foam', '9-Inch Comfort Foam', '7-Inch Everyday Foam', '6-Series Slim Foam', 'Hybrid Mattresses', 'Plush Memory Foam', 'Orthopedic Support', 'High-Density Foam'],
    displayOrder: 2
  },
  {
    id: 'cat-4',
    name: 'Bedding',
    slug: 'bedding',
    description: 'Stonewashed organic flax linen duvet covers, sheets, and supportive down pillows.',
    image: '/assets/images/category_bedding_linen_1796358998498.jpg',
    subcategories: ['Linen Duvet Sets', 'Sheet Sets', 'Down Pillows'],
    displayOrder: 9
  },
  {
    id: 'cat-10',
    name: 'Sofa Beds & Futons',
    slug: 'sofa-beds-and-futons',
    description: 'Convertible klick-klack sofa beds, pull-out trundle sleepers, and solid frame futon mattresses.',
    image: '/assets/images/product_pullout_sectional_1796391227211.jpg',
    subcategories: ['Convertible Sofa Beds', 'Futon Loungers'],
    displayOrder: 10
  },
  {
    id: 'cat-11',
    name: 'TV Stands, Desks & Storage',
    slug: 'tv-stands-storage',
    description: 'Modern media consoles, home office writing desks, and matching bedroom storage pieces.',
    image: '/assets/images/category_dining_1786538832000.jpg',
    subcategories: ['Media Consoles & Storage', 'Home Office Desks'],
    displayOrder: 11
  }
];

export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSection[] = [
  {
    id: 'sec-hero',
    type: 'hero',
    title: 'Elevate Your Space.\nElevate Your Life.',
    subtitle: 'Luxury furniture, complete bedroom suites, and hybrid mattresses crafted for unmatched comfort across Canada.',
    content: 'Free Delivery Canada Wide • 120-Night Sleep Trial • 15-Year Warranty • Cash on Delivery Available',
    image: '/assets/images/hero_luna_sectional_1796358996933.jpg',
    buttonText: 'SHOP NOW',
    buttonUrl: '/shop',
    secondaryButtonText: 'EXPLORE 3D STUDIO',
    secondaryButtonUrl: '#studio-3d',
    enabled: true,
    order: 1
  },
  {
    id: 'sec-christmas-3d',
    type: 'christmas_3d_banner',
    title: 'Christmas Atelier Offer — 10% Off All Products',
    subtitle: 'Celebrate the season with an automatic 10% Christmas discount across every sofa, sleeper sectional, orthopedic mattress, bedroom suite & dining set.',
    content: '10% holiday discount applied automatically sitewide and at Cash on Delivery checkout · Free Delivery Canada Wide.',
    buttonText: 'SHOP 10% OFF CATALOG',
    buttonUrl: '/shop',
    secondaryButtonText: 'MATTRESSES (10% OFF)',
    secondaryButtonUrl: '/category/mattresses',
    enabled: true,
    order: 2
  },
  {
    id: 'sec-categories',
    type: 'categories',
    title: 'SHOP BY CATEGORY',
    subtitle: 'Explore curated collections for every room',
    buttonText: 'VIEW ALL',
    buttonUrl: '/shop',
    enabled: true,
    order: 3
  },
  {
    id: 'sec-mattresses',
    type: 'mattresses',
    title: 'LUXURY CANADIAN MATTRESSES',
    subtitle: '7", 9" & 12" High-Density Foam, Cooling Bamboo & Orthopedic Hybrid Mattresses — Twin to California King',
    image: '/assets/images/nh_mattress_12in_1796406068456.jpg',
    buttonText: 'VIEW ALL MATTRESSES',
    buttonUrl: '/category/mattresses',
    enabled: true,
    order: 4
  },
  {
    id: 'sec-studio-3d',
    type: 'studio_3d',
    title: 'INTERACTIVE 3D FURNITURE STUDIO',
    subtitle: 'Rotate, switch upholstery finishes, and inspect internal craftsmanship in real time before bringing North Haven home.',
    buttonText: 'BROWSE FULL CATALOG',
    buttonUrl: '/shop',
    enabled: true,
    order: 5
  },
  {
    id: 'sec-value-props',
    type: 'value_props',
    title: 'THE NORTH HAVEN STANDARD',
    subtitle: 'Handcrafted comfort backed by honest materials',
    enabled: true,
    order: 6
  },
  {
    id: 'sec-bestsellers',
    type: 'bestsellers',
    title: 'BEST SELLERS',
    subtitle: 'Our most loved sofas, bedroom suites, and sleep essentials',
    buttonText: 'VIEW ALL',
    buttonUrl: '/shop',
    enabled: true,
    order: 7
  },
  {
    id: 'sec-featured',
    type: 'featured_products',
    title: 'FULL TORONTO SHOWROOM CATALOG',
    subtitle: '500+ Sectionals, Beds, Bedroom Suites, Dining Sets, Bunk Beds, Sofa Beds & Mattresses',
    buttonText: 'EXPLORE ALL',
    buttonUrl: '/shop',
    enabled: true,
    order: 8
  },
  {
    id: 'sec-promo-sleep',
    type: 'promo_banner',
    title: 'Better Sleep Starts Here',
    subtitle: 'Experience the perfect balance of support and comfort with North Haven 7", 9" & 12" Mattresses.',
    image: '/assets/images/nh_mattress_12in_1796406068456.jpg',
    buttonText: 'EXPLORE MATTRESSES',
    buttonUrl: '/category/mattresses',
    enabled: true,
    order: 9
  },
  {
    id: 'sec-testimonials',
    type: 'testimonials',
    title: 'WHAT OUR CUSTOMERS SAY',
    subtitle: '4.9 (2,500+ Reviews)',
    enabled: true,
    order: 10
  },
  {
    id: 'sec-guarantees',
    type: 'guarantees',
    title: 'CANADA WIDE PROMISES',
    subtitle: 'Peace of mind with every order',
    enabled: true,
    order: 11
  },
  {
    id: 'sec-showroom',
    type: 'showroom_banner',
    title: 'VISIT OUR NORTH YORK SHOWROOM',
    subtitle: '120 Norfinch Dr, North York, ON M3N, Canada',
    content: 'Experience our custom sectionals, beds, bunk beds, dining sets, coffee tables, and mattresses in person. Open 7 days a week.',
    image: '/assets/images/product_bedroom_suite_1796391227352.jpg',
    buttonText: 'GET SHOWROOM DIRECTIONS',
    buttonUrl: '/showroom',
    enabled: false,
    order: 12
  }
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'NORTH HAVEN',
  domain: 'northhavenca.com',
  phone: '1.800.555.1234',
  whatsAppNumber: '+14389857452',
  email: 'Info@northhavenca.com',
  showroomAddress: '120 Norfinch Dr, North York, ON M3N, Canada',
  googleMapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2881.56428987402!2d-79.526233!3d43.76121!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b300f890731bd%3A0x861bc9942a78ff5a!2s120%20Norfinch%20Dr%2C%20North%20York%2C%20ON%20M3N%201X1%2C%20Canada!5e0!3m2!1sen!2sca!4v1710000000000!5m2!1sen!2sca',
  themeColorPrimary: '#2F2D2A',
  themeColorAccent: '#B4925A',
  header: {
    announcementText: 'Free Delivery Canada Wide',
    showAnnouncement: true,
    logoText: 'NORTH HAVEN',
    logoSubtext: 'Dream in Luxury, Sleep in Comfort.',
    logoImageUrl: '/assets/aistudio/image_59b37dc8.png',
    phoneNumber: '1.800.555.1234',
    whatsAppNumber: '+14389857452',
    enableSearch: true,
    enableWhatsApp: true,
    enableAIChat: true,
    navItems: [
      {
        id: 'nav-shop',
        label: 'SHOP',
        url: '/shop',
        subItems: [
          { label: 'All Furniture & Mattresses', url: '/shop' },
          { label: 'Sofas & Sectionals', url: '/category/sofas-and-sectionals' },
          { label: 'Beds & Bedroom Sets', url: '/category/beds-and-bedroom-sets' },
          { label: 'North Haven Atelier Custom', url: '/category/north-haven-atelier' },
          { label: 'Bunk Beds & Bedframes', url: '/category/bunk-beds' },
          { label: 'Dining Sets & Chairs', url: '/category/dining-sets' },
          { label: 'Coffee & Occasional Tables', url: '/category/coffee-tables' },
          { label: 'Accent Chairs & Benches', url: '/category/accent-chairs' }
        ]
      },
      {
        id: 'nav-mattresses',
        label: 'MATTRESSES',
        url: '/category/mattresses',
        subItems: [
          { label: 'All Mattresses', url: '/category/mattresses' },
          { label: 'Hybrid Mattresses', url: '/category/mattresses?sub=Hybrid%20Mattresses' },
          { label: 'Plush Memory Foam', url: '/category/mattresses?sub=Plush%20Memory%20Foam' },
          { label: 'Orthopedic Support', url: '/category/mattresses?sub=Orthopedic%20Support' },
          { label: 'High-Density Foam (T12/T22/T32)', url: '/category/mattresses?sub=High-Density%20Foam' }
        ]
      },
      {
        id: 'nav-bedding',
        label: 'BEDDING',
        url: '/category/bedding',
        subItems: [
          { label: 'All Bedding', url: '/category/bedding' },
          { label: 'Linen Duvet Sets', url: '/category/bedding?sub=Linen%20Duvet%20Sets' }
        ]
      },
      { id: 'nav-about', label: 'ABOUT US', url: '/page/our-story' },
      { id: 'nav-reviews', label: 'REVIEWS', url: '/#reviews' },
      { id: 'nav-contact', label: 'CONTACT', url: '/contact' }
    ]
  },
  footer: {
    logoText: 'NORTH HAVEN',
    logoImageUrl: '/assets/aistudio/image_59b37dc8.png',
    aboutText: 'Luxury furniture and mattresses designed for better living.',
    address: '120 Norfinch Dr, North York, ON M3N, Canada',
    phone: '1.800.555.1234',
    email: 'Info@northhavenca.com',
    whatsApp: '+14389857452',
    hours: 'Monday – Saturday: 10:00 AM – 8:00 PM | Sunday: 11:00 AM – 6:00 PM',
    copyright: '© 2026 North Haven. All Rights Reserved.',
    socialLinks: {
      facebook: 'https://facebook.com/northhavenca',
      instagram: 'https://instagram.com/northhavenca',
      pinterest: 'https://pinterest.com/northhavenca',
      linkedin: 'https://youtube.com/@northhavenca'
    },
    footerColumns: [
      {
        id: 'col-shop',
        title: 'SHOP',
        links: [
          { id: 'lnk-sofas', label: 'Sofas & Sectionals', url: '/category/sofas-and-sectionals' },
          { id: 'lnk-beds', label: 'Beds & Bedroom Sets', url: '/category/beds-and-bedroom-sets' },
          { id: 'lnk-atelier', label: 'Atelier Custom Beds', url: '/category/north-haven-atelier' },
          { id: 'lnk-bunks', label: 'Bunk Beds & Bedframes', url: '/category/bunk-beds' },
          { id: 'lnk-dining', label: 'Dining Sets & Chairs', url: '/category/dining-sets' },
          { id: 'lnk-mattresses', label: 'Mattresses', url: '/category/mattresses' }
        ]
      },
      {
        id: 'col-service',
        title: 'CUSTOMER SERVICE',
        links: [
          { id: 'lnk-track', label: 'Track My Order', url: '/page/track-order' },
          { id: 'lnk-returns', label: 'Returns & Exchanges', url: '/page/returns-exchanges' },
          { id: 'lnk-shipping', label: 'Shipping Information', url: '/page/shipping-information' },
          { id: 'lnk-faqs', label: 'FAQs', url: '/page/faqs' },
          { id: 'lnk-contact', label: 'Contact Us', url: '/contact' }
        ]
      },
      {
        id: 'col-about',
        title: 'ABOUT US',
        links: [
          { id: 'lnk-story', label: 'Our Story', url: '/page/our-story' },
          { id: 'lnk-why', label: 'Why Choose Us', url: '/page/why-choose-us' },
          { id: 'lnk-sustainability', label: 'Sustainability', url: '/page/sustainability' },
          { id: 'lnk-showroom', label: 'North York Showroom', url: '/showroom' },
          { id: 'lnk-warranty', label: '15-Year Warranty', url: '/page/warranty-care' }
        ]
      }
    ]
  },
  theme: DEFAULT_THEME_SETTINGS,
  promo: {
    enabled: true,
    title: 'Christmas Offer',
    discountPercent: 10,
    badgeText: 'Christmas Offer · 10% Off'
  }
};

export const DEFAULT_AI_SETTINGS: AISettings = {
  enabled: true,
  botName: 'North Haven Concierge',
  welcomeMessage:
    'Hello! Welcome to North Haven. How can I help you choose the right sofa, bedroom suite (Felicia, Katrina, Ashford), bunk bed, dining set, or mattress today?',
  systemInstructions:
    'You are the official Furniture & Sleep Concierge for NORTH HAVEN (northhavenca.com). Be warm, articulate, and helpful. Reference our full North Haven catalog: Sofas & Sectionals (Luna Modular Sectional, Norfinch NH-1226 Reversible Pull-Out Sleeper Sectional, St. Clair Power Reclining Set, Aria Linen Sofa, Yorkville Click-Clack Sofa Bed), Beds & Bedroom Suites (Felicia, Katrina, Charley, Jenna, Olivia, Ashford, Wellington, NH-2196 Winged Bed, NH-2334 Velvet Gold-Trim 4-Drawer Storage Bed, NH-2178 Shelved Storage Bed, Champagne Wingback LED Bed, North Haven Atelier Custom Scandi & Hydraulic Lift Beds), Bunk Beds & Bedframes (Muskoka Twin-Over-Full Staircase Bunk, Aurora Steel Bunk, NH-T51 Adjustable Steel Frame), Dining Sets (Calacatta Sintered Stone, NH-3201 High-Gloss Faux Marble, NH-3106 Classic Espresso, NH-3107 Extended Espresso, Montcalm Solid Oak, Vaughan Champagne Velvet Dining Chairs), Coffee Tables (Kensington 3-Piece Marble Set, Halifax Wood Set), Accent Chairs & Benches (Belgrave Lounge Chair, Eglinton Boucle Storage Bench), and Mattresses (Royal Comfort, Cloud Plush, Orthopedic Firm, NH-10" High-Density Canadian Foam). Mention our 120-night sleep trial, 15-year warranty, free Canada-wide delivery, and North York showroom at 120 Norfinch Dr.',
  suggestedQuestions: [
    'Show me pull-out sleeper sectionals (NH-1226)',
    'Compare Felicia, Katrina, and Ashford Bedroom Suites',
    'Tell me about NH-2334 Velvet Storage Bed',
    'Where is your North York showroom located?'
  ],
  whatsAppCtaText: 'WhatsApp Customer Support (+1 438-985-7452)',
  modelAlias: 'gemini-4-hydrogen'
};

export const DEFAULT_PAGES: CustomPage[] = [
  {
    id: 'page-story',
    title: 'Our Story',
    slug: 'our-story',
    content:
      'Founded in Canada with a passion for quiet luxury and restorative rest, North Haven crafts enduring sofas, pull-out sectionals, complete bedroom suites, bunk beds, sintered stone dining sets, and hybrid mattresses. Every silhouette combines kiln-dried hardwood joinery, OEKO-TEX certified textiles, and timeless proportions made for everyday living.\n\nVisit our flagship showroom at 120 Norfinch Dr, North York, or explore online with free delivery Canada wide.',
    seoTitle: 'Our Story | North Haven Fine Furniture',
    seoDescription: 'Discover the craftsmanship, Canadian heritage, and materials behind North Haven furniture and mattresses.',
    published: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'page-why',
    title: 'Why Choose North Haven',
    slug: 'why-choose-us',
    content:
      '• Premium Materials: Kiln-dried birch, solid white oak, walnut veneers, Calacatta sintered stone, and breathable performance fabrics.\n• 120-Night Sleep Trial: Test any North Haven mattress at home with confidence.\n• 15-Year Warranty: Long-term protection covering structural frames and coil systems.\n• Free Delivery Canada Wide: Direct white-glove and courier options coast to coast.',
    seoTitle: 'Why Choose Us | North Haven',
    seoDescription: 'Learn why thousands of Canadian households trust North Haven for sofas, mattresses, and bedroom furniture.',
    published: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'page-sustainability',
    title: 'Sustainability & Materials',
    slug: 'sustainability',
    content:
      'We partner exclusively with responsible North American lumber mills, OEKO-TEX certified European linen weavers, and CertiPUR-US certified foam formulators free from ozone depleters and heavy metals.',
    seoTitle: 'Sustainability | North Haven',
    seoDescription: 'Eco-conscious materials and responsibly sourced hardwood craftsmanship at North Haven.',
    published: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'page-track',
    title: 'Track My Order',
    slug: 'track-order',
    content:
      'Once your furniture or mattress dispatches from our North York warehouse, our logistics coordinator sends an SMS and email tracking link with your delivery window. For live updates, call 1.800.555.1234 or message our showroom team on WhatsApp with your order reference.',
    seoTitle: 'Track My Order | North Haven',
    seoDescription: 'Check dispatch and Canada-wide delivery updates for your North Haven furniture order.',
    published: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'page-returns',
    title: 'Returns & Exchanges',
    slug: 'returns-exchanges',
    content:
      'Every North Haven mattress includes our 120-Night Sleep Trial. Furniture and bedding items eligible for return may be exchanged or refunded within 30 days in unused condition. Contact Info@northhavenca.com or call 1.800.555.1234 to arrange an effortless pickup.',
    seoTitle: 'Returns & Exchanges | North Haven',
    seoDescription: 'Hassle-free returns and 120-night mattress sleep trial policy at North Haven.',
    published: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'page-shipping',
    title: 'Shipping Information',
    slug: 'shipping-information',
    content:
      'North Haven offers Free Delivery Canada Wide on furniture and mattress orders. In-stock GTA orders typically arrive within 2–5 business days via white-glove or doorstep courier, while coast-to-coast shipments arrive in 5–10 business days.',
    seoTitle: 'Shipping Information | North Haven',
    seoDescription: 'Free delivery Canada wide details and Greater Toronto Area white-glove service.',
    published: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'page-faqs',
    title: 'Frequently Asked Questions',
    slug: 'faqs',
    content:
      'How long is the mattress trial?\nAll North Haven mattresses include a 120-night home sleep trial.\n\nDo your sofas require assembly?\nOur modular sectionals connect in minutes without tools, and optional room-of-choice assembly is available across the GTA.\n\nCan I visit in person?\nYes — visit our North York showroom at 120 Norfinch Dr 7 days a week.',
    seoTitle: 'FAQs | North Haven',
    seoDescription: 'Answers to common questions about delivery, sleep trials, sizing, and warranties.',
    published: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'page-warranty',
    title: '15-Year Warranty & Care Guide',
    slug: 'warranty-care',
    content:
      'Every North Haven mattress and kiln-dried sofa frame is backed by our 15-Year Warranty against structural defects. Spot-clean performance boucle and linen fabrics with mild soap and lukewarm water.',
    seoTitle: '15-Year Warranty & Care | North Haven',
    seoDescription: '15-year structural warranty coverage and care instructions for North Haven furniture.',
    published: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'page-privacy',
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    content:
      'North Haven respects your privacy and collects only the contact details required to fulfill furniture consultations, showroom appointments, and Canada-wide deliveries. We never sell or rent customer information.',
    seoTitle: 'Privacy Policy | North Haven',
    seoDescription: 'Privacy practices for North Haven Fine Furniture customers.',
    published: true,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'page-terms',
    title: 'Terms of Service',
    slug: 'terms-of-service',
    content:
      'All product dimensions, pricing, and delivery timelines are provided in Canadian Dollars (CAD). Please ensure stairwells and doorways accommodate packaged furniture dimensions prior to delivery.',
    seoTitle: 'Terms of Service | North Haven',
    seoDescription: 'Customer terms of purchase and service for North Haven Fine Furniture.',
    published: true,
    updatedAt: new Date().toISOString()
  }
];
