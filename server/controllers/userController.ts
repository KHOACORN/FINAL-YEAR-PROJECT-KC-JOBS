import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import * as path from 'path';
import * as fs from 'fs';

const prisma = new PrismaClient();

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  bio: z.string().optional(),
  // Extended candidate fields
  title: z.string().optional(),
  website: z.string().url().optional().or(z.literal('')),
  linkedin: z.string().optional(),
  github: z.string().optional(),
  education: z.string().optional(),
  experience: z.string().optional(),
  expectedSalary: z.string().optional(),
  availableDate: z.string().optional(),
});

const addSkillSchema = z.object({
  skillId: z.string().min(1, 'Skill ID is required'),
  proficiency: z.number().min(1).max(5).optional(),
  yearsOfExperience: z.number().min(0).optional(),
});

// Helper function to decode Vietnamese filename
function decodeVietnameseFilename(filename: string): string {
  try {
    // Try to decode from latin1 to utf8
    const decoded = Buffer.from(filename, 'latin1').toString('utf8');
    
    // Check if decoded string contains Vietnamese characters
    const hasVietnamese = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđĐ]/i.test(decoded);
    
    // Return decoded if it has Vietnamese chars, otherwise return original
    return hasVietnamese ? decoded : filename;
  } catch (error) {
    console.error('Error decoding filename:', error);
    return filename;
  }
}

// Get current user profile
export async function getCurrentUserProfile(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Check if user exists
    const userData = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
       name: true,
        email: true,
        phone: true,
        address: true,
        bio: true,
        title: true,
        website: true,
        linkedin: true,
        github: true,
        education: true,
        experience: true,
        expectedSalary: true,
        availableDate: true,
        avatarUrl: true,
        role: true,
        userSkills: {
          select: {
            skill: {
              select: {
                id: true,
                name: true,
                category: true,
              },
            },
            proficiency: true,
            yearsOfExperience: true,
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
    });

    if (!userData) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Transform data to match frontend expectations
    const transformedUser = {
      ...userData,
      skills: userData.userSkills.map(us => ({
        ...us.skill,
        proficiency: us.proficiency,
        yearsOfExperience: us.yearsOfExperience,
      })),
      applicationsCount: userData._count.applications,
    };

    res.json({ data: transformedUser });
  } catch (error) {
    console.error('Get current user profile error:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
}

// Get user profile by ID
export async function getProfile(req: Request, res: Response) {
  try {
    const { id } = req.params;
    
    console.log('Fetching profile for user ID:', id);
    
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        bio: true,
        title: true,
        website: true,
        linkedin: true,
        github: true,
        education: true,
        experience: true,
        expectedSalary: true,
        availableDate: true,
        avatarUrl: true,
        userSkills: {
          select: {
            skill: {
              select: {
                id: true,
                name: true,
                category: true,
              },
            },
            proficiency: true,
            yearsOfExperience: true,
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
    });

    console.log('User found:', user);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Transform data to match frontend expectations
    const transformedUser = {
      ...user,
      skills: user.userSkills.map(us => ({
        ...us.skill,
        proficiency: us.proficiency,
        yearsOfExperience: us.yearsOfExperience,
      })),
      applicationsCount: user._count.applications,
    };

    console.log('Transformed user:', transformedUser);

    res.json({ user: transformedUser });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
}

// Update user profile
export async function updateProfile(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const body = updateProfileSchema.parse(req.body);

    const updateData: any = { ...body };

    // Handle avatar upload
    if (req.file) {
      const uploadsDir = path.join(process.cwd(), 'uploads', 'avatars');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Delete old avatar if exists
      const userRecord = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (userRecord?.avatarUrl) {
        const oldFilePath = path.join(process.cwd(), 'public', userRecord.avatarUrl);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }

      // Decode filename for Vietnamese support
      const decodedFilename = decodeVietnameseFilename(req.file.originalname);
      const filename = `${userId}-${Date.now()}-${decodedFilename}`;
      const filepath = path.join(uploadsDir, filename);
      fs.writeFileSync(filepath, req.file.buffer);

      updateData.avatarUrl = `/uploads/avatars/${filename}`;
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        address: true,
        bio: true,
        avatarUrl: true,
        role: true,
        // Extended candidate fields
        title: true,
        website: true,
        linkedin: true,
        github: true,
        education: true,
        experience: true,
        expectedSalary: true,
        availableDate: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.json({
      message: 'Profile updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors,
      });
    }
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
}

// Get user skills
export async function getSkills(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const userSkills = await prisma.userSkill.findMany({
      where: { userId },
      include: {
        skill: {
          select: {
            id: true,
            name: true,
            category: true,
          },
        },
      },
    });

    res.json({ data: userSkills });
  } catch (error) {
    console.error('Get skills error:', error);
    res.status(500).json({ error: 'Failed to fetch skills' });
  }
}

// Get all candidates (users with role CANDIDATE)
export async function getAllCandidates(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Only employers and admins can view candidates
    if (user.role !== 'EMPLOYER' && user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { page = '1', limit = '20', search = '' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build where condition
    const where: any = {
      role: 'CANDIDATE',
    };

    // Add search condition if provided
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { title: { contains: search as string, mode: 'insensitive' } },
        { bio: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    // Get candidates
    const [candidates, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          title: true,
          address: true,
          experience: true,
          education: true,
          avatarUrl: true,
          bio: true,
          email: true,
          phone: true,
          userSkills: {
            select: {
              skill: {
                select: {
                  name: true,
                },
              },
              proficiency: true,
              yearsOfExperience: true,
            },
          },
          _count: {
            select: {
              applications: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limitNum,
      }),
      prisma.user.count({ where }),
    ]);

    // Transform data to match frontend expectations
    const transformedCandidates = candidates.map(candidate => ({
      id: candidate.id,
      name: candidate.name,
      title: candidate.title || 'Chưa cập nhật',
      location: candidate.address || 'Chưa cập nhật',
      experience: candidate.experience || 'Chưa cập nhật',
      education: candidate.education || 'Chưa cập nhật',
      avatarUrl: candidate.avatarUrl,
      bio: candidate.bio || 'Chưa có thông tin giới thiệu',
      email: candidate.email,
      phone: candidate.phone,
      skills: candidate.userSkills.map(us => us.skill.name),
      applicationsCount: candidate._count.applications,
    }));

    res.json({
      candidates: transformedCandidates,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        itemsPerPage: limitNum,
      },
    });
  } catch (error) {
    console.error('Get all candidates error:', error);
    res.status(500).json({ error: 'Failed to fetch candidates' });
  }
}

// Add skill to user
export async function addSkill(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const body = addSkillSchema.parse(req.body);

    // Check if skill exists
    const skill = await prisma.skill.findUnique({
      where: { id: body.skillId },
    });

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    // Check if user already has this skill
    const existingSkill = await prisma.userSkill.findUnique({
      where: {
        userId_skillId: {
          userId,
          skillId: body.skillId,
        },
      },
    });

    if (existingSkill) {
      return res.status(400).json({ error: 'User already has this skill' });
    }

    const userSkill = await prisma.userSkill.create({
      data: {
        userId,
        skillId: body.skillId,
        proficiency: body.proficiency,
        yearsOfExperience: body.yearsOfExperience,
      },
      include: {
        skill: {
          select: {
            id: true,
            name: true,
            category: true,
          },
        },
      },
    });

    res.status(201).json({
      message: 'Skill added successfully',
      data: userSkill,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors,
      });
    }
    console.error('Add skill error:', error);
    res.status(500).json({ error: 'Failed to add skill' });
  }
}

// Delete skill from user
export async function deleteSkill(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const { skillId } = req.params;

    const userSkill = await prisma.userSkill.findUnique({
      where: {
        userId_skillId: {
          userId,
          skillId,
        },
      },
    });

    if (!userSkill) {
      return res.status(404).json({ error: 'User skill not found' });
    }

    await prisma.userSkill.delete({
      where: {
        userId_skillId: {
          userId,
          skillId,
        },
      },
    });

    res.json({ message: 'Skill deleted successfully' });
  } catch (error) {
    console.error('Delete skill error:', error);
    res.status(500).json({ error: 'Failed to delete skill' });
  }
}

// Get all skills (public)
export async function getAllSkills(req: Request, res: Response) {
  try {
    const skills = await prisma.skill.findMany({
      select: {
        id: true,
        name: true,
        category: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    res.json({ data: skills });
  } catch (error) {
    console.error('Get all skills error:', error);
    res.status(500).json({ error: 'Failed to fetch skills' });
  }
}

// Get user CVs
export async function getCVs(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const cvs = await prisma.cV.findMany({
      where: { userId },
      select: {
        id: true,
        fileName: true,
        filePath: true,
        fileSize: true,
        fileType: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ data: cvs });
  } catch (error) {
    console.error('Get CVs error:', error);
    res.status(500).json({ error: 'Failed to fetch CVs' });
  }
}

// Upload CV
export async function uploadCV(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    // 🔧 FIX: Decode Vietnamese filename properly
    const originalFilename = decodeVietnameseFilename(req.file.originalname);
    
    console.log('Original filename:', req.file.originalname);
    console.log('Decoded filename:', originalFilename);

    const uploadsDir = path.join(process.cwd(), 'uploads', 'cvs');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Use decoded filename for storage
    const timestamp = Date.now();
    const sanitizedFilename = `${userId}-${timestamp}-${originalFilename}`;
    const filepath = path.join(uploadsDir, sanitizedFilename);
    fs.writeFileSync(filepath, req.file.buffer);

    const cv = await prisma.cV.create({
      data: {
        userId,
        fileName: originalFilename, // Store decoded filename in database
        filePath: `/uploads/cvs/${sanitizedFilename}`,
        fileSize: req.file.size,
        fileType: req.file.mimetype,
      },
      select: {
        id: true,
        fileName: true,
        filePath: true,
        fileSize: true,
        fileType: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      message: 'CV uploaded successfully',
      data: cv,
    });
  } catch (error) {
    console.error('Upload CV error:', error);
    res.status(500).json({ error: 'Failed to upload CV' });
  }
}

// Delete CV
export async function deleteCV(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const { cvId } = req.params;

    const cv = await prisma.cV.findUnique({
      where: { id: cvId },
    });

    if (!cv || cv.userId !== userId) {
      return res.status(404).json({ error: 'CV not found' });
    }

    // Delete file
    const filePath = path.join(process.cwd(), 'uploads', 'cvs', cv.filePath.split('/').pop()!);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await prisma.cV.delete({
      where: { id: cvId },
    });

    res.json({ message: 'CV deleted successfully' });
  } catch (error) {
    console.error('Delete CV error:', error);
    res.status(500).json({ error: 'Failed to delete CV' });
  }
}

// Get user companies
export async function getUserCompanies(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const userCompanies = await prisma.userCompany.findMany({
      where: { userId },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logoUrl: true,
          },
        },
      },
    });

    const companies = userCompanies.map(uc => uc.company);

    res.json({ 
      message: 'User companies fetched successfully',
      companies 
    });
  } catch (error) {
    console.error('Get user companies error:', error);
    res.status(500).json({ error: 'Failed to fetch user companies' });
  }
}

// Get saved jobs
export async function getSavedJobs(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const savedJobs = await prisma.savedJob.findMany({
      where: { userId },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Extract just the job data
    const jobs = savedJobs.map((savedJob) => savedJob.job);

    res.json({ data: jobs });
  } catch (error) {
    console.error('Get saved jobs error:', error);
    res.status(500).json({ error: 'Failed to fetch saved jobs' });
  }
}

// Save job
export async function saveJob(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { jobId } = req.body;
    
    if (!jobId) {
      return res.status(400).json({ error: 'Job ID is required' });
    }
    
    // Check if job exists
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    // Check if already saved
    const existingSavedJob = await prisma.savedJob.findUnique({
      where: {
        userId_jobId: {
          userId,
          jobId,
        },
      },
    });
    
    if (existingSavedJob) {
      return res.status(400).json({ error: 'Job already saved' });
    }
    
    // Save the job
    const savedJob = await prisma.savedJob.create({
      data: {
        userId,
        jobId,
      },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true,
              },
            },
          },
        },
      },
    });
    
    res.status(201).json({
      message: 'Job saved successfully',
      data: savedJob.job,
    });
  } catch (error) {
    console.error('Save job error:', error);
    res.status(500).json({ error: 'Failed to save job' });
  }
}

// Unsave job
export async function unsaveJob(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { jobId } = req.params;
    
    if (!jobId) {
      return res.status(400).json({ error: 'Job ID is required' });
    }
    
    // Check if saved job exists
    const savedJob = await prisma.savedJob.findUnique({
      where: {
        userId_jobId: {
          userId,
          jobId,
        },
      },
    });
    
    if (!savedJob) {
      return res.status(404).json({ error: 'Saved job not found' });
    }
    
    // Delete the saved job
    await prisma.savedJob.delete({
      where: {
        userId_jobId: {
          userId,
          jobId,
        },
      },
    });
    
    res.json({ message: 'Job unsaved successfully' });
  } catch (error) {
    console.error('Unsave job error:', error);
    res.status(500).json({ error: 'Failed to unsave job' });
  }
}

// Get dashboard stats
export async function getDashboardStats(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const totalApplications = await prisma.application.count({
      where: { userId },
    });

    const pendingApplications = await prisma.application.count({
      where: {
        userId,
        status: 'PENDING',
      },
    });

    const viewCount = await prisma.profileView.count({
      where: { viewedId: userId },
    });

    const savedJobsCount = await prisma.savedJob.count({
      where: { userId },
    });

    res.json({
      data: {
        totalApplications,
        pendingApplications,
        viewCount,
        savedJobsCount,
      },
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
}
