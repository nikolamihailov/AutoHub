import type { IncomingMessage, ServerResponse } from 'http';
import { connectDb } from '../src/config/db';
import { createApp } from '../src/app';

// Vercel serverless entry. vercel.json rewrites every path to this function,
// and Express does the routing from there.
const app = createApp();

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    await connectDb();
  } catch (error) {
    console.error('DB connect fail', error);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.end(JSON.stringify({ error: 'Database unavailable' }));
    return;
  }
  return app(req as any, res as any);
}
