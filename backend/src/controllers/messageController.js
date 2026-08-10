import { listMessages, saveMessage } from '../services/messageService.js';

export function getMessages(req, res, next) {
  try {
    const messages = listMessages(req.query.limit);
    res.json({ data: messages });
  } catch (error) {
    next(error);
  }
}

export function postMessage(req, res, next) {
  try {
    const message = saveMessage(req.body);
    req.app.get('io')?.emit('message:new', message);
    res.status(201).json({ data: message });
  } catch (error) {
    next(error);
  }
}
