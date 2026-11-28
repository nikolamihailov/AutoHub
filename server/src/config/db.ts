import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// const CONN_STR = process.env.MONGO_DB_URL; // mongodb://127.0.0.1:27017/
const CONN_STR = process.env.MONGO_DB_URL_SEC; // use this string instead mongodb://127.0.0.1:27017/
const DB_NAME = process.env.DB_NAME; // autohub-db

// On Vercel each warm function instance reuses the module scope, so we cache the
// connection promise instead of opening a new connection per request.
let connection: Promise<typeof mongoose> | null = null;

export const connectDb = async () => {
  if (!CONN_STR || !DB_NAME) {
    throw new Error('MONGO_DB_URL_SEC and DB_NAME must be set');
  }
  if (!connection) {
    connection = mongoose
      .connect(CONN_STR + DB_NAME, { serverSelectionTimeoutMS: 10_000 })
      .then((m) => {
        console.log("Database connected, let's gooo!");
        return m;
      })
      .catch((err) => {
        connection = null; // allow a retry on the next request
        throw err;
      });
  }
  return connection;
};
