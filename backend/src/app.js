import cors from 'cors';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { messageRouter } from './routes/messageRoutes.js';

export function createApp() {
  const app = express();
  const allowedOrigin = process.env.CLIENT_ORIGIN || '*';

  app.use(cors({ origin: allowedOrigin === '*' ? true : allowedOrigin }));
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/messages', messageRouter);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
