export function validateMessage(payload = {}) {
  const username = String(payload.username ?? '').trim();
  const text = String(payload.text ?? '').trim();

  if (!username) {
    return { ok: false, error: 'Username is required.' };
  }

  if (username.length > 30) {
    return { ok: false, error: 'Username must be 30 characters or fewer.' };
  }

  if (!text) {
    return { ok: false, error: 'Message cannot be empty.' };
  }

  if (text.length > 1000) {
    return { ok: false, error: 'Message must be 1000 characters or fewer.' };
  }

  return { ok: true, value: { username, text } };
}
