/**
 * Environment configuration — validated once at startup.
 * Reads process.env directly; no dotenv dependency (Node 20.6+ /
 * 18.19+ supports --env-file natively when needed).
 */

function parsePort(raw: string | undefined): number {
  const port = Number(raw ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT value: ${JSON.stringify(raw)}. Expected integer 1-65535.`);
  }
  return port;
}

export const env = {
  port: parsePort(process.env.PORT),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProduction: (process.env.NODE_ENV ?? 'development') === 'production',
  appName: 'ojt-dtr-system',
} as const;
