import { Product, Category, HomepageSection, SiteSettings, AISettings, CustomPage, ThemeSettings } from '../types';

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

export const DEFAULT_PRODUCTS: Product[] = [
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
    id: 'nh-109',
    name: 'Norfinch Reversible Pull-Out Sleeper Sectional',
    slug: 'norfinch-reversible-pull-out-sleeper-sectional',
    sku: 'NH-SOF-109',
    category: 'Sofas & Sectionals',
    subcategory: 'Pull-Out Sleeper Sectionals',
    description:
      'Engineered for effortless entertaining and overnight hosting, the Norfinch Sleeper Sectional converts in seconds from a tailored L-shaped lounge into a full pull-out guest bed, complete with a hidden hydraulic storage chaise for blankets and pillows.',
    shortDescription:
      'Reversible L-shaped pull-out sleeper sectional with hidden storage chaise.',
    price: '$1,699',
    material: 'Heathered Performance Chenille, Solid Oak Plinth, Steel Glider Track',
    color: 'Warm Stone Grey',
    finish: 'Textured Matte Chenille & Light Oak',
    dimensions: '90" W x 60" D x 34" H (Sleeper Open: 80" x 54")',
    features: [
      'Smooth pull-out steel rail sleeper drawer converts in seconds',
      'Reversible left or right chaise with cavernous hidden storage',
      '3 plush lumbar throw pillows included',
      'Kiln-dried solid hardwood frame built in Canada'
    ],
    specifications: {
      'Configuration': 'Reversible Left/Right Storage Chaise',
      'Mechanism': 'Heavy-Duty Pull-Out Sleeper Trundle',
      'Seating': '4 Adults / Sleeps 2 Comfortably'
    },
    availability: 'In Stock',
    leadTime: '2-4 Business Days',
    image: '/assets/images/product_pullout_sectional_1796391227211.jpg',
    gallery: [
      '/assets/images/product_pullout_sectional_1796391227211.jpg',
      '/assets/images/hero_banner_living_1786538805572.jpg'
    ],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['Pull-Out Sectional', 'Sleeper Sofa', 'Storage Chaise', 'Sectionals']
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
      'A sleek, hardware-free architectural bedroom collection crafted in weathered ash grey veneer over kiln-dried Asian hardwood. Complete with a low-profile storage platform bed (footboard storage drawers + full wooden slat kit), handleless 6-drawer dresser with framed mirror, and matching nightstands.',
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
    image: '/assets/images/category_bedroom_1786538819887.jpg',
    gallery: [
      '/assets/images/category_bedroom_1786538819887.jpg',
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
      '/assets/images/category_bedroom_1786538819887.jpg'
    ],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['LED Bed', 'Wingback Bed', 'Custom Bed', 'Tufted', 'Canadian Made']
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
      '/assets/images/category_dining_1786538832000.jpg'
    ],
    isFeatured: true,
    isNew: true,
    published: true,
    tags: ['Marble Dining', 'Sintered Stone', 'Dining Set', 'Dining Chairs']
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
    category: 'Accent Chairs',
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
  }
];

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Sofas & Sectionals',
    slug: 'sofas-and-sectionals',
    description: 'Modular sectionals, reversible pull-out sleeper sectionals, power reclining sets, and tailored sofas.',
    image: '/assets/images/hero_luna_sectional_1796358996933.jpg',
    subcategories: ['Sectionals', 'Pull-Out Sleeper Sectionals', 'Sofas', 'Power Reclining Sets', 'Sofa Beds & Futons'],
    displayOrder: 1
  },
  {
    id: 'cat-2',
    name: 'Mattresses',
    slug: 'mattresses',
    description: 'Hybrid pocket-coil, orthopedic firm, and pressure-relieving plush mattresses with a 120-night trial.',
    image: '/assets/images/product_royal_mattress_1796358997224.jpg',
    subcategories: ['Hybrid Mattresses', 'Plush Memory Foam', 'Orthopedic Support'],
    displayOrder: 2
  },
  {
    id: 'cat-3',
    name: 'Beds & Bedroom Sets',
    slug: 'beds-and-bedroom-sets',
    description: 'Complete contemporary bedroom suites, sleigh beds, custom LED wingback storage beds, and upholstered frames.',
    image: '/assets/images/product_bedroom_suite_1796391227352.jpg',
    subcategories: ['Bedroom Suites', 'Upholstered Beds', 'LED & Storage Beds', 'Sleigh Beds'],
    displayOrder: 3
  },
  {
    id: 'cat-7',
    name: 'Bunk Beds & Bedframes',
    slug: 'bunk-beds',
    description: 'Solid wood storage staircase bunk beds, steel twin bunk frames, and heavy-duty foundations.',
    image: '/assets/images/category_bunk_bed_1796391226305.jpg',
    subcategories: ['Staircase Bunks', 'Metal Bunks & Bedframes'],
    displayOrder: 4
  },
  {
    id: 'cat-6',
    name: 'Dining Sets & Chairs',
    slug: 'dining-sets',
    description: 'Sintered Calacatta marble tables, solid white oak dining tables, and upholstered dining chairs.',
    image: '/assets/images/product_marble_dining_set_1796391229092.jpg',
    subcategories: ['Marble & Glass Dining', 'Solid Wood Tables', 'Dining Chairs'],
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
    name: 'Accent Chairs',
    slug: 'accent-chairs',
    description: 'Sculptural solid walnut lounge chairs and plush swivel accents.',
    image: '/assets/images/category_accent_chair_1796358998526.jpg',
    subcategories: ['Lounge Chairs', 'Swivel Chairs'],
    displayOrder: 7
  },
  {
    id: 'cat-4',
    name: 'Bedding',
    slug: 'bedding',
    description: 'Stonewashed organic flax linen duvet covers, sheets, and supportive down pillows.',
    image: '/assets/images/category_bedding_linen_1796358998498.jpg',
    subcategories: ['Linen Duvet Sets', 'Sheet Sets', 'Down Pillows'],
    displayOrder: 8
  }
];

export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSection[] = [
  {
    id: 'sec-hero',
    type: 'hero',
    title: 'Elevate Your Space.\nElevate Your Life.',
    subtitle: 'Luxury furniture, complete bedroom suites, and hybrid mattresses crafted for unmatched comfort across Canada.',
    content: 'Free Delivery Canada Wide • 120-Night Sleep Trial • 15-Year Warranty • Secure Payments',
    image: '/assets/images/hero_luna_sectional_1796358996933.jpg',
    buttonText: 'SHOP NOW',
    buttonUrl: '/shop',
    secondaryButtonText: 'EXPLORE 3D STUDIO',
    secondaryButtonUrl: '#studio-3d',
    enabled: true,
    order: 1
  },
  {
    id: 'sec-categories',
    type: 'categories',
    title: 'SHOP BY CATEGORY',
    subtitle: 'Explore curated collections for every room',
    buttonText: 'VIEW ALL',
    buttonUrl: '/shop',
    enabled: true,
    order: 2
  },
  {
    id: 'sec-studio-3d',
    type: 'studio_3d',
    title: 'INTERACTIVE 3D FURNITURE STUDIO',
    subtitle: 'Rotate, switch upholstery finishes, and inspect internal craftsmanship in real time before bringing North Haven home.',
    buttonText: 'BROWSE FULL CATALOG',
    buttonUrl: '/shop',
    enabled: true,
    order: 3
  },
  {
    id: 'sec-value-props',
    type: 'value_props',
    title: 'THE NORTH HAVEN STANDARD',
    subtitle: 'Handcrafted comfort backed by honest materials',
    enabled: true,
    order: 4
  },
  {
    id: 'sec-bestsellers',
    type: 'bestsellers',
    title: 'BEST SELLERS',
    subtitle: 'Our most loved sofas, bedroom suites, and sleep essentials',
    buttonText: 'VIEW ALL',
    buttonUrl: '/shop',
    enabled: true,
    order: 5
  },
  {
    id: 'sec-featured',
    type: 'featured_products',
    title: 'CURATED ROOM ESSENTIALS',
    subtitle: 'New arrivals across Dining, Bunk Beds, Bedroom Suites & Occasional Tables',
    buttonText: 'EXPLORE ALL',
    buttonUrl: '/shop',
    enabled: true,
    order: 6
  },
  {
    id: 'sec-promo-sleep',
    type: 'promo_banner',
    title: 'Better Sleep Starts Here',
    subtitle: 'Experience the perfect balance of support and comfort with North Haven Mattresses.',
    image: '/assets/images/product_royal_mattress_1796358997224.jpg',
    buttonText: 'EXPLORE MATTRESSES',
    buttonUrl: '/category/mattresses',
    enabled: true,
    order: 7
  },
  {
    id: 'sec-testimonials',
    type: 'testimonials',
    title: 'WHAT OUR CUSTOMERS SAY',
    subtitle: '4.9 (2,500+ Reviews)',
    enabled: true,
    order: 8
  },
  {
    id: 'sec-guarantees',
    type: 'guarantees',
    title: 'CANADA WIDE PROMISES',
    subtitle: 'Peace of mind with every order',
    enabled: true,
    order: 9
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
    order: 10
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
    announcementText: 'Free Delivery Canada Wide  |  120-Night Sleep Trial  |  15-Year Warranty',
    showAnnouncement: true,
    logoText: 'NORTH HAVEN',
    logoSubtext: 'Dream in Luxury, Sleep in Comfort.',
    logoImageUrl: '',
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
          { label: 'Bunk Beds & Bedframes', url: '/category/bunk-beds' },
          { label: 'Dining Sets & Chairs', url: '/category/dining-sets' },
          { label: 'Coffee & Occasional Tables', url: '/category/coffee-tables' },
          { label: 'Accent Chairs', url: '/category/accent-chairs' }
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
          { label: 'Orthopedic Support', url: '/category/mattresses?sub=Orthopedic%20Support' }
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
    logoImageUrl: '',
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
          { id: 'lnk-bunks', label: 'Bunk Beds & Bedframes', url: '/category/bunk-beds' },
          { id: 'lnk-mattresses', label: 'Mattresses', url: '/category/mattresses' },
          { id: 'lnk-dining', label: 'Dining Sets & Chairs', url: '/category/dining-sets' },
          { id: 'lnk-coffee', label: 'Coffee & Occasional Tables', url: '/category/coffee-tables' }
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
  theme: DEFAULT_THEME_SETTINGS
};

export const DEFAULT_AI_SETTINGS: AISettings = {
  enabled: true,
  botName: 'North Haven Concierge',
  welcomeMessage:
    'Hello! Welcome to North Haven. How can I help you choose the right sofa, bedroom suite, bunk bed, dining table, or mattress today?',
  systemInstructions:
    'You are the official Furniture & Sleep Concierge for NORTH HAVEN (northhavenca.com). Be warm, articulate, and helpful. Reference our real catalog items (Luna Modular Sectional Sofa, Norfinch Reversible Pull-Out Sleeper Sectional, St. Clair Power Reclining Sofa Set, Ashford Contemporary 5-Piece Bedroom Suite, Wellington Sleigh Solid Wood Bedroom Set, Champagne Wingback LED Halo Storage Bed, Muskoka Twin-Over-Full Staircase Bunk Bed, Calacatta Sintered Stone Dining Set, Kensington 3-Piece Marble & Brass Table Set, Royal Comfort Mattress, Cloud Plush Mattress) and mention our 120-night sleep trial, 15-year warranty, free Canada-wide delivery, and North York showroom at 120 Norfinch Dr.',
  suggestedQuestions: [
    'Show me pull-out sleeper sectionals with storage',
    'Compare Ashford vs Wellington Bedroom Suites',
    'Tell me about the Muskoka Staircase Bunk Bed',
    'Where is your North York showroom located?'
  ],
  whatsAppCtaText: 'Inquire on WhatsApp (+1 438-985-7452)',
  modelAlias: 'gemini-4-hydrogen'
};

export const DEFAULT_PAGES: CustomPage[] = [
  {
    id: 'page-story',
    title: 'Our Story',
    slug: 'our-story',
    content:
      'Founded in Canada with a passion for quiet luxury and restorative rest, North Haven crafts enduring sofas, pull-out sectionals, solid wood bedroom suites, bunk beds, sintered stone dining sets, and hybrid mattresses. Every silhouette combines kiln-dried hardwood joinery, OEKO-TEX certified textiles, and timeless proportions made for everyday living.\n\nVisit our flagship showroom at 120 Norfinch Dr, North York, or explore online with free delivery Canada wide.',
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
