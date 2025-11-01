// server/controllers/jobs.ts
import type { Request, Response } from 'express';

type RequestHandler = (req: Request, res: Response) => Promise<any>;
import { prisma } from "../lib/prisma";
import { z } from "zod";

const jobSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  location: z.string().min(2),
  type: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "REMOTE"]),
  experienceLevel: z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD", "EXECUTIVE"]).default("MID"),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  deadline: z.string().datetime().optional(),
  industryId: z.string().optional(),
  skills: z.array(z.string()).optional(),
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
    
    // Add employer filtering
    const user = (req as any).user;
    if (user?.role === 'EMPLOYER') {
      // For employers, only show jobs from their companies
      const userCompanies = await prisma.userCompany.findMany({
        where: { userId: user.userId },
        select: { companyId: true }
      });
      
      const companyIds = userCompanies.map(uc => uc.companyId);
      where.companyId = { in: companyIds };
    }
    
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
      },
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    });

    // Format the response
    const formattedJobs = jobs.map(job => ({
      ...job,
      skills: job.skills.map(js => js.skill),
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
    const { id } = req.params;
    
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
      },
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Format the response
    const formattedJob = {
      ...job,
      skills: job.skills.map(js => js.skill),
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

    const { skills, industryId, deadline, company: companyName, ...jobData } = parsed.data;
    // companyId is now handled differently in the new schema

    console.log('💾 [CREATE JOB] Creating job with data:', {
      title: jobData.title,
      location: jobData.location,
      type: jobData.type,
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
        companyId,
        industryId: industryId ?? null,
        deadline: deadline ? new Date(deadline) : null,
      },
    });

    // Add skills if provided
    if (skills && skills.length > 0) {
      const skillConnections = skills.map(skillId => ({
        skillId,
        jobId: job.id,
      }));

      await prisma.jobSkill.createMany({
        data: skillConnections,
      });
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
    const { id } = req.params;
    const user = (req as any).user as { userId: string, email: string, role: string };
    
    // Find the job
    const job = await prisma.job.findUnique({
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
      return res.status(403).json({ error: 'Not authorized to update this job' });
    }

    // Validate input
    // Add company field to the partial schema
    const updateSchema = jobSchema.partial().extend({
      company: z.string().optional(),
    });
    
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    const { skills, industryId, deadline, company: companyName, ...jobData } = parsed.data;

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

    // Update job
    const updatedJob = await prisma.job.update({
      where: { id },
      data: updateData,
    });

    // Update skills if provided
    if (skills && skills.length > 0) {
      // Delete existing skills
      await prisma.jobSkill.deleteMany({
        where: { jobId: id },
      });

      // Add new skills
      const skillConnections = skills.map(skillId => ({
        skillId,
        jobId: id,
      }));

      await prisma.jobSkill.createMany({
        data: skillConnections,
      });
    }

    return res.json({ 
      message: 'Job updated successfully',
      job: {
        id: updatedJob.id,
        title: updatedJob.title,
      }
    });
  } catch (error) {
    console.error('Error updating job:', error);
    return res.status(500).json({ error: 'Failed to update job' });
  }
};

// Delete a job
export const deleteJob: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const user = (req as any).user as { userId: string, email: string, role: string };
    
    // Find the job
    const job = await prisma.job.findUnique({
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