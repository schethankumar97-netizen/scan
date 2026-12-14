import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { createApp } from './backend/app.js';
import { APP_CONFIG } from './backend/config.js';
import { getDb } from './backend/database.js';
import { getScamClassifier } from './ml_models/tfidf_logreg.js';

async function startServer() {
  const db = getDb();
  // Warm up ML classifier on boot
  getScamClassifier();

  const app = createApp(db);

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(APP_CONFIG.port, '0.0.0.0', () => {
    console.log(`ScamSense AI server running on http://0.0.0.0:${APP_CONFIG.port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ScamSense AI server:', err);
  process.exit(1);
});
