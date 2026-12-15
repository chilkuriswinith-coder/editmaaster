import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { BRAND } from '@2bhk/shared';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import type { DbClient } from './database/db.js';
import { buildOpenApiSpec } from './docs/openapi.js';
import { errorHandler, generalLimiter } from './middleware/common.js';
import { createAdminRouter } from './modules/admin/admin.routes.js';
import { createAiRouter } from './modules/ai/ai.routes.js';
import { createArenaRouter } from './modules/arena/arena.routes.js';
import { createAssignmentsRouter } from './modules/assignments/assignments.routes.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createCatalogRouter } from './modules/catalog/catalog.routes.js';

export function createApp(db: DbClient) {
  const app = express();

  app.set('trust proxy', 1);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = env.CORS_ORIGIN.split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin denied by CORS policy'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(generalLimiter);

  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      if (env.NODE_ENV !== 'test') {
        logger.info(
          {
            method: req.method,
            path: req.originalUrl,
            status: res.statusCode,
            ms: Date.now() - start,
          },
          'http_request'
        );
      }
    });
    next();
  });

  app.get('/health', async (_req, res) => {
    try {
      await db.query('SELECT 1 AS ok');
      res.json({
        status: 'ok',
        brand: BRAND.name,
        dbMode: db.isInMemory ? 'in_memory' : 'postgresql',
        timestamp: new Date().toISOString(),
      });
    } catch {
      res.status(503).json({ status: 'degraded', brand: BRAND.name });
    }
  });

  const apiV1 = express.Router();
  apiV1.get('/docs', (_req, res) => {
    res.json(buildOpenApiSpec());
  });

  apiV1.use('/auth', createAuthRouter(db));
  apiV1.use('/admin', createAdminRouter(db));
  apiV1.use('/', createCatalogRouter(db));
  apiV1.use('/', createAssignmentsRouter(db));
  apiV1.use('/', createArenaRouter(db));
  apiV1.use('/', createAiRouter(db));

  app.use('/api/v1', apiV1);

  app.use((_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  app.use(errorHandler);
  return app;
}
