import fs from 'node:fs';
import path from 'node:path';

function decodeHtml(str = '') {
  return String(str)
    .replace(/&#038;|&amp;/g, '&')
    .replace(/&#8217;|&#x2019;|&rsquo;/g, "'")
    .replace(/&#8216;|&lsquo;/g, "'")
    .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8212;|&mdash;/g, '—')
    .replace(/&#036;/g, '$')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function stripBrand(text = '') {
  return decodeHtml(text)
    .replace(/\bTitus\s*Furniture\b/gi, 'North Haven')
    .replace(/\bTitus\b/gi, 'North Haven')
    .replace(/\bRoyal\s*Rest\b/gi, 'North Haven')
    .replace(/\bRoyalRest\b/gi, 'North Haven')
    .replace(/\(Test\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html = '') {
  return stripBrand(
    String(html)
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>|<\/li>|<\/h\d>|<\/tr>/gi, '\n')
      .replace(/<td[^>]*>/gi, ' | ')
      .replace(/<[^>]+>/g, ' ')
  );
}

function slugify(str = '') {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

const CATEGORY_FALLBACK_IMG = {
  'Mattresses': '/assets/images/nh_mattress_12in_1796406068456.jpg',
  'Beds & Bedroom Sets': '/assets/images/product_bedroom_suite_1796391227352.jpg',
  'North Haven Atelier Custom': '/assets/images/product_led_storage_bed_1796391228695.jpg',
  'Bunk Beds & Bedframes': '/assets/images/category_bunk_bed_1796391226305.jpg',
  'Sofas & Sectionals': '/assets/images/hero_luna_sectional_1796358996933.jpg',
  'Sofa Beds & Futons': '/assets/images/product_pullout_sectional_1796391227211.jpg',
  'Dining Sets & Chairs': '/assets/images/product_marble_dining_set_1796391229092.jpg',
  'Coffee & Occasional Tables': '/assets/images/category_coffee_table_set_1796391226653.jpg',
  'Accent Chairs & Benches': '/assets/images/category_accent_chair_1796358998526.jpg',
  'TV Stands, Desks & Storage': '/assets/images/category_dining_1786538832000.jpg'
};

function mapTitusCategory(termNames = [], link = '', title = '', text = '') {
  const joined = `${termNames.join(' ')} ${link} ${title}`.toLowerCase();
  if (/\bframe\b.*(?:glides|wheels|support)/i.test(title) || /bed frames/.test(joined)) {
    return { category: 'Bunk Beds & Bedframes', subcategory: 'Adjustable Metal Frames', defaultPrice: '$149' };
  }
  if (/mattress|futon mattress|t12-s|t5, t6/i.test(joined) && !/sofa bed|klick klack|frame|rosemount|rosemont/.test(joined)) {
    return { category: 'Mattresses', subcategory: 'High-Density Foam', defaultPrice: '$349' };
  }
  if (/bunkbed|bunk bed|daybed|trundle/.test(joined)) {
    return { category: 'Bunk Beds & Bedframes', subcategory: 'Staircase Bunks', defaultPrice: '$799' };
  }
  if (/sofa bed|klick klack|pull-out|sleeper/.test(joined)) {
    return { category: 'Sofa Beds & Futons', subcategory: 'Convertible Sofa Beds', defaultPrice: '$899' };
  }
  if (/sectional/.test(joined)) {
    return { category: 'Sofas & Sectionals', subcategory: 'Sectionals', defaultPrice: '$1,599' };
  }
  if (/sofa set|sofas|sofa\b|recliner|loveseat/.test(joined)) {
    return { category: 'Sofas & Sectionals', subcategory: 'Sofas', defaultPrice: '$1,199' };
  }
  if (/rosemount|rosemont|masterpiece|signature collection/.test(joined)) {
    return { category: 'North Haven Atelier Custom', subcategory: 'Custom Platform Beds', defaultPrice: '$1,149' };
  }
  if (/bedroom set|headboard|platform|beds\b|bed\b|bed frame/.test(joined)) {
    return { category: 'Beds & Bedroom Sets', subcategory: /platform/.test(joined) ? 'Upholstered Beds' : 'Bedroom Suites', defaultPrice: '$699' };
  }
  if (/stool|pub set|dining chair|chair\b/.test(joined) && !/dining set/.test(joined)) {
    if (/stool|pub/.test(joined)) return { category: 'Dining Sets & Chairs', subcategory: 'Dining Chairs', defaultPrice: '$249' };
    if (/dining/.test(joined)) return { category: 'Dining Sets & Chairs', subcategory: 'Dining Chairs', defaultPrice: '$229' };
    return { category: 'Accent Chairs & Benches', subcategory: 'Lounge Chairs', defaultPrice: '$499' };
  }
  if (/bench|ottoman|chaise/.test(joined)) {
    return { category: 'Accent Chairs & Benches', subcategory: 'Storage Benches & Ottomans', defaultPrice: '$349' };
  }
  if (/dining set|dinette|dining\b/.test(joined)) {
    return { category: 'Dining Sets & Chairs', subcategory: /marble/.test(joined) ? 'Marble & Glass Dining' : 'Solid Wood Tables', defaultPrice: '$1,299' };
  }
  if (/coffee|end table|console|occasional|side table/.test(joined)) {
    return { category: 'Coffee & Occasional Tables', subcategory: '3-Piece Table Sets', defaultPrice: '$449' };
  }
  if (/tv stand|desk|accessory|accessories|cabinet|nightstand|dresser/.test(joined)) {
    return { category: 'TV Stands, Desks & Storage', subcategory: 'Media Consoles & Storage', defaultPrice: '$429' };
  }
  return { category: 'Beds & Bedroom Sets', subcategory: 'Bedroom Suites', defaultPrice: '$649' };
}

function extractColorAndMaterial(termNames = []) {
  const knownColors = ['Beige', 'Black', 'Blue', 'Brown', 'Cream', 'Gold', 'Grey', 'Gray', 'Green', 'Navy', 'Taupe', 'White', 'Walnut', 'Espresso', 'Champagne', 'Ivory', 'Charcoal', 'Emerald', 'Silver'];
  const knownMaterials = ['Boucle', 'Chenille', 'Faux Leather', 'Faux Marble', 'Glass', 'Leather', 'Leatherette', 'Linen', 'Marble', 'Marble Veneer', 'Metal', 'Chrome Metal', 'Black Metal', 'Gold Metal', 'Solid Wood', 'Engineered Wood', 'Velvet', 'Corduroy', 'Teddy Fabric', 'High-Density Foam', 'Wood Veneer', 'Microfiber'];

  const colors = termNames.filter(t => knownColors.some(c => t.toLowerCase() === c.toLowerCase()));
  const materials = termNames.filter(t => knownMaterials.some(m => t.toLowerCase() === m.toLowerCase()));

  return {
    color: colors.length ? colors.slice(0, 3).join(' / ') : 'Neutral Charcoal / Ivory',
    material: materials.length ? materials.slice(0, 3).join(', ') : 'Kiln-Dried Frame & Premium Upholstery'
  };
}

function extractFeatures(html = '', fallbackSub = '') {
  const liMatches = [...html.matchAll(/<li[^>]*>(.*?)<\/li>/gis)].map(m => stripTags(m[1]).trim()).filter(s => s.length > 6 && s.length < 180);
  if (liMatches.length >= 2) return liMatches.slice(0, 5);
  return [
    `Crafted for lasting comfort (${fallbackSub || 'Canadian Showroom Grade'})`,
    'Kiln-dried structural support & reinforced joinery',
    'Free Delivery Canada Wide & Showroom Support at 120 Norfinch Dr'
  ];
}

function extractDimensions(text = '', termNames = []) {
  const dimMatch = text.match(/(\d+(?:\.\d+)?["”]?\s*[LlWwHhDd]\s*x\s*\d+(?:\.\d+)?["”]?\s*[LlWwHhDd](?:\s*x\s*\d+(?:\.\d+)?["”]?\s*[LlWwHhDd])?)/i);
  if (dimMatch) return dimMatch[1];
  const sizes = termNames.filter(t => /^(Twin|Single|Double|Full|Queen|King|California King|Double\/Full)/i.test(t));
  if (sizes.length) return `Available in ${sizes.join(', ')}`;
  return 'Standard Canadian Showroom Dimensions (Contact for Exact Measurements)';
}

function enrichTitle(rawTitle, category, subcategory, text) {
  const cleaned = stripBrand(rawTitle);
  // If title is only a code like T2177, R119, 3116/249, T10_20_30
  if (/^[TR]?\d[\w/\-\s"]*$/i.test(cleaned) || cleaned.length <= 10) {
    const code = cleaned.replace(/^T(?=\d)/i, 'NH-');
    // Look for noun phrase in description
    const matchNoun = text.match(/(?:with our|introducing our|elevate your[^.]*with our)\s+(?:exquisite|contemporary|stylish|stunning|classic|modern|luxurious)?\s*([A-Z][a-zA-Z\s\-&]{4,42}?)(?:\.|,|!|\n)/i);
    if (matchNoun && matchNoun[1]) {
      const phrase = matchNoun[1].trim().replace(/\s+/g, ' ');
      return `North Haven ${code} ${phrase}`.replace(/\s+/g, ' ').trim();
    }
    return `North Haven ${code} ${subcategory || category}`.replace(/\s+/g, ' ').trim();
  }
  if (!/north haven/i.test(cleaned)) {
    return `${cleaned}`;
  }
  return cleaned;
}

async function run() {
  console.log('1. Fetching Titus sitemaps...');
  const sitemapImgs = new Map();
  for (const sUrl of [
    'https://www.titusfurniture.ca/product-sitemap1.xml',
    'https://www.titusfurniture.ca/product-sitemap2.xml',
    'https://www.titusfurniture.ca/product-sitemap3.xml'
  ]) {
    const xml = await (await fetch(sUrl)).text();
    for (const uBlock of xml.matchAll(/<url>(.*?)<\/url>/gs)) {
      const loc = uBlock[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
      const imgs = [...uBlock[1].matchAll(/<image:loc>([^<]+)<\/image:loc>/g)]
        .map(m => m[1])
        .filter(u => !/assemblyinstructions|TITUSLOGO|T-logo|cropped-title|logo/i.test(u));
      if (loc) sitemapImgs.set(loc, [...new Set(imgs)]);
    }
  }

  console.log('2. Fetching Titus categories & products...');
  const cats = await (await fetch('https://www.titusfurniture.ca/wp-json/wp/v2/product_cat?per_page=100')).json();
  const catMap = Object.fromEntries(cats.map(c => [c.id, stripBrand(c.name)]));

  const rawTitus = [];
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`https://www.titusfurniture.ca/wp-json/wp/v2/product?per_page=100&page=${page}&_embed=1`);
    if (!res.ok) break;
    const arr = await res.json();
    if (!Array.isArray(arr) || arr.length === 0) break;
    rawTitus.push(...arr);
    console.log(`   Fetched Titus page ${page}: ${arr.length} items`);
  }

  console.log('3. Fetching Royal Rest products & mattresses...');
  const rrRes = await fetch('https://royalrest.ca/wp-json/wc/store/v1/products?per_page=100');
  const rawRoyalRest = await rrRes.json();
  console.log(`   Fetched Royal Rest: ${rawRoyalRest.length} items`);

  const products = [];
  const usedSlugs = new Set();
  const usedSkus = new Set();

  function uniqueSlug(base) {
    let s = slugify(base) || 'north-haven-item';
    let candidate = s;
    let i = 2;
    while (usedSlugs.has(candidate)) {
      candidate = `${s}-${i++}`;
    }
    usedSlugs.add(candidate);
    return candidate;
  }

  function uniqueSku(base) {
    let s = String(base || 'NH-ITEM').toUpperCase().replace(/[^A-Z0-9\-]/g, '').slice(0, 28) || 'NH-ITEM';
    let candidate = s;
    let i = 2;
    while (usedSkus.has(candidate)) {
      candidate = `${s}-${i++}`;
    }
    usedSkus.add(candidate);
    return candidate;
  }

  // ---- First: Royal Rest Mattresses (Featured prominently!) ----
  const RR_MATTRESS_IMAGES = {
    '12': '/assets/images/nh_mattress_12in_1796406068456.jpg',
    '9': '/assets/images/nh_mattress_9in_1796406082531.jpg',
    '7': '/assets/images/nh_mattress_7in_1796406101873.jpg'
  };

  for (const rr of rawRoyalRest) {
    const catsArr = (rr.categories || []).map(c => stripBrand(c.name));
    const isMattress = catsArr.some(c => /mattress/i.test(c));
    const cleanTitle = stripBrand(rr.name)
      .replace(/^North Haven/i, 'North Haven')
      .trim();
    const displayName = /^North Haven/i.test(cleanTitle)
      ? cleanTitle
      : `North Haven ${cleanTitle}`;

    const rawPriceCents = Number(rr.prices?.price || 0);
    const minPrice = rawPriceCents > 0 ? Math.round(rawPriceCents / 100) : 499;
    const hasRange = rr.prices?.price_range && Number(rr.prices.price_range.max_amount) > Number(rr.prices.price_range.min_amount);
    const priceStr = hasRange ? `From $${minPrice.toLocaleString()}` : `$${minPrice.toLocaleString()}`;

    const descHtml = rr.description || rr.short_description || '';
    const shortText = stripTags(rr.short_description || descHtml).slice(0, 220);
    const fullText = stripTags(descHtml || rr.short_description)
      .replace(/\.spec-table[\s\S]*?(?=Size\s+Dimensions)/i, '')
      .trim();

    const imgs = (rr.images || [])
      .map(i => i.src)
      .filter(u => u && !/Royalrest-logo|Favicon/i.test(u));

    let mainImage = imgs[0] || CATEGORY_FALLBACK_IMG['Mattresses'];
    let gallery = imgs;

    if (isMattress) {
      if (/12\s*inch/i.test(displayName)) {
        mainImage = RR_MATTRESS_IMAGES['12'];
      } else if (/9\s*inch/i.test(displayName)) {
        mainImage = RR_MATTRESS_IMAGES['9'];
      } else {
        mainImage = RR_MATTRESS_IMAGES['7'];
      }
      gallery = [mainImage, ...imgs.slice(1)];
    }

    let mappedCat = 'Sofas & Sectionals';
    let subCat = 'Showroom Collection';
    if (isMattress) {
      mappedCat = 'Mattresses';
      subCat = /12/i.test(displayName) ? '12-Inch Luxury Foam' : /9/i.test(displayName) ? '9-Inch Comfort Foam' : '7-Inch Everyday Foam';
    } else if (catsArr.some(c => /bed/i.test(c))) {
      mappedCat = 'Beds & Bedroom Sets';
      subCat = catsArr.some(c => /platform/i.test(c)) ? 'Platform Beds' : 'Headboard Beds';
    } else if (catsArr.some(c => /dining chair/i.test(c))) {
      mappedCat = 'Dining Sets & Chairs';
      subCat = 'Dining Chairs';
    } else if (catsArr.some(c => /coffee/i.test(displayName))) {
      mappedCat = 'Coffee & Occasional Tables';
      subCat = '3-Piece Table Sets';
    } else if (catsArr.some(c => /dining/i.test(c))) {
      mappedCat = 'Dining Sets & Chairs';
      subCat = 'Marble & Glass Dining';
    } else if (catsArr.some(c => /recliner/i.test(c))) {
      mappedCat = 'Sofas & Sectionals';
      subCat = 'Recliner Sofa Sets';
    } else if (catsArr.some(c => /sectional/i.test(displayName))) {
      mappedCat = 'Sofas & Sectionals';
      subCat = 'Sectional Sofas';
    }

    const sizesList = isMattress
      ? 'Twin (75"x39"), Twin XL (80"x39"), Full (75"x54"), Queen (80"x60"), King (80"x76"), Cal King (84"x72")'
      : 'Standard Canadian Showroom Sizing';

    const specs = isMattress
      ? {
          'Available Sizes': 'Twin, Twin XL, Full, Queen, King, California King',
          'Firmness Options': 'Firm, Medium-Firm, Plush',
          'Profile Height': /12/i.test(displayName) ? '12 Inches' : /9/i.test(displayName) ? '9 Inches' : '7 Inches',
          'Core Construction': 'High-Density CertiPUR-US Canadian Support Foam',
          'Sleep Trial & Warranty': '120-Night Sleep Trial · 15-Year Warranty'
        }
      : {
          Collection: 'North Haven Showroom Collection',
          Warranty: '15-Year Structural Warranty',
          Delivery: 'Free Delivery Canada Wide'
        };

    const skuClean = uniqueSku(
      String(rr.sku || `NH-RR-${rr.id}`).replace(/^RR/i, 'NH-')
    );

    products.push({
      id: `nh-rr-${rr.id}`,
      name: displayName,
      slug: uniqueSlug(displayName),
      sku: skuClean,
      category: mappedCat,
      subcategory: subCat,
      description: fullText || shortText || `${displayName} crafted for lasting Canadian comfort.`,
      shortDescription: shortText || `${displayName} — Free Delivery Canada Wide.`,
      price: priceStr,
      material: isMattress ? 'High-Density Comfort Foam & Breathable Knit Cover' : 'Solid Hardwood & Performance Upholstery',
      color: isMattress ? 'Quilted Charcoal & Organic White Knit' : 'Showroom Designer Finish',
      finish: isMattress ? 'Breathable Quilted Bamboo-Knit Surface' : 'Custom Showroom Finish',
      dimensions: sizesList,
      features: extractFeatures(descHtml, subCat),
      specifications: specs,
      availability: 'In Stock',
      leadTime: 'In Stock — Free Canada Delivery',
      image: mainImage,
      gallery: gallery.length ? gallery : [mainImage],
      isFeatured: isMattress || rawRoyalRest.indexOf(rr) < 6,
      isNew: isMattress || rawRoyalRest.indexOf(rr) < 8,
      isBestseller: isMattress,
      published: true,
      tags: ['North Haven', mappedCat, subCat, ...(isMattress ? ['Mattress', 'Sleep Trial', 'Canada'] : [])]
    });
  }

  // Add additional Royal Rest Mattress firmness/size flagship variants so Homepage Mattress Showcase has rich dedicated models
  const extraMattressVariants = [
    {
      id: 'nh-rr-mat-6series',
      name: 'North Haven 6-Series Guest & Bunk Foam Mattress',
      sku: uniqueSku('NH-MAT6'),
      subcategory: '6-Series Slim Foam',
      price: 'From $210',
      image: RR_MATTRESS_IMAGES['7'],
      gallery: [RR_MATTRESS_IMAGES['7'], ...(rawRoyalRest.find(r => r.id === 2393)?.images?.slice(1).map(i => i.src) || [])],
      dimensions: 'Twin 75"x39"x6" · Full 75"x54"x6" · Queen 80"x60"x6"',
      shortDescription: 'Slim 6-inch supportive high-density foam mattress engineered for bunk beds, daybeds, and guest bedrooms.',
      description: 'Engineered from our Canadian high-density foam series, the North Haven 6-Series Foam Mattress delivers clean posture alignment with a breathable quilted cover ideal for bunk beds, trundles, and guest rooms. Available in Firm, Medium-Firm, and Plush across Twin, Twin XL, Full, Queen, King, and California King.',
      material: 'High-Density Resilient Support Foam & Cool Knit Cover',
      finish: 'Medium-Firm · 6-Inch Profile'
    },
    {
      id: 'nh-rr-mat-12plush',
      name: 'North Haven 12-Inch Bamboo Plush Euro-Foam Mattress',
      sku: uniqueSku('NH-MAT12P'),
      subcategory: '12-Inch Luxury Foam',
      price: 'From $289',
      image: rawRoyalRest.find(r => r.id === 3941)?.images?.[1]?.src || RR_MATTRESS_IMAGES['12'],
      gallery: [rawRoyalRest.find(r => r.id === 3941)?.images?.[1]?.src || RR_MATTRESS_IMAGES['12'], RR_MATTRESS_IMAGES['12']],
      dimensions: 'Twin to California King · 12" H Luxury Profile',
      shortDescription: 'Cooling organic bamboo quilted cover over multi-layer plush pressure-relieving foam for zero motion transfer.',
      description: 'Featuring a temperature-regulating bamboo surface and 12 inches of dual-density Canadian support foam, this plush edition cradles shoulders and hips while keeping the spine aligned all night.',
      material: 'Cooling Bamboo Knit & Dual-Density Memory Foam',
      finish: 'Plush Luxury · 12-Inch Profile'
    },
    {
      id: 'nh-rr-mat-9ortho',
      name: 'North Haven 9-Inch Orthopedic Bamboo Firm Mattress',
      sku: uniqueSku('NH-MAT9F'),
      subcategory: '9-Inch Comfort Foam',
      price: 'From $265',
      image: rawRoyalRest.find(r => r.id === 3917)?.images?.[1]?.src || RR_MATTRESS_IMAGES['9'],
      gallery: [rawRoyalRest.find(r => r.id === 3917)?.images?.[1]?.src || RR_MATTRESS_IMAGES['9'], RR_MATTRESS_IMAGES['9']],
      dimensions: 'Twin to California King · 9" H Orthopedic Profile',
      shortDescription: 'Targeted lumbar support core with breathable orthopedic bamboo ticking for back and stomach sleepers.',
      description: 'Built for sleepers needing firm orthopedic spinal alignment without sacrificing surface comfort. Features reinforced edge-to-edge support and a hypoallergenic bamboo cover.',
      material: 'Orthopedic High-Density Core & Bamboo Knit',
      finish: 'Firm Orthopedic · 9-Inch Profile'
    }
  ];

  for (const em of extraMattressVariants) {
    products.push({
      id: em.id,
      name: em.name,
      slug: uniqueSlug(em.name),
      sku: em.sku,
      category: 'Mattresses',
      subcategory: em.subcategory,
      description: em.description,
      shortDescription: em.shortDescription,
      price: em.price,
      material: em.material,
      color: 'Organic Bamboo White & Charcoal Border',
      finish: em.finish,
      dimensions: em.dimensions,
      features: [
        'Available in Twin, Twin XL, Full, Queen, King & California King',
        'Firm, Medium-Firm & Plush comfort calibration',
        '120-Night Sleep Trial & 15-Year Warranty',
        'Free Delivery Canada Wide'
      ],
      specifications: {
        'Available Sizes': 'Twin, Twin XL, Full, Queen, King, California King',
        'Firmness Options': 'Firm, Medium-Firm, Plush',
        'Sleep Trial': '120-Night Risk-Free Trial',
        'Warranty': '15-Year Canadian Warranty'
      },
      availability: 'In Stock',
      leadTime: 'In Stock — Free Canada Delivery',
      image: em.image,
      gallery: em.gallery,
      isFeatured: true,
      isNew: true,
      isBestseller: true,
      published: true,
      tags: ['Mattress', 'Foam Mattress', 'Bamboo', 'Canada']
    });
  }

  // ---- Second: All Titus Furniture Products ----
  // Deduplicate exact (Test) variants if non-test title exists
  const nonTestTitleKeys = new Set(
    rawTitus
      .filter(p => !/\(test\)/i.test(p.title?.rendered || ''))
      .map(p => stripBrand(p.title?.rendered || '').toLowerCase())
  );

  for (const p of rawTitus) {
    const rawTitle = decodeHtml(p.title?.rendered || '').trim();
    const isTest = /\(test\)/i.test(rawTitle) || /^test$/i.test(rawTitle);
    const baseCleanTitle = stripBrand(rawTitle);
    if (!baseCleanTitle || /^test$/i.test(baseCleanTitle)) {
      continue;
    }
    if (isTest && nonTestTitleKeys.has(baseCleanTitle.toLowerCase())) {
      continue;
    }

    const termNames = [
      ...(p.product_cat || []).map(id => catMap[id]).filter(Boolean),
      ...((p._embedded?.['wp:term'] || []).flat().map(t => stripBrand(t.name)).filter(Boolean))
    ];
    const uniqueTerms = [...new Set(termNames)];

    const contentHtml = p.content?.rendered || '';
    const plainDesc = stripTags(contentHtml);

    const { category, subcategory, defaultPrice } = mapTitusCategory(uniqueTerms, p.link || '', baseCleanTitle, plainDesc);
    const { color, material } = extractColorAndMaterial(uniqueTerms);

    const displayName = enrichTitle(rawTitle, category, subcategory, plainDesc);

    const featuredUrl = p._embedded?.['wp:featuredmedia']?.[0]?.source_url || '';
    const mapImgs = sitemapImgs.get(p.link) || [];
    const contentImgMatches = [...contentHtml.matchAll(/https:\/\/www\.titusfurniture\.ca\/wp-content\/uploads\/[^"'\s)]+\.(?:jpg|jpeg|png|webp)/gi)]
      .map(m => m[0])
      .filter(u => !/assemblyinstructions|TITUSLOGO|T-logo|cropped-title|logo/i.test(u));

    const allImgs = [...new Set([featuredUrl, ...mapImgs, ...contentImgMatches].filter(u => u && !/assemblyinstructions|TITUSLOGO|T-logo|cropped-title|logo/i.test(u)))];
    const mainImg = allImgs[0] || CATEGORY_FALLBACK_IMG[category] || '/assets/images/product_bedroom_suite_1796391227352.jpg';
    const gallery = allImgs.length ? allImgs.slice(0, 6) : [mainImg];

    const skuBase = baseCleanTitle.length <= 16 && /^[A-Za-z0-9/\-_"]+$/.test(baseCleanTitle)
      ? `NH-${baseCleanTitle.replace(/^T(?=\d)/i, '')}`
      : `NH-C${p.id}`;

    const shortDesc = plainDesc.length > 20
      ? plainDesc.slice(0, 210).trim() + (plainDesc.length > 210 ? '...' : '')
      : `${displayName} — Crafted for modern Canadian homes. Available through our 120 Norfinch Dr, North York showroom.`;

    const fullDesc = plainDesc.length > 20
      ? plainDesc
      : `${displayName} combines architectural elegance with everyday durability. Upholstered and finished to North Haven showroom standards with Free Delivery Canada Wide.`;

    products.push({
      id: `nh-tf-${p.id}`,
      name: displayName,
      slug: uniqueSlug(`${displayName}-${p.slug || p.id}`),
      sku: uniqueSku(skuBase),
      category,
      subcategory,
      description: fullDesc,
      shortDescription: shortDesc,
      price: defaultPrice,
      material,
      color,
      finish: uniqueTerms.find(t => /high gloss|matte|velvet|linen|boucle|tufted|chrome|gold|marble/i.test(t)) || 'Showroom Finish',
      dimensions: extractDimensions(plainDesc, uniqueTerms),
      features: extractFeatures(contentHtml, subcategory),
      specifications: {
        Collection: uniqueTerms.some(t => /rosemount|rosemont/i.test(t)) ? 'North Haven Rosemount Atelier' : 'North Haven Master Catalog',
        Category: category,
        Subcategory: subcategory,
        Delivery: 'Free Delivery Canada Wide'
      },
      availability: 'In Stock',
      leadTime: 'In Stock / 1–2 Weeks Delivery',
      image: mainImg,
      gallery,
      isFeatured: uniqueTerms.some(t => /new|rosemount/i.test(t)) && products.length < 180,
      isNew: uniqueTerms.some(t => /\bnew\b/i.test(t)),
      isBestseller: false,
      published: true,
      tags: ['North Haven', category, subcategory, ...uniqueTerms.slice(0, 5)]
    });
  }

  const outPath = path.resolve(process.cwd(), 'src', 'data', 'importedCatalog.ts');
  const fileContent = `// Auto-generated North Haven Full Catalog (Titus Furniture + Royal Rest Mattresses & Showroom Inventory)
// Rebranded cleanly to North Haven Fine Furniture
import { Product } from '../types';

export const IMPORTED_CATALOG_PRODUCTS: Product[] = ${JSON.stringify(products, null, 2)};
`;
  fs.writeFileSync(outPath, fileContent, 'utf8');
  console.log(`\nDONE! Wrote ${products.length} total products to src/data/importedCatalog.ts`);

  const byCat = {};
  for (const pr of products) byCat[pr.category] = (byCat[pr.category] || 0) + 1;
  console.log('Category breakdown:', byCat);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
