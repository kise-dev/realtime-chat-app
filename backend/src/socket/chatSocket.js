import { saveMessage } from '../services/messageService.js';

const clients = new Map();

function emitPresence(io) {
  const users = [...new Set(clients.values())].sort((a, b) => a.localeCompare(b));
  io.emit('presence:update', {
    onlineCount: clients.size,
    users,
  });
}

export function registerChatSocket(io) {
  io.on('connection', (socket) => {
    const username = String(socket.handshake.auth?.username ?? 'Guest').trim().slice(0, 30) || 'Guest';
    clients.set(socket.id, username);
    emitPresence(io);

    socket.on('message:send', (payload, acknowledge = () => {}) => {
      try {
        const message = saveMessage({
          username,
          text: payload?.text,
        });

        io.emit('message:new', message);
        acknowledge({ ok: true, data: message });
      } catch (error) {
        acknowledge({ ok: false, error: error.message || 'Unable to send message.' });
      }
    });

    socket.on('typing:start', () => {
      socket.broadcast.emit('typing:update', { username, isTyping: true });
    });

    socket.on('typing:stop', () => {
      socket.broadcast.emit('typing:update', { username, isTyping: false });
    });

    socket.on('disconnect', () => {
      clients.delete(socket.id);
      socket.broadcast.emit('typing:update', { username, isTyping: false });
      emitPresence(io);
    });
  });
}
