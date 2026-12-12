import express from 'express';
import { healthRouter } from './routes/health.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';

/**
 * Express application — exported separately from server startup
 * so tests/consumers can import the app without binding a port.
 */
export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());

  // API v1 routes
  app.use('/api/v1/health', healthRouter);

  // 404 for unmatched routes, then centralized error handling.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
