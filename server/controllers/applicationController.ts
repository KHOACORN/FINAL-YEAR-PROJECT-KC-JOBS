import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const createApplicationSchema = z.object({
  jobId: z.string().min(1, 'Job ID is required'),
  coverNote: z.string().optional(),
  cvId: z.string().optional(),
});

// Get all applications for user
export async function getApplications(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const { status, jobId } = req.query;

    // Build filter
    const where: any = {};
    
    if (user?.role === 'CANDIDATE') {
      // Candidate: only see their own applications
      where.userId = userId;
    } else if (user?.role === 'EMPLOYER') {
      // Employer: only see applications for jobs at their companies
      const userRecord = await prisma.user.findUnique({
        where: { id: userId },
        include: { userCompanies: true },
      });
      
      // Log for debugging
      console.log('User record:', userRecord);
      
      // Get all company IDs the user has access to
      const companyIds = userRecord?.userCompanies?.map(uc => uc.companyId) || [];
      console.log('Company IDs:', companyIds);
      
      if (companyIds.length > 0) {
        where.job = {
          companyId: { in: companyIds }
        };
      } else {
        // If user has no companies, return empty array
        return res.json({ data: [] });
      }
    }
    
    if (jobId) {
      where.jobId = jobId;
    }
    
    if (status) {
      where.status = status;
    }

    const applications = await prisma.application.findMany({
      where,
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
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatarUrl: true,
          },
        },
        cv: {
          select: {
            id: true,
            fileName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Log for debugging
    console.log('Applications found:', applications.length);
    
    // Trả về cùng cấu trúc với frontend expectations
    res.json({ data: applications });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
}

// Get single application
export async function getApplication(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const { applicationId } = req.params;

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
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
        cv: {
          select: {
            id: true,
            fileName: true,
            filePath: true,
          },
        },
      },
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    // Check if user owns this application
    if (application.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json({ data: application });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ error: 'Failed to fetch application' });
  }
}

// Create application
export async function createApplication(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const body = createApplicationSchema.parse(req.body);

    // Check if job exists
    const job = await prisma.job.findUnique({
      where: { id: body.jobId },
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Check if user already applied
    const existingApplication = await prisma.application.findFirst({
      where: {
        userId,
        jobId: body.jobId,
      },
    });

    if (existingApplication) {
      return res.status(400).json({ error: 'You already applied for this job' });
    }

    // Verify CV ownership if provided
    if (body.cvId) {
      const cv = await prisma.cV.findUnique({
        where: { id: body.cvId },
      });

      if (!cv || cv.userId !== userId) {
        return res.status(404).json({ error: 'CV not found' });
      }
    }

    const application = await prisma.application.create({
      data: {
        userId,
        jobId: body.jobId,
        coverNote: body.coverNote,
        cvId: body.cvId,
        status: 'PENDING',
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
        cv: {
          select: {
            id: true,
            fileName: true,
          },
        },
      },
    });

    res.status(201).json({
      message: 'Application submitted successfully',
      data: application,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors,
      });
    }
    console.error('Create application error:', error);
    res.status(500).json({ error: 'Failed to create application' });
  }
}

// Withdraw application
export async function withdrawApplication(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const { applicationId } = req.params;

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (application.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Can only withdraw pending applications
    if (application.status !== 'PENDING') {
      return res.status(400).json({
        error: 'Cannot withdraw application with status: ' + application.status,
      });
    }

    await prisma.application.delete({
      where: { id: applicationId },
    });

    res.json({ message: 'Application withdrawn successfully' });
  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(500).json({ error: 'Failed to withdraw application' });
  }
}

// Get recommended jobs (based on user skills and applications)
export async function getRecommendedJobs(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get user's skills
    const userSkills = await prisma.userSkill.findMany({
      where: { userId },
      select: { skillId: true },
    });

    const userSkillIds = userSkills.map((us) => us.skillId);

    // Get jobs that match user's skills
    // Exclude jobs user already applied for
    const appliedJobs = await prisma.application.findMany({
      where: { userId },
      select: { jobId: true },
    });

    const appliedJobIds = appliedJobs.map((app) => app.jobId);

    let where: any = {
      NOT: {
        id: {
          in: appliedJobIds,
        },
      },
      isActive: true,
    };

    // If user has skills, recommend matching jobs
    if (userSkillIds.length > 0) {
      where.skills = {
        some: {
          skillId: {
            in: userSkillIds,
          },
        },
      };
    }

    const recommendedJobs = await prisma.job.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logoUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    });

    res.json({ data: recommendedJobs });
  } catch (error) {
    console.error('Get recommended jobs error:', error);
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
}

// Send direct message from employer to candidate
export async function sendDirectMessage(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Check if user is employer
    if (user.role !== 'EMPLOYER' && user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only employers can send messages to candidates' });
    }
    
    const { applicationId, message } = req.body;
    
    // Validate input
    if (!applicationId || !message) {
      return res.status(400).json({ error: 'Application ID and message are required' });
    }
    
    // Find the application
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
    
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    
    // Check if employer owns the job for this application
    const employerJobs = await prisma.job.findMany({
      where: {
        companyId: {
          in: (
            await prisma.userCompany.findMany({
              where: { userId },
              select: { companyId: true },
            })
          ).map(uc => uc.companyId),
        },
      },
      select: { id: true },
    });
    
    const employerJobIds = employerJobs.map(job => job.id);
    if (!employerJobIds.includes(application.jobId)) {
      return res.status(403).json({ error: 'Not authorized to contact this candidate' });
    }
    
    // In a real implementation, you would:
    // 1. Save the message to database
    // 2. Send email notification to candidate
    // 3. Create notification in system
    
    // For now, we'll just return success
    res.json({
      success: true,
      message: 'Message sent successfully',
      data: {
        applicationId,
        messageId: `msg_${Date.now()}`,
        sentAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Send direct message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
}
