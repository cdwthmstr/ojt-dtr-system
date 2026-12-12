import { app } from './app.js';
import { env } from './config/env.js';

const server = app.listen(env.port, () => {
  console.log(`[server] ${env.appName} listening on http://localhost:${env.port} (${env.nodeEnv})`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[server] Port ${env.port} is already in use.`);
  } else {
    console.error('[server] Failed to start:', err);
  }
  process.exit(1);
});
