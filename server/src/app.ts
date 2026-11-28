import express from 'express';
import mongoose from 'mongoose';
import { connectDb } from './config/db';
import { loadSharp } from './utils/blob';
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

  const health = (_: express.Request, res: express.Response) => {
    res.send('working');
  };
  app.get('/', health);
  app.get('/api', health);

  // Reports whether the DB connection and the image pipeline (sharp) work.
  app.get(['/health', '/api/health'], async (_, res) => {
    const check = async (fn: () => unknown) => {
      try {
        await fn();
        return 'ok';
      } catch (error: any) {
        return `error: ${error?.message ?? error}`;
      }
    };
    const db = await check(async () => {
      await connectDb();
      await mongoose.connection.db!.admin().ping();
    });
    const images = await check(() =>
      loadSharp()({ create: { width: 1, height: 1, channels: 3, background: '#000' } })
        .webp()
        .toBuffer()
    );
    const blob = process.env.BLOB_READ_WRITE_TOKEN ? 'ok' : 'error: BLOB_READ_WRITE_TOKEN not set';
    const ok = [db, images, blob].every((s) => s === 'ok');
    res.status(ok ? 200 : 500).json({ db, images, blob });
  });

  // On Vercel the API is served under /api on the same domain as the client
  // (see root vercel.json). The root mount keeps local dev URLs working.
  app.use('/api', router);
  app.use(router);

  return app;
};
