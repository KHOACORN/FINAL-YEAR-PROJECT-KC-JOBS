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
    const { status, jobId, userId: queryUserId } = req.query;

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
        return res.json({ applications: [] });
      }
    }
    
    // Allow employers/admins to filter by userId
    if (queryUserId && user?.role !== 'CANDIDATE') {
      where.userId = queryUserId;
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
        cv: {
          select: {
            id: true,
            fileName: true,
            filePath: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Log for debugging
    console.log('Applications found:', applications.length);
    
    // Return with the correct structure for frontend expectations
    res.json({ applications });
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
    const applicationId = req.params.applicationId as string;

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
            filePath: true,  // Thêm filePath để có thể tải CV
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
    const applicationId = req.params.applicationId as string;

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

    console.log('[getRecommendedJobs] Fetching recommendations for user:', userId);

    // Get user's profile with location
  const userProfile = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        address: true,
        userSkills: {
          include: {
            skill: true,
          },
        },
      },
    });

    // Get user's skills
  const userSkillIds = userProfile?.userSkills.map((us) => us.skillId) || [];
  const userLocation = userProfile?.address; // User's preferred location

    console.log('[getRecommendedJobs] User profile:', {
      address: userLocation,
      skillsCount: userSkillIds.length,
      userSkillIds: userSkillIds
    });

    // Get jobs that match user's skills
    // Exclude jobs user already applied for
  const appliedJobs = await prisma.application.findMany({
      where: { userId },
      select: { jobId: true },
    });

  const appliedJobIds = appliedJobs.map((app) => app.jobId);
  console.log('[getRecommendedJobs] Applied job IDs to exclude:', appliedJobIds.length);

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
      console.log('[getRecommendedJobs] Filtering by skills:', userSkillIds);
    } else {
      console.log('[getRecommendedJobs] No user skills found, returning all active jobs');
      // If no skills, just return recent active jobs (don't filter by skills)
    }

    console.log('[getRecommendedJobs] Query where clause:', JSON.stringify(where, null, 2));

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
        skills: {
          include: {
            skill: true,
          },
        },
      },
      orderBy: {
      createdAt: 'desc',
      },
      take: 15, // Get more jobs initially for better filtering
    });

    console.log('[getRecommendedJobs] Found recommended jobs from DB:', recommendedJobs.length);
    if (recommendedJobs.length === 0) {
      if (userSkillIds.length > 0) {
        console.log('[getRecommendedJobs] No jobs match user skills. User skill IDs:', userSkillIds);
      } else {
        console.log('[getRecommendedJobs] User has no skills set, so no recommendations can be made');
      }
    }

    // Calculate match score and sort by relevance
  const jobsWithScore = recommendedJobs.map((job) => {
      let score = 0;
      
      // Skill match score (60% weight)
    const jobSkillIds = job.skills.map((js) => js.skillId);
    const matchingSkills = jobSkillIds.filter((id) => userSkillIds.includes(id)).length;
    const skillScore = userSkillIds.length > 0 ? (matchingSkills/ Math.max(jobSkillIds.length, 1)) * 60 : 0;
      
      // Location match score (40% weight)
      let locationScore = 0;
      if (userLocation && job.location) {
      const normalizedUserLocation = normalizeLocation(userLocation);
      const normalizedJobLocation = normalizeLocation(job.location);
        
        if (normalizedUserLocation === normalizedJobLocation) {
        locationScore = 40; // Exact match
        } else if (normalizedJobLocation.includes(normalizedUserLocation) || normalizedUserLocation.includes(normalizedJobLocation)) {
        locationScore = 30; // Contains (e.g., "Hanoi" matches "Hanoi, Vietnam")
        } else if (isSameCity(normalizedUserLocation, normalizedJobLocation)) {
        locationScore = 20; // Same city/region
        }
      }
      
    const totalScore = Math.round(skillScore + locationScore);
      
    return {
        ...job,
        matchScore: totalScore,
        skillMatch: matchingSkills,
      totalSkills: jobSkillIds.length,
      };
    });

    console.log('[getRecommendedJobs] Jobs with scores calculated:', jobsWithScore.length);
    if (jobsWithScore.length > 0) {
      console.log('[getRecommendedJobs] Sample job match:', {
        title: jobsWithScore[0].title,
        matchScore: jobsWithScore[0].matchScore,
        skillMatch: jobsWithScore[0].skillMatch,
        totalSkills: jobsWithScore[0].totalSkills
      });
    }

    // Sort by match score (highest first), then by recency
    jobsWithScore.sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
      return b.matchScore - a.matchScore;
      }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    // Return top 10 jobs
  res.json({ data: jobsWithScore.slice(0, 10) });
  } catch(error) {
  console.error('Get recommended jobs error:', error);
  res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
}

// Helper function to normalize location strings
function normalizeLocation(location: string): string {
 return location.toLowerCase().trim().replace(/\s+/g, ' ');
}

// Helper function to check if two locations are in the same city/region
function isSameCity(loc1: string, loc2: string): boolean {
  // Extract main city names (before comma)
  const city1 = loc1.split(',')[0].trim();
  const city2 = loc2.split(',')[0].trim();
  
  // Common Vietnamese city variations
  const cityMap: Record<string, string[]> = {
    'hà nội': ['hanoi', 'ha noi'],
    'hồ chí minh': ['hcmc', 'saigon', 'sai gon', 'tan binh', 'quan 1', 'quan 3'],
    'đà nẵng': ['danang', 'da nang'],
    'hải phòng': ['haiphong', 'hai phong'],
    'cần thơ': ['cantho', 'can tho'],
  };
  
  // Check direct match
  if (city1 === city2) return true;
  
  // Check city map
  for(const [mainCity, variations] of Object.entries(cityMap)) {
    if ((city1 === mainCity || variations.includes(city1)) && 
        (city2 === mainCity || variations.includes(city2))) {
    return true;
    }
  }
  
 return false;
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

// Respond to application (new function for employer response)
export async function respondToApplication(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Check if user is employer
    if (user.role !== 'EMPLOYER' && user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only employers can respond to applications' });
    }
    
    // Sửa lỗi: sử dụng req.params.id thay vì req.params.applicationId
    const id = req.params.id as string;
    const { message, status, interviewDate } = req.body;
    
    // Validate input
    if (!id) {
      return res.status(400).json({ error: 'Application ID is required' });
    }
    
    // Log for debugging
    console.log('Responding to application:', { id, message, status, interviewDate, userId });
    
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
    
    // Add interview date if provided
    if (interviewDate) {
      updateData.interviewDate = new Date(interviewDate);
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
    }) as any;
    
    // Send notification if status changed OR if feedback was added/updated
    const statusChanged = status && status !== application.status;
    const feedbackUpdated = message !== undefined && message !== null;
    const interviewScheduled = interviewDate !== undefined && interviewDate !== null;
    
    console.log('[NOTIFICATION] Checking notification requirements:', {
      statusChanged,
      feedbackUpdated,
      interviewScheduled,
      candidateId: updatedApplication.userId,
      candidateEmail: updatedApplication.user.email
    });
    
    if (statusChanged || feedbackUpdated || interviewScheduled) {
      try {
        console.log('[NOTIFICATION] Sending update notification to candidate:', updatedApplication.user.email);
        
        // Import email service
        const { sendApplicationStatusUpdateEmail } = await import('../lib/emailService');
        
        // Send email notification
        const emailResult = await sendApplicationStatusUpdateEmail(
          updatedApplication.user.email,
          updatedApplication.user.name,
          updatedApplication.job.title,
          updatedApplication.job.company.name,
          status || application.status,
          message,
          interviewDate
        );

        // Create a message in the system for tracking
        let messageContent = '';
        
        if (statusChanged && feedbackUpdated && interviewScheduled) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updatedApplication.job.title} tại ${updatedApplication.job.company.name} thành: ${status}. Phản hồi: ${message}. Lịch phỏng vấn: ${new Date(interviewDate).toLocaleString('vi-VN')}`;
        } else if (statusChanged && feedbackUpdated) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updatedApplication.job.title} tại ${updatedApplication.job.company.name} thành: ${status}. Phản hồi: ${message}`;
        } else if (statusChanged) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updatedApplication.job.title} tại ${updatedApplication.job.company.name} thành: ${status}`;
        } else if (feedbackUpdated) {
          messageContent = `Nhà tuyển dụng đã gửi phản hồi cho hồ sơ ứng tuyển vị trí ${updatedApplication.job.title} tại ${updatedApplication.job.company.name}: ${message}`;
        } else if (interviewScheduled) {
          messageContent = `Nhà tuyển dụng đã lên lịch phỏng vấn cho vị trí ${updatedApplication.job.title} tại ${updatedApplication.job.company.name}. Thời gian: ${new Date(interviewDate).toLocaleString('vi-VN')}`;
        }
        
        console.log('[NOTIFICATION] Creating message with content:', messageContent);
        console.log('[NOTIFICATION] For userId:', updatedApplication.userId);
        
        const createdMessage = await prisma.message.create({
          data: {
            content: messageContent,
            userId: updatedApplication.userId,
          },
        });
        
        console.log('[NOTIFICATION] Message created successfully:', createdMessage.id);
        console.log('[NOTIFICATION] Message data:', {
          id: createdMessage.id,
          userId: createdMessage.userId,
          content: createdMessage.content.substring(0, 100) + '...',
          createdAt: createdMessage.createdAt
        });
        
        if (!emailResult.success) {
          console.warn('[NOTIFICATION] Email sending failed:', emailResult.error);
        } else {
          console.log('[NOTIFICATION] Email sent successfully:', emailResult.messageId);
        }
      } catch (notificationError) {
        console.error('[NOTIFICATION] Error sending notification:', notificationError);
        // Don't fail the main operation due to notification errors
      }
    } else {
      console.log('[NOTIFICATION] No notification needed - nothing changed');
    }
    
    // In a real implementation, you would:
    // 1. Send email notification to candidate with the response
    // 2. Create notification in system
    
    res.json({
      success: true,
      message: 'Response sent successfully',
      data: updatedApplication,
    });
  } catch (error) {
    console.error('Respond to application error:', error);
    res.status(500).json({ error: 'Failed to send response' });
  }
}
