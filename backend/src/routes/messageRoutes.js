import { Router } from 'express';
import { getMessages, postMessage } from '../controllers/messageController.js';

export const messageRouter = Router();
messageRouter.get('/', getMessages);
messageRouter.post('/', postMessage);
