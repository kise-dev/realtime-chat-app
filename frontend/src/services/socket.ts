import { io, Socket } from 'socket.io-client';
import { API_URL } from '../config';

export function createChatSocket(username: string): Socket {
  return io(API_URL, {
    transports: ['websocket', 'polling'],
    auth: { username },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
  });
}
