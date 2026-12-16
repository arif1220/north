import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createApiRouter } from './server/routes/api.js';
import { closeDatabase, listCategories, listPages, listProducts } from './server/db.js';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '15mb' }));

  // Mount North Haven SQLite-backed REST API
  app.use('/api', createApiRouter());

  // Dynamic Search-Engine Sitemap covering all categories, CMS pages, and published products
  app.get('/sitemap.xml', (_req, res) => {
    const baseUrl = 'https://northhavenca.com';
    const today = new Date().toISOString().slice(0, 10);
    const categories = listCategories();
    const pages = listPages(false);
    const products = listProducts(false);

    const staticUrls = [
      { loc: `${baseUrl}/`, changefreq: 'daily', priority: '1.0' },
      { loc: `${baseUrl}/shop`, changefreq: 'daily', priority: '0.95' },
      { loc: `${baseUrl}/showroom`, changefreq: 'weekly', priority: '0.85' },
      { loc: `${baseUrl}/contact`, changefreq: 'monthly', priority: '0.75' }
    ];

    const categoryUrls = categories.map((cat) => ({
      loc: `${baseUrl}/category/${encodeURIComponent(cat.slug)}`,
      changefreq: 'weekly',
      priority: '0.88',
      image: cat.image,
      title: cat.name
    }));

    const pageUrls = pages.map((pg) => ({
      loc: `${baseUrl}/page/${encodeURIComponent(pg.slug)}`,
      changefreq: 'monthly',
      priority: '0.7'
    }));

    const productUrls = products.map((prod) => ({
      loc: `${baseUrl}/product/${encodeURIComponent(prod.slug)}`,
      changefreq: 'weekly',
      priority: '0.82',
      image: prod.image,
      title: prod.name
    }));

    const entries = [...staticUrls, ...categoryUrls, ...pageUrls, ...productUrls];
    const xmlLines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
      ...entries.map((entry) => {
        const imgPath = 'image' in entry && entry.image ? String(entry.image) : '';
        const absImg = imgPath
          ? imgPath.startsWith('http')
            ? imgPath
            : `${baseUrl}${imgPath.startsWith('/') ? imgPath : `/${imgPath}`}`
          : '';
        const imgBlock = absImg
          ? `\n    <image:image>\n      <image:loc>${escapeXml(absImg)}</image:loc>${
              'title' in entry && entry.title
                ? `\n      <image:title>${escapeXml(String(entry.title))}</image:title>`
                : ''
            }\n    </image:image>`
          : '';
        return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>${imgBlock}\n  </url>`;
      }),
      '</urlset>'
    ];

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send(xmlLines.join('\n'));
  });

  // Static uploads & public assets
  const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use(express.static(path.resolve(process.cwd(), 'public')));
  app.use('/uploads', express.static(uploadsDir));

  const distPath = path.resolve(process.cwd(), 'dist');
  const runningCompiledEntry = import.meta.url.endsWith('/server.js') || import.meta.url.endsWith('\\server.js');
  const isProd = process.env.NODE_ENV === 'production' || (runningCompiledEntry && fs.existsSync(distPath));

  if (isProd) {
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      if (req.path === '/api' || req.path.startsWith('/api/')) {
        return next();
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`North Haven server active on http://0.0.0.0:${PORT} (SQLite backend)`);
  });

  const shutdown = () => {
    closeDatabase();
    server.close(() => process.exit(0));
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

startServer();
