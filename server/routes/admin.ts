import { Router } from 'express';
import * as adminController from '../controllers/adminController';
import { requireAdminAuth, adminLogin, adminLogout, getAdminProfile } from '../middleware/adminAuth';
import { prisma } from '../lib/prisma';
import * as fs from 'fs';
import * as path from 'path';
import { getContactMessages, getContactMessageById, updateContactMessageStatus, deleteContactMessage } from '../controllers/contactController';
import * as blogController from '../controllers/blogController';
import multer from 'multer';
import * as bcrypt from 'bcrypt';

const router = Router();

// Configure multer for media uploads
const mediaStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/media';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'media-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const mediaUpload = multer({
  storage: mediaStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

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

// ==================== CHAT MANAGEMENT ====================
/**
 * GET /api/admin/chat/messages
 * Get all chat messages with user details
 */
router.get('/chat/messages', async (req, res) => {
  try {
    const { prisma } = req.app.locals;
    
    const messages = await prisma.message.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatarUrl: true,
          },
        },
      },
    });

    res.json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error('Get chat messages error:', error);
    res.status(500).json({ error: 'Failed to fetch chat messages' });
  }
});

/**
 * DELETE /api/admin/chat/messages/:id
 * Delete a chat message
 */
router.delete('/chat/messages/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma } = req.app.locals;
    
    await prisma.message.delete({ where: { id } });

    res.json({ success: true, message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

/**
 * PATCH /api/admin/chat/messages/:id
 * Edit a chat message
 */
router.patch('/chat/messages/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const { prisma } = req.app.locals;
    
    // Validate content
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    // Limit message length
    if (content.length > 500) {
      return res.status(400).json({ error: 'Message too long (max 500 characters)' });
    }

    const message = await prisma.message.update({
      where: { id },
      data: { content: content.trim() },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatarUrl: true,
          },
        },
      },
    });

    res.json({
      success: true,
      message,
    });
  } catch (error) {
    console.error('Edit message error:', error);
    res.status(500).json({ error: 'Failed to edit message' });
  }
});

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

/**
 * POST /api/admin/users
 * Create new user
 */
router.post('/users', async (req, res) => {
  try {
    const { name, email, role, phone, address, bio } = req.body;

    // Hash password - using a default password for admin-created users
    const defaultPassword = 'Password123!';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashedPassword,
        role,
        phone,
        address,
        bio
      }
    });

    res.status(201).json({ success: true, user });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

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

/**
 * POST /api/admin/jobs
 * Create new job
 */
router.post('/jobs', async (req, res) => {
  try {
    const { title, description, location, type, experienceLevel, salaryMin, salaryMax, companyId, isActive } = req.body;

    const job = await prisma.job.create({
      data: {
        title,
        description,
        location,
        type,
        experienceLevel,
        salaryMin: salaryMin ? Number(salaryMin) : null,
        salaryMax: salaryMax ? Number(salaryMax) : null,
        companyId,
        isActive: isActive !== undefined ? Boolean(isActive) : true
      }
    });

    // Return full job object with company info
    const fullJob = await prisma.job.findUnique({
      where: { id: job.id },
      include: {
        company: true,
        industry: true,
        skills: {
          include: {
            skill: true,
          },
        },
      },
    });

    res.status(201).json({ 
      success: true, 
      job: fullJob,
      message: 'Job created successfully'
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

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
        jobs: {
          where: {
            isActive: true
          },
          include: {
            skills: {
              include: {
                skill: true
              }
            },
            applications: true
          }
        },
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
 * POST /api/admin/companies
 * Create new company
 */
router.post('/companies', async (req, res) => {
  try {
    const { name, description, website, industryId, logoUrl } = req.body;

    const company = await prisma.company.create({
      data: {
        name,
        description,
        website: website || null,
        industryId: industryId || null,
        logoUrl: logoUrl || null,
      }
    });

    // Return full company object with industry info
    const fullCompany = await prisma.company.findUnique({
      where: { id: company.id },
      include: {
        industry: true,
      },
    });

    res.status(201).json({ 
      success: true, 
      company: fullCompany,
      message: 'Company created successfully'
    });
  } catch (error) {
    console.error('Create company error:', error);
    res.status(500).json({ error: 'Failed to create company' });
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

    // If company has a logo and it's a Cloudinary URL, try to delete it from Cloudinary
    if (company && company.logoUrl && company.logoUrl.includes('cloudinary.com')) {
      try {
        // Import cloudinary here to avoid circular dependencies
        const { cloudinary } = await import('../config/cloudinary');
        
        // Extract public ID from Cloudinary URL
        const url = new URL(company.logoUrl);
        const pathParts = url.pathname.split('/');
        
        // Look for the 'upload' part and get the next part which contains the public ID
        const uploadIndex = pathParts.indexOf('upload');
        if (uploadIndex !== -1 && uploadIndex + 1 < pathParts.length) {
          let publicId = pathParts[uploadIndex + 1];
          
          // If the part looks like a version (starts with 'v' followed by numbers), get the next part instead
          if (publicId && publicId.startsWith('v') && !isNaN(Number(publicId.substring(1)))) {
            if (uploadIndex + 2 < pathParts.length) {
              publicId = pathParts[uploadIndex + 2];
            }
          }
          
          // Remove extension if present
          if (publicId) {
            const cleanPublicId = publicId.split('.')[0];
            
            // Delete from Cloudinary
            await new Promise((resolve, reject) => {
              cloudinary.uploader.destroy(cleanPublicId, (result, error) => {
                if (error) {
                  console.error('Error deleting company logo from Cloudinary:', error);
                  // Continue with the deletion even if Cloudinary deletion fails
                } else {
                  console.log('Successfully deleted company logo from Cloudinary:', result);
                }
                resolve(result);
              });
            });
          }
        }
      } catch (cloudinaryError) {
        console.error('Unexpected error during Cloudinary logo deletion:', cloudinaryError);
        // Continue with the deletion even if Cloudinary deletion fails
      }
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

// ==================== BLOG MANAGEMENT ====================
/**
 * GET /api/admin/blogs
 * Get all blogs with pagination and filters
 */
router.get('/blogs', requireAdminAuth, blogController.getAdminBlogs);

/**
 * GET /api/admin/blogs/:id
 * Get single blog by ID
 */
router.get('/blogs/:id', requireAdminAuth, blogController.getAdminBlogById);

/**
 * POST /api/admin/blogs
 * Create new blog
 */
router.post('/blogs', requireAdminAuth, blogController.createBlog);

/**
 * PUT /api/admin/blogs/:id
 * Update blog
 */
router.put('/blogs/:id', requireAdminAuth, blogController.updateBlog);

/**
 * DELETE /api/admin/blogs/:id
 * Delete blog
 */
router.delete('/blogs/:id', requireAdminAuth, blogController.deleteBlog);

// ==================== MEDIA MANAGEMENT ====================
/**
 * POST /api/admin/media/upload
 * Upload media file
 */
router.post('/media/upload', mediaUpload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileUrl = `/uploads/media/${req.file.filename}`;
    
    res.json({ 
      success: true,
      url: fileUrl,
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: fileUrl
      }
    });
  } catch (error) {
    console.error('Upload media error:', error);
    res.status(500).json({ error: 'Failed to upload media' });
  }
});

/**
 * DELETE /api/admin/media/:filename
 * Delete media file
 */
router.delete('/media/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join('uploads/media', filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete media error:', error);
    res.status(500).json({ error: 'Failed to delete media' });
  }
});

export default router;