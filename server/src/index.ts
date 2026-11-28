import { connectDb } from './config/db';
import { startServer } from './config/express';

connectDb()
  .then(() => {
    startServer();
  })
  .catch((error) => {
    console.error('DB connect fail, LOL!', error);
    process.exit(1);
  });
