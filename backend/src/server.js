import 'dotenv/config';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { closeDatabase } from './database/database.js';
import { createApp } from './app.js';
import { registerChatSocket } from './socket/chatSocket.js';

const port = Number(process.env.PORT || 4000);
const allowedOrigin = process.env.CLIENT_ORIGIN || '*';
const app = createApp();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigin === '*' ? true : allowedOrigin,
    methods: ['GET', 'POST'],
  },
});

app.set('io', io);
registerChatSocket(io);

httpServer.listen(port, '0.0.0.0', () => {
  console.log(`Chat API listening on http://0.0.0.0:${port}`);
});

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n${signal} received. Closing server...`);

  io.close(() => {
    httpServer.close(() => {
      closeDatabase();
      process.exit(0);
    });
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
