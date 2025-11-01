import { Router } from 'express';
import * as adminController from '../controllers/adminController';
import { requireAdminAuth, adminLogin, adminLogout, getAdminProfile } from '../middleware/adminAuth';
import { prisma } from '../lib/prisma';
import * as fs from 'fs';
import * as path from 'path';

const router = Router();

// ==================== PUBLIC AUTH ROUTES (NO AUTH REQUIRED) ====================
/**
 * POST /api/admin/login
 * Admin login endpoint - NO AUTHENTICATION REQUIRED
 */
router.post('/login', adminLogin);

/**
 * POST /api/admin/logout
 * Admin logout endpoint
 */
router.post('/logout', requireAdminAuth, adminLogout);

/**
 * GET /api/admin/profile
 * Get admin profile
 */
router.get('/profile', requireAdminAuth, getAdminProfile);

// Apply admin authentication to remaining routes
router.use(requireAdminAuth);

// ==================== DASHBOARD ====================
/**
 * GET /api/admin/dashboard/stats
 * Get dashboard statistics
 */
router.get('/dashboard/stats', adminController.getDashboardStats);

// Alias for backward compatibility
router.get('/dashboard', adminController.getDashboardStats);

// ==================== USER MANAGEMENT ====================
/**
 * GET /api/admin/users
 * Get all users with pagination and filters
 * Query params: page, limit, search, role
 */
router.get('/users', adminController.getAllUsers);

/**
 * GET /api/admin/users/:id
 * Get single user by ID
 */
router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        userCompanies: { include: { company: true } },
        _count: {
          select: {
            applications: true,
            cvs: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

/**
 * PATCH /api/admin/users/:id
 * Update user
 */
router.patch('/users/:id', adminController.updateUser);

/**
 * PUT /api/admin/users/:id (alias for backward compatibility)
 */
router.put('/users/:id', adminController.updateUser);

/**
 * DELETE /api/admin/users/:id
 * Delete user
 */
router.delete('/users/:id', adminController.deleteUser);

// ==================== JOB MANAGEMENT ====================
/**
 * GET /api/admin/jobs
 * Get all jobs with pagination and filters
 * Query params: page, limit, search, status
 */
router.get('/jobs', adminController.getAllJobs);

/**
 * GET /api/admin/jobs/:id
 * Get single job by ID
 */
router.get('/jobs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma } = req.app.locals;
    
    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        company: true,
        industry: true,
        skills: {
          include: {
            skill: true,
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({ success: true, job });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
});

/**
 * PATCH /api/admin/jobs/:id
 * Update job
 */
router.patch('/jobs/:id', adminController.updateJob);

/**
 * PUT /api/admin/jobs/:id (alias for backward compatibility)
 */
router.put('/jobs/:id', adminController.updateJob);

/**
 * DELETE /api/admin/jobs/:id
 * Delete job
 */
router.delete('/jobs/:id', adminController.deleteJob);

// ==================== COMPANY MANAGEMENT ====================
/**
 * GET /api/admin/companies
 * Get all companies with pagination and filters
 * Query params: page, limit, search
 */
router.get('/companies', adminController.getAllCompanies);

/**
 * GET /api/admin/companies/:id
 * Get single company by ID
 */
router.get('/companies/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma } = req.app.locals;
    
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        industry: true,
        _count: {
          select: {
            jobs: true,
            owner: true,
          },
        },
      },
    });

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json({ success: true, company });
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
});

/**
 * PATCH /api/admin/companies/:id
 * Update company
 */
router.patch('/companies/:id', adminController.updateCompany);

/**
 * PUT /api/admin/companies/:id (alias for backward compatibility)
 */
router.put('/companies/:id', adminController.updateCompany);

/**
 * DELETE /api/admin/companies/:id
 * Delete company
 */
router.delete('/companies/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma } = req.app.locals;
    
    // Check if company has jobs
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        _count: {
          select: { jobs: true },
        },
      },
    });

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    if (company._count.jobs > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete company with active jobs' 
      });
    }

    await prisma.company.delete({ where: { id } });

    res.json({ success: true, message: 'Company deleted successfully' });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(500).json({ error: 'Failed to delete company' });
  }
});

// ==================== APPLICATION MANAGEMENT ====================
/**
 * GET /api/admin/applications
 * Get all applications with pagination and filters
 * Query params: page, limit, status, jobId
 */
router.get('/applications', adminController.getAllApplications);

/**
 * GET /api/admin/applications/:id
 * Get single application by ID
 */
router.get('/applications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma } = req.app.locals;
    
    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
        job: {
          select: { 
            id: true, 
            title: true, 
            company: { 
              select: { name: true, logoUrl: true } 
            } 
          },
        },
        cv: {
          select: { id: true, fileName: true, filePath: true },
        },
      },
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    res.json({ success: true, application });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ error: 'Failed to fetch application' });
  }
});

/**
 * PATCH /api/admin/applications/:id
 * Update application status
 */
router.patch('/applications/:id', adminController.updateApplication);

/**
 * PUT /api/admin/applications/:id (alias for backward compatibility)
 */
router.put('/applications/:id', adminController.updateApplication);

/**
 * DELETE /api/admin/applications/:id
 * Delete application
 */
router.delete('/applications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma } = req.app.locals;
    
    await prisma.application.delete({ where: { id } });

    res.json({ success: true, message: 'Application deleted successfully' });
  } catch (error) {
    console.error('Delete application error:', error);
    res.status(500).json({ error: 'Failed to delete application' });
  }
});

// ==================== MEDIA MANAGEMENT ====================
/**
 * GET /api/admin/media
 * Get all uploaded media files
 */
router.get('/media', async (req, res) => {
  try {
    const uploadPath = 'uploads/admin';

    if (!fs.existsSync(uploadPath)) {
      return res.json({ success: true, files: [] });
    }

    const files = fs.readdirSync(uploadPath).map((filename: string) => {
      const filePath = path.join(uploadPath, filename);
      const stats = fs.statSync(filePath);
      return {
        filename,
        url: `/uploads/admin/${filename}`,
        size: stats.size,
        createdAt: stats.birthtime,
      };
    });

    res.json({ success: true, files });
  } catch (error) {
    console.error('Get media error:', error);
    res.status(500).json({ error: 'Failed to fetch media files' });
  }
});

/**
 * POST /api/admin/media/upload
 * Upload media file
 */
router.post('/media/upload', 
  adminController.uploadMiddleware.single('file'),
  adminController.uploadMedia
);

/**
 * DELETE /api/admin/media/:filename
 * Delete media file
 */
router.delete('/media/:filename', adminController.deleteMedia);

// ==================== STATISTICS & ANALYTICS ====================
/**
 * GET /api/admin/analytics/users
 * Get user statistics
 */
router.get('/analytics/users', async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    const { prisma } = req.app.locals;
    
    const daysAgo = parseInt(period.toString()) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysAgo);

    const [totalUsers, newUsers, usersByRole] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({
        where: {
          createdAt: {
            gte: startDate,
          },
        },
      }),
      prisma.user.groupBy({
        by: ['role'],
        _count: true,
      }),
    ]);

    res.json({
      success: true,
      analytics: {
        totalUsers,
        newUsers,
        usersByRole,
      },
    });
  } catch (error) {
    console.error('User analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch user analytics' });
  }
});

/**
 * GET /api/admin/analytics/jobs
 * Get job statistics
 */
router.get('/analytics/jobs', async (req, res) => {
  try {
    const { prisma } = req.app.locals;
    
    const [totalJobs, activeJobs, jobsByType] = await Promise.all([
      prisma.job.count(),
      prisma.job.count({ where: { isActive: true } }),
      prisma.job.groupBy({
        by: ['type'],
        _count: true,
      }),
    ]);

    res.json({
      success: true,
      analytics: {
        totalJobs,
        activeJobs,
        inactiveJobs: totalJobs - activeJobs,
        jobsByType,
      },
    });
  } catch (error) {
    console.error('Job analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch job analytics' });
  }
});

/**
 * GET /api/admin/analytics/applications
 * Get application statistics
 */
router.get('/analytics/applications', async (req, res) => {
  try {
    const { prisma } = req.app.locals;
    
    const [totalApplications, applicationsByStatus] = await Promise.all([
      prisma.application.count(),
      prisma.application.groupBy({
        by: ['status'],
        _count: true,
      }),
    ]);

    res.json({
      success: true,
      analytics: {
        totalApplications,
        applicationsByStatus,
      },
    });
  } catch (error) {
    console.error('Application analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch application analytics' });
  }
});

export default router;