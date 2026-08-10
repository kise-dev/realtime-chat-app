import { createMessage, getRecentMessages } from '../repositories/messageRepository.js';
import { validateMessage } from '../utils/validateMessage.js';

export function saveMessage(payload) {
  const validation = validateMessage(payload);
  if (!validation.ok) {
    const error = new Error(validation.error);
    error.statusCode = 400;
    throw error;
  }

  return createMessage({
    ...validation.value,
    createdAt: new Date().toISOString(),
  });
}

export function listMessages(limitInput) {
  const parsed = Number.parseInt(String(limitInput ?? '100'), 10);
  const limit = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 1), 200) : 100;
  return getRecentMessages(limit);
}
