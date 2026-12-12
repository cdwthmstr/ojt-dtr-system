import { Router } from 'express';
import type { ApiResponse } from '@ojt-dtr/shared-types';
import { env } from '../config/env.js';

export interface HealthData {
  status: 'ok';
  service: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
}

const startedAt = Date.now();

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  const internal: HealthData = {
    status: 'ok',
    service: env.appName,
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
  };

  // Wire format is snake_case — map camelCase internals explicitly
  // (see docs/api/rest-api-contract.md §1.6 naming convention).
  const { uptimeSeconds, ...rest } = internal;
  const body: ApiResponse<Omit<HealthData, 'uptimeSeconds'> & { uptime_seconds: number }> = {
    success: true,
    data: { ...rest, uptime_seconds: uptimeSeconds },
  };
  res.status(200).json(body);
});
