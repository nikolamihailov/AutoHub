import express from 'express';
import { createApp } from './app';
import { connectDb } from './config/db';

// Serverless entry used on Vercel (loaded by ../index.cjs). Vercel imports this
// app and calls it per request, so we never listen on a port here. The DB
// connection is opened lazily and reused while the function instance stays warm.
const app = express();

app.use(async (_req, res, next) => {
  try {
    await connectDb();
    next();
  } catch (error) {
    console.error('DB connect fail', error);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(503).json({ error: 'Database unavailable' });
  }
});

app.use(createApp());

export default app;
