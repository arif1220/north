import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createApiRouter } from './server/routes/api.js';
import { closeDatabase } from './server/db.js';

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
