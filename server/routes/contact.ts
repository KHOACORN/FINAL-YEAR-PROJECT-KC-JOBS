import { Router } from 'express';
import { 
  getContactMessages, 
  getContactMessageById, 
  createContactMessage, 
  updateContactMessageStatus, 
  deleteContactMessage,
  getUserContactMessages
} from '../controllers/contactController';
import { requireAdminAuth } from '../middleware/adminAuth';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Public route for creating contact messages (from contact form)
router.post('/', createContactMessage);

// User route to get their own contact messages
router.get('/user', requireAuth, getUserContactMessages);

// Admin routes (protected)
router.get('/', requireAdminAuth, getContactMessages);
router.get('/:id', requireAdminAuth, getContactMessageById);
router.put('/:id/status', requireAdminAuth, updateContactMessageStatus);
// router.put('/:id/response', requireAdminAuth, updateContactMessageResponse);
router.delete('/:id', requireAdminAuth, deleteContactMessage);

export default router;