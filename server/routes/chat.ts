import { Router } from 'express';
import * as chatController from '../controllers/chatController';
import { requireAuth } from '../middleware/auth';

const router = Router();

/**
 * GET /api/chat/messages
 * Get recent chat messages for authenticated user
 */
router.get('/messages', requireAuth, chatController.getRecentMessages);

/**
 * POST /api/chat/messages
 * Create a new chat message
 */
router.post('/messages', requireAuth, chatController.createMessage);

export default router;