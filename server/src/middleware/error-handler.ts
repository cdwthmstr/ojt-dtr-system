import type { NextFunction, Request, Response } from 'express';
import type { ApiResponse } from '@ojt-dtr/shared-types';

/** 404 handler — mounted after all routes. */
export function notFoundHandler(_req: Request, res: Response): void {
  const body: ApiResponse<never> = {
    success: false,
    error: { code: 'NOT_FOUND', message: 'Route not found' },
  };
  res.status(404).json(body);
}

/**
 * Central error handler — last middleware in the chain.
 * Never leaks stack traces or internals to clients.
 */
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  // Log full detail server-side only.
  console.error('[server:error]', err);

  const body: ApiResponse<never> = {
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'Internal server error' },
  };
  res.status(500).json(body);
}
