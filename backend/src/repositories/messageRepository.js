import { db } from '../database/database.js';

const insertStatement = db.prepare(`
  INSERT INTO messages (username, text, created_at)
  VALUES (?, ?, ?)
`);

const getByIdStatement = db.prepare(`
  SELECT id, username, text, created_at AS createdAt
  FROM messages
  WHERE id = ?
`);

const getRecentStatement = db.prepare(`
  SELECT id, username, text, created_at AS createdAt
  FROM messages
  ORDER BY id DESC
  LIMIT ?
`);

export function createMessage({ username, text, createdAt }) {
  const result = insertStatement.run(username, text, createdAt);
  return getByIdStatement.get(result.lastInsertRowid);
}

export function getRecentMessages(limit = 100) {
  return getRecentStatement.all(limit).reverse();
}
