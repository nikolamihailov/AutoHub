import express from 'express';
import { cors } from './middlewares/cors';
import { router } from './routes';

/**
 * Builds the Express app without binding to a port, so it can be used both by
 * the local dev server (src/index.ts) and the Vercel serverless entry (api/index.ts).
 */
export const createApp = () => {
  const app = express();

  // Images are uploaded as multipart via /uploads, so JSON bodies stay small.
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cors());

  app.get('/', (_, res) => {
    res.send('working');
  });

  app.use(router);

  return app;
};
