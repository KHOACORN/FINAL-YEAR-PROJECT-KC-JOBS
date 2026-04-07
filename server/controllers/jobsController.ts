// server/controllers/jobs.ts
import type { Request, Response } from 'express';

type RequestHandler = (req: Request, res: Response) => Promise<any>;
import { prisma } from "../lib/prisma";
import { z } from "zod";

const jobSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  location: z.string().optional(),
  type: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "REMOTE"]),
  experienceLevel: z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD", "EXECUTIVE"]).default("MID"),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  imageUrl: z.string().optional(), // Add imageUrl field for job-specific image
  deadline: z.string().datetime().optional(),
  industryId: z.string().optional(),
  skills: z.union([z.array(z.string()), z.string()]).transform((val) => {
    if (typeof val === 'string') {
      return val.split(',').map(s => s.trim()).filter(s => s.length > 0);
    }
    return val;
  }).optional(),
  company: z.string().optional(), // Add optional company field for association
});

// Get all jobs with filtering
export const getJobs: RequestHandler = async (req, res) => {
  try {
    const { 
      title, 
      location, 
      type, 
      experienceLevel, 
      salaryMin, 
      salaryMax,
      industryId,
      skillIds,
      page = "1", 
      limit = "10" 
    } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Build filter conditions
    const where: any = { isActive: true };
    
    // CRITICAL: Add employer filtering - MUST filter by user's companies
    const user = (req as any).user;
    console.log('[DEBUG] getJobs - User:', user ? { userId: user.userId, role: user.role } : 'No user');
    console.log('[DEBUG] getJobs - Request query:', req.query);
    
    if (user && user?.role === 'EMPLOYER') {
      console.log('[DEBUG] getJobs - Employer detected, filtering by companies...');
      // For employers, ONLY show jobs from their companies
      const userCompanies = await prisma.userCompany.findMany({
        where: { userId: user.userId },
        select: { companyId: true }
      });
      
      console.log('[DEBUG] getJobs - User companies count:', userCompanies.length);
      const companyIds = userCompanies.map(uc => uc.companyId);
      console.log('[DEBUG] getJobs - Company IDs:', companyIds);
      
      // If employer has no companies, return empty array
      if (companyIds.length === 0) {
        console.log('[DEBUG] getJobs - Employer has no companies, returning empty. This is expected for new employers who haven\'t created a company yet.');
        return res.json({
          jobs: [],
          pagination: {
            total: 0,
            page: pageNum,
            limit: limitNum,
            totalPages: 0,
          },
        });
      }
      
      where.companyId = { in: companyIds };
      console.log('[DEBUG] getJobs - Filtering by company IDs:', companyIds);
    } else if (user && user?.role !== 'ADMIN') {
      // For non-employer, non-admin users (CANDIDATE, GUEST), return empty
      // They should not see this management endpoint
      console.log('[DEBUG] getJobs - Non-employer user (role: ' + user?.role + '), returning empty');
      return res.json({
        jobs: [],
        pagination: {
          total: 0,
          page: pageNum,
          limit: limitNum,
          totalPages: 0,
        },
      });
    } else {
      console.log('[DEBUG] getJobs - No user or ADMIN, showing all active jobs');
    }
    // If no user (public access), show all active jobs (for public job board)
    
    if (title) where.title = { contains: title as string };
    if (location) where.location = { contains: location as string };
    if (type) where.type = type as string;
    if (experienceLevel) where.experienceLevel = experienceLevel as string;
    if (salaryMin) where.salaryMin = { gte: parseInt(salaryMin as string) };
    if (salaryMax) where.salaryMax = { lte: parseInt(salaryMax as string) };
    if (industryId) where.industryId = industryId as string;

    // Handle skill filtering
    if (skillIds) {
      const skillIdArray = (skillIds as string).split(',');
      where.skills = {
        some: {
          skillId: { in: skillIdArray }
        }
      };
    }

    // Get total count for pagination
    const total = await prisma.job.count({ where });

    // Get jobs with relations
    const jobs = await prisma.job.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logoUrl: true,
            location: true,
            industry: true,
          },
        },
        industry: {
          select: {
            id: true,
            name: true,
          },
        },
        skills: {
          include: {
            skill: true,
          },
        },
        applications: {
          select: {
            id: true,
          },
        },
      },
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    });

    // Format the response with additional fields
    const formattedJobs = jobs.map(job => ({
      ...job,
      skills: job.skills.map(js => js.skill),
      salaryRange: job.salaryMin && job.salaryMax 
        ? `${(job.salaryMin / 1000).toFixed(0)}k - ${(job.salaryMax / 1000).toFixed(0)}k USD`
        : 'Thỏa thuận',
      applicantsCount: job.applications.length,
      postedAt: job.createdAt,
    }));

    return res.json({
      jobs: formattedJobs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return res.status(500).json({ error: 'Failed to fetch jobs' });
  }
};

// Get job by ID
export const getJobById: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id as string;
    
    const job: any = await prisma.job.findUnique({
      where: { id },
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

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Format the response
    const formattedJob = {
      ...job,
      skills: job.skills.map((js: any) => js.skill),
    };

    return res.json(formattedJob);
  } catch (error) {
    console.error('Error fetching job:', error);
    return res.status(500).json({ error: 'Failed to fetch job' });
  }
};

// Create a new job
export const createJob: RequestHandler = async (req, res) => {
  try {
    console.log('📝 [CREATE JOB] Starting...');
    console.log('📝 [CREATE JOB] Request body:', JSON.stringify(req.body, null, 2));
    
    const user = (req as any).user as { userId: string, email: string, role: string };
    
    if (!user || !user.userId) {
      console.error('❌ [CREATE JOB] No user found in request');
      return res.status(401).json({ error: 'Unauthorized - Please login' });
    }
    
    console.log('👤 [CREATE JOB] User:', { userId: user.userId, role: user.role });
    
    // Validate employer role
    if (user.role !== 'EMPLOYER' && user.role !== 'ADMIN') {
      console.error('❌ [CREATE JOB] Invalid role:', user.role);
      return res.status(403).json({ error: 'Only employers can create jobs' });
    }

    // Get user's companies
    const userCompanies = await prisma.userCompany.findMany({
      where: { userId: user.userId },
      include: { company: true }
    });

    console.log('🏢 [CREATE JOB] User companies:', userCompanies.map(uc => uc.company.name));

    let companyId: string;
    
    // If company ID is provided in request, use it
    if (req.body.companyId) {
      // Check if user has access to this company
      const hasAccess = userCompanies.some(uc => uc.companyId === req.body.companyId);
      if (!hasAccess) {
        return res.status(403).json({ error: 'You do not have access to this company' });
      }
      companyId = req.body.companyId;
    } 
    // If company name is provided, find or create company
    else if (req.body.company) {
      // Check if user already has a company with this name
      let userCompany = userCompanies.find(uc => uc.company.name === req.body.company);
      
      if (!userCompany) {
        // Check if company with this name already exists
        let company = await prisma.company.findFirst({
          where: { name: req.body.company }
        });
        
        if (!company) {
          // Create new company
          company = await prisma.company.create({
            data: {
              name: req.body.company,
              // Add other default fields as needed
            },
          });
          console.log('🏢 [CREATE JOB] Created new company:', company.name);
        }
        
        // Associate user with company
        const newUserCompany = await prisma.userCompany.create({
          data: {
            userId: user.userId,
            companyId: company.id,
            role: 'OWNER'
          }
        });
        
        companyId = company.id;
      } else {
        companyId = userCompany.companyId;
      }
    } 
    // If user has companies, use the first one
    else if (userCompanies.length > 0) {
      companyId = userCompanies[0].companyId;
    } 
    // If no companies and no company info provided
    else {
      console.error('❌ [CREATE JOB] No company associated with employer');
      return res.status(400).json({ error: 'Employer must be associated with a company' });
    }
    
    // Validate input
    console.log('🔍 [CREATE JOB] Validating input...');
    const parsed = jobSchema.safeParse(req.body);
    if (!parsed.success) {
      console.error('❌ [CREATE JOB] Validation failed:', parsed.error.flatten());
      return res.status(400).json({ 
        error: 'Validation failed',
        details: parsed.error.flatten()
      });
    }

    const { skills, industryId, deadline, company: companyName, imageUrl, ...jobData } = parsed.data;
    // companyId is now handled differently in the new schema

    console.log('💾 [CREATE JOB] Creating job with data:', {
      title: jobData.title,
      location: jobData.location,
      type: jobData.type,
      imageUrl: imageUrl, // Log imageUrl if present
      companyId,
    });

    // Create job - Handle nullable fields properly
    const job = await prisma.job.create({
      data: {
        title: jobData.title,
        description: jobData.description,
        location: jobData.location,
        type: jobData.type,
        experienceLevel: jobData.experienceLevel,
        salaryMin: jobData.salaryMin ?? null,
        salaryMax: jobData.salaryMax ?? null,
        imageUrl: imageUrl ?? null, // Add imageUrl to the job data
        companyId,
        industryId: industryId ?? null,
        deadline: deadline ? new Date(deadline) : null,
      },
    });

    // Add skills if provided
    console.log('[DEBUG] Skills received (before transform):', req.body.skills);
    console.log('[DEBUG] Skills after validation:', skills);
    if (skills && skills.length > 0) {
      console.log('[DEBUG] Creating JobSkill relationships for', skills.length, 'skills');

      // Accept both Skill IDs (cuid) and Skill names from clients.
      // - If an item matches an existing Skill.id => use it.
      // - Otherwise treat it as a Skill.name and upsert.
      const uniqueInputs = Array.from(
        new Set(skills.map((s) => (typeof s === "string" ? s.trim() : "")).filter(Boolean))
      );

      const maybeExistingById = await prisma.skill.findMany({
        where: { id: { in: uniqueInputs } },
        select: { id: true, name: true },
      });
      const existingIdSet = new Set(maybeExistingById.map((s) => s.id));

      const skillIds: string[] = [];
      for (const input of uniqueInputs) {
        if (existingIdSet.has(input)) {
          skillIds.push(input);
          continue;
        }

        const upserted = await prisma.skill.upsert({
          where: { name: input },
          update: {},
          create: { name: input },
          select: { id: true },
        });
        skillIds.push(upserted.id);
      }

      const skillConnections = skillIds.map((skillId) => ({
        skillId,
        jobId: job.id,
      }));

      await prisma.jobSkill.createMany({
        data: skillConnections,
      });
      console.log('[DEBUG] Successfully created JobSkill relationships');
    } else {
      console.log('[DEBUG] No skills provided or empty skills array');
    }

    console.log('✅ [CREATE JOB] Job created successfully:', job.id);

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

    // Format the response
    const formattedJob = {
      ...fullJob,
      skills: fullJob?.skills.map(js => js.skill) || [],
    };

    return res.status(201).json({ 
      message: 'Job created successfully',
      job: formattedJob,
    });
  } catch (error) {
    console.error('❌ [CREATE JOB] Error:', error);
    console.error('❌ [CREATE JOB] Stack:', (error as Error).stack);
    return res.status(500).json({ 
      error: 'Failed to create job',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Update a job
export const updateJob: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id as string;
    const user = (req as any).user as { userId: string, email: string, role: string };
    
    console.log('[UPDATE JOB] === START ===');
    console.log('[UPDATE JOB] Job ID:', id);
    console.log('[UPDATE JOB] User:', user);
    console.log('[UPDATE JOB] Request body:', JSON.stringify(req.body, null, 2));
    
    // Find the job
    const job: any = await prisma.job.findUnique({
      where: { id },
      include: { company: true },
    });

    if (!job) {
      console.error('[UPDATE JOB] Job not found:', id);
      return res.status(404).json({ error: 'Job not found' });
    }

    // Check authorization
    const employer = await prisma.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } },
    });

    // Check if user has access to the company
    const hasCompanyAccess = employer?.userCompanies?.some(uc => uc.company.id === job.companyId);
    if (user.role !== 'ADMIN' && !hasCompanyAccess) {
      console.error('[UPDATE JOB] Unauthorized - User does not have access to this company');
      return res.status(403).json({ error: 'Not authorized to update this job' });
    }

    // Validate input
    // Create a more lenient schema for updates - handle empty strings and null values properly
    const updateSchema = z.object({
      title: z.string().min(3).optional().nullable(),
      description: z.string().optional().nullable(),
      location: z.string().optional().nullable(),
      type: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "REMOTE"]).optional().nullable(),
      experienceLevel: z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD", "EXECUTIVE"]).optional().nullable(),
      salaryMin: z.preprocess(
        (val) => {
          if (val === null || val === undefined || val === "") return undefined;
          if (typeof val === "string") {
            const num = parseFloat(val);
            return isNaN(num) ? undefined : num;
          }
          return val;
        },
        z.number().optional()
      ),
      salaryMax: z.preprocess(
        (val) => {
          if (val === null || val === undefined || val === "") return undefined;
          if (typeof val === "string") {
            const num = parseFloat(val);
            return isNaN(num) ? undefined : num;
          }
          return val;
        },
        z.number().optional()
      ),
      imageUrl: z.string().optional().nullable(),
      deadline: z.string().datetime().optional().nullable(),
      industryId: z.string().optional().nullable(),
      skills: z.union([z.array(z.string()), z.string()]).transform((val) => {
        if (typeof val === 'string') {
          return val.split(',').map(s => s.trim()).filter(s => s.length > 0);
        }
        return val;
      }).optional(),
      company: z.string().optional().nullable(),
    });
    
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      console.error('[UPDATE JOB] Validation error:', parsed.error.flatten());
      console.error('[UPDATE JOB] Field errors:', JSON.stringify(parsed.error.flatten().fieldErrors, null, 2));
      console.error('[UPDATE JOB] Form errors:', JSON.stringify(parsed.error.flatten().formErrors, null, 2));
      console.error('[UPDATE JOB] Request body:', JSON.stringify(req.body, null, 2));
      
      // Return more detailed error message
      const errorMessages = Object.entries(parsed.error.flatten().fieldErrors)
        .map(([field, errors]) => `${field}: ${errors?.join(', ')}`)
        .join('; ');
      
      return res.status(400).json({ 
        error: 'Validation failed',
        details: parsed.error.flatten(),
        message: errorMessages || 'Invalid data format'
      });
    }

    console.log('[UPDATE JOB] Validation passed!');
    const { skills, industryId, deadline, company: companyName, imageUrl, ...jobData } = parsed.data;
    console.log('[UPDATE JOB] Parsed data:', JSON.stringify(jobData, null, 2));

    // Build update data object - Handle optional fields properly
    const updateData: any = { ...jobData };
    
    // Only add industryId if it's explicitly provided
    if (industryId !== undefined) {
      updateData.industryId = industryId ?? null;
    }
    
    // Only add deadline if it's explicitly provided
    if (deadline !== undefined) {
      updateData.deadline = deadline ? new Date(deadline) : null;
    }
    
    // Only add imageUrl if it's explicitly provided
    if (imageUrl !== undefined) {
      updateData.imageUrl = imageUrl ?? null;
    }

    console.log('[UPDATE JOB] Final update data:', JSON.stringify(updateData, null, 2));

    // Update job
    const updatedJob = await prisma.job.update({
      where: { id },
      data: updateData,
    });

    console.log('[UPDATE JOB] Job updated successfully:', updatedJob.id);

    // Update skills if provided
    if (skills && skills.length > 0) {
      const uniqueInputs = Array.from(
        new Set(skills.map((s) => (typeof s === "string" ? s.trim() : "")).filter(Boolean))
      );

      const maybeExistingById = await prisma.skill.findMany({
        where: { id: { in: uniqueInputs } },
        select: { id: true },
      });
      const existingIdSet = new Set(maybeExistingById.map((s) => s.id));

      const skillIds: string[] = [];
      for (const input of uniqueInputs) {
        if (existingIdSet.has(input)) {
          skillIds.push(input);
          continue;
        }

        const upserted = await prisma.skill.upsert({
          where: { name: input },
          update: {},
          create: { name: input },
          select: { id: true },
        });
        skillIds.push(upserted.id);
      }

      // Replace existing skills
      await prisma.jobSkill.deleteMany({
        where: { jobId: id },
      });

      await prisma.jobSkill.createMany({
        data: skillIds.map((skillId) => ({ skillId, jobId: id })),
      });
      console.log('[UPDATE JOB] Skills updated');
    }

    return res.json({ 
      message: 'Job updated successfully',
      job: {
        id: updatedJob.id,
        title: updatedJob.title,
      }
    });
  } catch (error) {
    console.error('[UPDATE JOB] Error:', error);
    console.error('[UPDATE JOB] Stack:', (error as Error).stack);
    console.error('[UPDATE JOB] Error details:', JSON.stringify(error, null, 2));
    return res.status(500).json({ 
      error: 'Failed to update job',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Delete a job
export const deleteJob: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id as string;
    const user = (req as any).user as { userId: string, email: string, role: string };
    
    // Find the job
    const job: any = await prisma.job.findUnique({
      where: { id },
      include: { company: true },
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Check authorization
    const employer = await prisma.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } },
    });

    // Check if user has access to the company
    const hasCompanyAccess = employer?.userCompanies?.some(uc => uc.company.id === job.companyId);
    if (user.role !== 'ADMIN' && !hasCompanyAccess) {
      return res.status(403).json({ error: 'Not authorized to delete this job' });
    }

    // Delete job skills first
    await prisma.jobSkill.deleteMany({
      where: { jobId: id },
    });

    // Delete job applications
    await prisma.application.deleteMany({
      where: { jobId: id },
    });

    // Delete the job
    await prisma.job.delete({
      where: { id },
    });

    return res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    return res.status(500).json({ error: 'Failed to delete job' });
  }
};

// Get suggested candidates for a job (new function for AI-based matching)
export async function getSuggestedCandidates(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Check if user is employer
    if (user.role !== 'EMPLOYER' && user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only employers can get candidate suggestions' });
    }
    
    const jobId = req.params.id as string;
    
    // Validate input
    if (!jobId) {
      return res.status(400).json({ error: 'Job ID is required' });
    }
    
    // Find the job
    const job: any = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
        company: true,
      },
    });
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    // Check if employer owns this job
    const userRecord = await prisma.user.findUnique({
      where: { id: userId },
      include: { userCompanies: true },
    });
    
    const companyIds = userRecord?.userCompanies?.map(uc => uc.companyId) || [];
    if (!companyIds.includes(job.companyId)) {
      return res.status(403).json({ error: 'Not authorized to access this job' });
    }
    
    // Get all candidates with their skills
    const candidates = await prisma.user.findMany({
      where: { 
        role: 'CANDIDATE',
        isActive: true,
      },
      include: {
        userSkills: {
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
    
    // Calculate match scores for each candidate
    const candidatesWithScores = candidates.map(candidate => {
      // Calculate skill match score (0-100)
      let skillMatchScore = 0;
      if (job.skills.length > 0) {
        const matchingSkills = job.skills.filter((jobSkill: any) => 
          candidate.userSkills.some((userSkill: any) => userSkill.skillId === jobSkill.skillId)
        );
        skillMatchScore = (matchingSkills.length / job.skills.length) * 100;
      }
      
      // Calculate experience relevance (simplified)
      let experienceScore = 0;
      if ((candidate as any).experience) {
        // Try to extract years from experience string
        const experienceMatch = (candidate as any).experience.match(/(\d+)/);
        if (experienceMatch) {
          const years = parseInt(experienceMatch[1]);
          // Assume 5+ years is perfect match, scale accordingly
          experienceScore = Math.min((years / 5) * 100, 100);
        }
      }
      
      // Overall match score (weighted)
      const matchScore = Math.round((skillMatchScore * 0.7) + (experienceScore * 0.3));
      
      return {
        id: candidate.id,
        name: candidate.name,
        title: candidate.title || 'Chưa cập nhật',
        location: candidate.address || 'Chưa cập nhật',
        experience: (candidate as any).experience || 'Chưa cập nhật',
        education: candidate.education || 'Chưa cập nhật',
        avatarUrl: candidate.avatarUrl,
        bio: candidate.bio || '',
        email: candidate.email,
        phone: candidate.phone,
        skills: candidate.userSkills.map((us: any) => us.skill.name),
        applicationsCount: candidate._count.applications,
        matchScore,
      };
    });
    
    // Sort by match score descending and take top 10
    const sortedCandidates = candidatesWithScores
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);
    
    res.json({
      success: true,
      candidates: sortedCandidates,
    });
  } catch (error) {
    console.error('Get suggested candidates error:', error);
    res.status(500).json({ error: 'Failed to get candidate suggestions' });
  }
}
