import dotenv from 'dotenv';
import { createApp } from '../app';

dotenv.config();

const PORT = process.env.PORT || 5173;

export const startServer = () => {
  const app = createApp();

  app.listen(PORT, () => {
    console.log(`I am listening boy, everything I hear is on - ${PORT} port`);
  });
};
