import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import { Role } from '@prisma/client';
import {
  getSkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
  seedSkills,
} from '../controllers/skillsController';

const router = Router();

// Public routes
router.get('/', getSkills);
router.get('/:id', getSkillById);

// Admin only routes
router.post('/', requireAuth, requireRole([Role.ADMIN]), createSkill);
router.put('/:id', requireAuth, requireRole([Role.ADMIN]), updateSkill);
router.delete('/:id', requireAuth, requireRole([Role.ADMIN]), deleteSkill);

// Seed skills route (admin only)
router.post('/seed', requireAuth, requireRole([Role.ADMIN]), seedSkills);

export default router;