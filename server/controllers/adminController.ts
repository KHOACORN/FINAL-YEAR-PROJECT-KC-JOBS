import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { sendApplicationStatusUpdateEmail } from '../lib/emailService';
import multer from 'multer';
import * as path from 'path';
import * as fs from 'fs';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/admin';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export const uploadMiddleware = upload;

// ==================== DASHBOARD STATS ====================
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const [
      totalUsers,
      totalJobs,
      totalCompanies,
      totalApplications,
      recentUsers,
      recentJobs,
      activeJobs,
      pendingApplications
    ] = await Promise.all([
      prisma.user.count(),
      prisma.job.count(),
      prisma.company.count(),
      prisma.application.count(),
      prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, email: true, role: true, createdAt: true }
      }),
      prisma.job.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { company: true }
      }),
      prisma.job.count({ where: { isActive: true } }),
      prisma.application.count({ where: { status: 'PENDING' } })
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalJobs,
        totalCompanies,
        totalApplications,
        activeJobs,
        pendingApplications
      },
      recent: {
        users: recentUsers,
        jobs: recentJobs
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

// ==================== USER MANAGEMENT ====================
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search, role } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    // Fix: Check for undefined string
    if (search && search !== 'undefined' && search !== 'null') {
      where.OR = [
        { name: { contains: search as string } },
        { email: { contains: search as string } }
      ];
    }
    if (role && role !== 'undefined' && role !== 'null' && role !== '') {
      where.role = role;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          userCompanies: { include: { company: true } },
          _count: {
            select: {
              applications: true,
              cvs: true
            }
          }
        }
      }),
      prisma.user.count({ where })
    ]);

    res.json({
      success: true,
      users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, email, role, phone, address, bio, isActive } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        role,
        phone,
        address,
        bio,
        // Add isActive field to schema if needed
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        address: true,
        bio: true,
        createdAt: true,
        updatedAt: true
      }
    });

    res.json({ success: true, user });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    // Check if user is admin
    const user = await prisma.user.findUnique({ where: { id } });
    if (user?.role === 'ADMIN') {
      return res.status(403).json({ error: 'Cannot delete admin user' });
    }

    await prisma.user.delete({ where: { id } });

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
};

// ==================== JOB MANAGEMENT ====================
export const getAllJobs = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { description: { contains: search as string } }
      ];
    }
    if (status) {
      where.isActive = status === 'active';
    }

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          company: true,
          industry: true,
          skills: { include: { skill: true } },
          _count: {
            select: {
              applications: true
            }
          }
        }
      }),
      prisma.job.count({ where })
    ]);

    res.json({
      success: true,
      jobs,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get all jobs error:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
};

export const updateJob = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { title, description, location, type, experienceLevel, salaryMin, salaryMax, isActive } = req.body;

    const job = await prisma.job.update({
      where: { id },
      data: {
        title,
        description,
        location,
        type,
        experienceLevel,
        salaryMin: salaryMin ? Number(salaryMin) : null,
        salaryMax: salaryMax ? Number(salaryMax) : null,
        isActive
      },
      include: {
        company: true,
        industry: true,
        skills: { include: { skill: true } }
      }
    });

    res.json({ success: true, job });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Failed to update job' });
  }
};

export const deleteJob = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    await prisma.job.delete({ where: { id } });

    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Failed to delete job' });
  }
};

// ==================== COMPANY MANAGEMENT ====================
export const getAllCompanies = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (search) {
      where.name = { contains: search as string };
    }

    const [companies, total] = await Promise.all([
      prisma.company.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          industry: true,
          _count: {
            select: {
              jobs: true,
              userCompanies: true
            }
          }
        }
      }),
      prisma.company.count({ where })
    ]);

    res.json({
      success: true,
      companies,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get all companies error:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
};

export const updateCompany = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, website, description, size, founded, location, industryId } = req.body;

    const company = await prisma.company.update({
      where: { id },
      data: {
        name,
        website,
        description,
        size,
        founded: founded ? Number(founded) : null,
        location,
        industryId
      },
      include: {
        industry: true
      }
    });

    res.json({ success: true, company });
  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({ error: 'Failed to update company' });
  }
};

// ==================== MEDIA MANAGEMENT ====================
export const uploadMedia = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileUrl = `/uploads/admin/${req.file.filename}`;

    res.json({
      success: true,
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
};

export const deleteMedia = async (req: Request, res: Response) => {
  try {
    const filename = req.params.filename as string;
    const filePath = path.join('uploads/admin', filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete media error:', error);
    res.status(500).json({ error: 'Failed to delete media' });
  }
};

// ==================== APPLICATION MANAGEMENT ====================
export const getAllApplications = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, status, jobId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    // Fix: Check for undefined string
    if (status && status !== 'undefined' && status !== 'null' && status !== '') {
      where.status = status;
    }
    if (jobId && jobId !== 'undefined' && jobId !== 'null' && jobId !== '') {
      where.jobId = jobId;
    }

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, email: true }
          },
          job: {
            select: { id: true, title: true, company: { select: { name: true } } }
          },
          cv: {
            select: { id: true, fileName: true }
          }
        }
      }),
      prisma.application.count({ where })
    ]);

    res.json({
      success: true,
      applications,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get all applications error:', error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
};

export const updateApplication = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { status, feedback, interviewDate } = req.body;

    const application = await prisma.application.findUnique({
      where: { id },
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const updated = await prisma.application.update({
      where: { id },
      data: {
        status,
        feedback,
        interviewDate: interviewDate ? new Date(interviewDate) : null
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        },
        job: {
          select: { 
            id: true, 
            title: true, 
            company: { 
              select: { name: true } 
            } 
          }
        }
      }
    }) as any;

    // Send notification if status changed OR if feedback was added/updated
    const statusChanged = status && status !== application.status;
    const feedbackUpdated = feedback !== undefined && feedback !== null;
    
    if (statusChanged || feedbackUpdated) {
      try {
        console.log('[NOTIFICATION] Admin sending status update notification to candidate:', updated.user.email);
        
        // Send email notification
        await sendApplicationStatusUpdateEmail(
          updated.user.email,
          updated.user.name,
          updated.job.title,
          updated.job.company.name,
          status || application.status,
          feedback
        );

        // Create a message in the system for tracking
        let messageContent = '';
        
        if (statusChanged && feedbackUpdated) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updated.job.title} tại ${updated.job.company.name} thành: ${status}. Phản hồi: ${feedback}`;
        } else if (statusChanged) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updated.job.title} tại ${updated.job.company.name} thành: ${status}`;
        } else if (feedbackUpdated) {
          messageContent = `Nhà tuyển dụng đã gửi phản hồi cho hồ sơ ứng tuyển vị trí ${updated.job.title} tại ${updated.job.company.name}: ${feedback}`;
        }
        
        await prisma.message.create({
          data: {
            content: messageContent,
            userId: updated.userId,
          },
        });

        console.log('[NOTIFICATION] Admin notification sent successfully');
      } catch (emailError) {
        console.error('[ERROR] Admin failed to send notification email:', emailError);
        // Don't fail the request if email fails
      }
    }

    res.json({ success: true, application: updated });
  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json({ error: 'Failed to update application' });
  }
};

