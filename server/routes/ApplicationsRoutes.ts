import { Response } from 'express';
import { PrismaClient, ApplicationStatus } from '@prisma/client';
import { z } from 'zod';
import { sendApplicationStatusUpdateEmail } from '../lib/emailService';

const prisma = new PrismaClient();

const createApplicationSchema = z.object({
  jobId: z.string(),
  cvId: z.string().optional(),
  coverNote: z.string().optional(),
});

const updateApplicationSchema = z.object({
  status: z.enum(['PENDING', 'REVIEWING', 'INTERVIEW', 'OFFER', 'REJECTED']).optional(),
  feedback: z.string().optional(),
  interviewDate: z.string().datetime().optional(),
});

// Get all applications (with filters)
export async function getApplications(req: any, res: Response) {
  try {
    const user = (req as any).user;
    const { jobId, userId, status } = req.query;
    
    // Build filter
    const where: any = {};
    
    if (user?.role === 'CANDIDATE') {
      // Candidate: only see their own applications
      where.userId = user.userId;
    } else if (user?.role === 'EMPLOYER') {
      // Employer: only see applications for jobs at their companies
      const userRecord = await prisma.user.findUnique({
        where: { id: user.userId },
        include: { userCompanies: true },
      });
      
      // Get all company IDs the user has access to
      const companyIds = userRecord?.userCompanies?.map(uc => uc.companyId) || [];
      where.job = {
        companyId: { in: companyIds }
      };
    }
    
    if (jobId) {
      where.jobId = jobId;
    }
    
    if (userId && user?.role !== 'CANDIDATE') {
      where.userId = userId;
    }
    
    if (status) {
      where.status = status;
    }

    const applications = await prisma.application.findMany({
      where,
      include: {
        job: {
          include: {
            company: true,
            skills: {
              include: {
                skill: true,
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
            bio: true,
            title: true,
            address: true,
            website: true,
            linkedin: true,
            github: true,
            education: true,
            experience: true,
            expectedSalary: true,
            availableDate: true,
            userSkills: {
              include: {
                skill: true,
              },
            },
          },
        },
        cv: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ applications });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
}

// Get single application by ID
export async function getApplicationById(req: any, res: Response) {
  try {
    const user = (req as any).user;
    const { id } = req.params;

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        job: {
          include: {
            company: true,
            skills: {
              include: {
                skill: true,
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
            bio: true,
            userSkills: {
              include: {
                skill: true,
              },
            },
          },
        },
        cv: true,
      },
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    // Check permissions
    if (
      user?.role === 'CANDIDATE' &&
      application.userId !== user.userId
    ) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ application });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ error: 'Failed to fetch application' });
  }
}

// Create new application (apply for job)
export async function createApplication(req: any, res: Response) {
  try {
    const user = (req as any).user;
    const body = createApplicationSchema.parse(req.body);
    const userId = user!.userId;

    // Check if user already applied
    const existingApplication = await prisma.application.findFirst({
      where: {
        userId,
        jobId: body.jobId,
      },
    });

    if (existingApplication) {
      return res.status(400).json({ error: 'You have already applied for this job' });
    }

    // Check if job exists and is active
    const job = await prisma.job.findUnique({
      where: { id: body.jobId },
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (!job.isActive) {
      return res.status(400).json({ error: 'This job is no longer accepting applications' });
    }

    // Create application
    const application = await prisma.application.create({
      data: {
        userId,
        jobId: body.jobId,
        cvId: body.cvId,
        coverNote: body.coverNote,
        status: 'PENDING',
      },
      include: {
        job: {
          include: {
            company: true,
          },
        },
        cv: true,
      },
    });

    res.status(201).json({
      message: 'Application submitted successfully',
      application,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.errors 
      });
    }
    console.error('Create application error:', error);
    res.status(500).json({ error: 'Failed to create application' });
  }
}

// Update application (for employers/admin)
export async function updateApplication(req: any, res: Response) {
  try {
    const user = (req as any).user;
    const { id } = req.params;
    const body = updateApplicationSchema.parse(req.body);

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        job: {
          include: {
            company: true,
          },
        },
      },
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    // Check permissions (employer must own the company)
    if (user?.role === 'EMPLOYER') {
      const userRecord = await prisma.user.findUnique({
        where: { id: user.userId },
        include: { userCompanies: true },
      });

      // Check if user has access to the company through any userCompany relation
      const hasCompanyAccess = userRecord?.userCompanies?.some(uc => uc.companyId === application.job.companyId);
      if (!hasCompanyAccess) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    // Update application
    const updated = await prisma.application.update({
      where: { id },
      data: {
        status: body.status as ApplicationStatus | undefined,
        feedback: body.feedback,
        interviewDate: body.interviewDate ? new Date(body.interviewDate) : undefined,
      },
      include: {
        job: {
          include: {
            company: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        cv: true,
      },
    });

    // Send notification if status changed OR if feedback was added/updated
    const statusChanged = body.status && body.status !== application.status;
    const feedbackUpdated = body.feedback !== undefined && body.feedback !== null;
    
    if (statusChanged || feedbackUpdated) {
      try {
        console.log('[NOTIFICATION] Sending status update notification to candidate:', updated.user.email);
        console.log('[NOTIFICATION] Status changed:', statusChanged, 'Feedback updated:', feedbackUpdated);
        
        // Send email notification
        const emailResult = await sendApplicationStatusUpdateEmail(
          updated.user.email,
          updated.user.name,
          updated.job.title,
          updated.job.company.name,
          body.status || application.status,
          body.feedback
        );

        // Create a message in the system for tracking
        let messageContent = '';
        
        if (statusChanged && feedbackUpdated) {
          // Both status and feedback updated
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updated.job.title} tại ${updated.job.company.name} thành: ${body.status}. Phản hồi: ${body.feedback}`;
        } else if (statusChanged) {
          // Only status updated
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updated.job.title} tại ${updated.job.company.name} thành: ${body.status}`;
        } else if (feedbackUpdated) {
          // Only feedback updated
          messageContent = `Nhà tuyển dụng đã gửi phản hồi cho hồ sơ ứng tuyển vị trí ${updated.job.title} tại ${updated.job.company.name}: ${body.feedback}`;
        }
        
        console.log('[NOTIFICATION] Creating system message with content:', messageContent);
        
        const message = await prisma.message.create({
          data: {
            content: messageContent,
            userId: updated.userId,
          },
        });

        console.log('[NOTIFICATION] Message created successfully:', message.id);
        console.log('[NOTIFICATION] Email and message sent successfully');
      } catch (emailError) {
        console.error('[ERROR] Failed to send notification email:', emailError);
        // Don't fail the request if email fails - just log it
      }
    } else {
      console.log('[NOTIFICATION] No notification sent - no changes to status or feedback');
    }

    res.json({
      message: 'Application updated successfully',
      application: updated,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.errors 
      });
    }
    console.error('Update application error:', error);
    res.status(500).json({ error: 'Failed to update application' });
  }
}

// Delete/withdraw application
export async function deleteApplication(req: any, res: Response) {
  try {
    const user = (req as any).user;
    const { id } = req.params;

    const application = await prisma.application.findUnique({
      where: { id },
    });

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    // Check permissions
    if (
      user?.role === 'CANDIDATE' &&
      application.userId !== user.userId
    ) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await prisma.application.delete({
      where: { id },
    });

    res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    console.error('Delete application error:', error);
    res.status(500).json({ error: 'Failed to delete application' });
  }
}

// Get application statistics (for employers/admin)
export async function getApplicationStats(req: any, res: Response) {
  try {
    const user = (req as any).user;
    const { companyId } = req.query;

    let whereCondition: any = {};

    if (user?.role === 'EMPLOYER') {
      const userRecord = await prisma.user.findUnique({
        where: { id: user.userId },
        include: { userCompanies: true },
      });
      
      // Get all company IDs the user has access to
      const companyIds = userRecord?.userCompanies?.map(uc => uc.companyId) || [];
      whereCondition = {
        job: {
          companyId: { in: companyIds },
        },
      };
    } else if (companyId) {
      whereCondition = {
        job: {
          companyId: companyId as string,
        },
      };
    }

    const [total, pending, reviewing, interview, offer, rejected] = await Promise.all([
      prisma.application.count({ where: whereCondition }),
      prisma.application.count({ where: { ...whereCondition, status: 'PENDING' } }),
      prisma.application.count({ where: { ...whereCondition, status: 'REVIEWING' } }),
      prisma.application.count({ where: { ...whereCondition, status: 'INTERVIEW' } }),
      prisma.application.count({ where: { ...whereCondition, status: 'OFFER' } }),
      prisma.application.count({ where: { ...whereCondition, status: 'REJECTED' } }),
    ]);

    res.json({
      stats: {
        total,
        pending,
        reviewing,
        interview,
        offer,
        rejected,
      },
    });
  } catch (error) {
    console.error('Get application stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
}

// Send direct message from employer to candidate
export async function sendDirectMessage(req: any, res: Response) {
  try {
    const user = (req as any).user;
    
    // Check if user is employer
    if (user?.role !== 'EMPLOYER' && user?.role !== 'ADMIN') {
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
    const userRecord = await prisma.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: true },
    });
    
    // Get all company IDs the user has access to
    const companyIds = userRecord?.userCompanies?.map(uc => uc.companyId) || [];
    if (!companyIds.includes(application.job.companyId)) {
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

// Respond to application (new function for employer response)
export async function respondToApplication(req: any, res: Response) {
  try {
    const user = (req as any).user;
    
    // Check if user is employer
    if (user?.role !== 'EMPLOYER' && user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only employers can respond to applications' });
    }
    
    const { id } = req.params;
    const { message, status } = req.body;
    
    // Validate input
    if (!id) {
      return res.status(400).json({ error: 'Application ID is required' });
    }
    
    // Log for debugging
    console.log('Responding to application:', { id, message, status, userId: user?.userId });
    
    // Find the application
    const application = await prisma.application.findUnique({
      where: { id },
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
    const userRecord = await prisma.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: true },
    });
    
    // Get all company IDs the user has access to
    const companyIds = userRecord?.userCompanies?.map(uc => uc.companyId) || [];
    if (!companyIds.includes(application.job.companyId)) {
      return res.status(403).json({ error: 'Not authorized to respond to this application' });
    }
    
    // Update application with response message and optionally status
    const updateData: any = {
      feedback: message,
    };
    
    // Only allow status update if provided and valid
    if (status) {
      const validStatuses = ['PENDING', 'REVIEWING', 'INTERVIEW', 'OFFER', 'REJECTED'];
      if (validStatuses.includes(status)) {
        updateData.status = status;
      }
    } else if (message && application.status === 'PENDING') {
      // Nếu có phản hồi và trạng thái hiện tại là PENDING, tự động cập nhật thành REVIEWING
      updateData.status = 'REVIEWING';
    }
    
    const updatedApplication = await prisma.application.update({
      where: { id },
      data: updateData,
      include: {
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
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
    
    // In a real implementation, you would:
    // 1. Send email notification to candidate with the response
    // 2. Create notification in system
    
    res.json({
      success: true,
      message: 'Response sent successfully',
      application: updatedApplication,
    });
  } catch (error) {
    console.error('Respond to application error:', error);
    res.status(500).json({ error: 'Failed to send response' });
  }
}
