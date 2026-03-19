import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import multer from 'multer';
import * as userController from '../controllers/userController';
import * as applicationController from '../controllers/applicationController';

/**
 * User routes for profile management, skills, CVs, applications
 * All routes are under /api/user prefix
 */
const router = Router();

/**
 * Multer configuration for file uploads
 * - Avatar: Images only (max 10MB)
 * - CV: PDF, DOC, DOCX only (max 10MB)
 */
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    // For avatar: allow images
    if (req.path.includes('profile') && req.method === 'PUT') {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only image files allowed for avatar'));
      }
    }
    // For CV: allow PDF and documents
    else if (req.path.includes('cvs') && req.method === 'POST') {
      const allowedMimes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];
      if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Only PDF and DOC files allowed for CV'));
      }
    } else {
      cb(null, true);
    }
  },
});

// ============ PROFILE ROUTES ============
router.put('/profile', requireAuth, upload.single('avatar'), userController.updateProfile);

// ============ SKILLS ROUTES ============
router.get('/skills', requireAuth, userController.getSkills);
router.post('/skills', requireAuth, userController.addSkill);
router.delete('/skills/:skillId', requireAuth, userController.deleteSkill);

// Public route to get all skills
router.get('/skills/public/list', userController.getAllSkills);

// ============ CV ROUTES ============
router.get('/cvs', requireAuth, userController.getCVs);
router.post('/cvs', requireAuth, upload.single('cv'), userController.uploadCV);
router.delete('/cvs/:cvId', requireAuth, userController.deleteCV);

// ============ DASHBOARD ROUTES ============
router.get('/dashboard/stats', requireAuth, userController.getDashboardStats);

// ============ SAVED JOBS ROUTES ============
router.get('/saved-jobs', requireAuth, userController.getSavedJobs);
router.post('/saved-jobs', requireAuth, userController.saveJob);
router.delete('/saved-jobs/:jobId', requireAuth, userController.unsaveJob);

// ============ APPLICATION ROUTES ============
router.get('/applications', requireAuth, applicationController.getApplications);
router.get('/applications/:applicationId', requireAuth, applicationController.getApplication);
router.post('/applications', requireAuth, applicationController.createApplication);
router.post('/applications/:applicationId/withdraw', requireAuth, applicationController.withdrawApplication);

// ============ RECOMMENDATIONS ROUTES ============
router.get('/recommendations', requireAuth, applicationController.getRecommendedJobs);

// ============ COMPANY ROUTES ============
router.get('/companies', requireAuth, userController.getUserCompanies);

export default router;