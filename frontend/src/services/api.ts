import { API_URL } from '../config';
import type { Message } from '../types/chat';

export async function fetchMessages(): Promise<Message[]> {
  const response = await fetch(`${API_URL}/api/messages?limit=100`);
  if (!response.ok) {
    throw new Error('Failed to load chat history.');
  }

  const body = await response.json();
  return body.data as Message[];
}

export async function sendMessageViaRest(username: string, text: string): Promise<Message> {
  const response = await fetch(`${API_URL}/api/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, text }),
  });

  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error || 'Failed to send message.');
  }

  return body.data as Message;
}
