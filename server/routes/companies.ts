import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma";
import { z } from "zod";
import multer from 'multer';
import * as path from 'path';
import * as fs from 'fs';

const companySchema = z.object({
  name: z.string().min(2),
  website: z.string().url().optional().nullable(),
  description: z.string().optional().nullable(),
  logoUrl: z.string().url().optional().nullable(),
  size: z.string().optional().nullable(),
  founded: z.number().int().min(1800).max(new Date().getFullYear() + 5).optional().nullable(),
  location: z.string().optional().nullable(),
  industryId: z.string().optional().nullable(),
});

// Configure multer for company logo uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/company-logos';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'logo-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export const uploadLogoMiddleware = upload;

// Get all companies with filtering
export const getCompanies: RequestHandler = async (req, res) => {
  try {
    const { 
      name, 
      location, 
      industryId,
      page = "1", 
      limit = "10" 
    } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Build filter conditions
    const where: any = {};
    
    if (name) where.name = { contains: name as string };
    if (location) where.location = { contains: location as string };
    if (industryId) where.industryId = industryId as string;

    // Get total count for pagination
    const total = await prisma.company.count({ where });

    // Get companies with relations
    const companies = await prisma.company.findMany({
      where,
      include: {
        industry: true,
        jobs: {
          where: { isActive: true },
          select: { id: true }
        }
      },
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      companies: companies.map(company => ({
        ...company,
        jobCount: company.jobs.length
      })),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
};

// Get company by ID
export const getCompanyById: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        industry: true,
      }
    });

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json({
      success: true,
      company
    });
  } catch (error) {
    console.error('Get company by ID error:', error);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
};

// Create company
export const createCompany: RequestHandler = async (req, res) => {
  try {
    const user = (req as any).user as { userId: string, role: string };
    
    // Validate employer role
    if (user.role !== 'EMPLOYER' && user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only employers can create companies' });
    }

    // Validate input
    const parsed = companySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    // Create company and associate with user
    const company = await prisma.company.create({
      data: {
        name: parsed.data.name,
        website: parsed.data.website,
        description: parsed.data.description,
        size: parsed.data.size,
        founded: parsed.data.founded,
        location: parsed.data.location,
        industryId: parsed.data.industryId || null,
        logoUrl: parsed.data.logoUrl,
      },
    });

    // Associate user with company through UserCompany relation
    await prisma.userCompany.create({
      data: {
        userId: user.userId,
        companyId: company.id,
        role: 'OWNER'
      }
    });

    // Get full company info with industry
    const fullCompany = await prisma.company.findUnique({
      where: { id: company.id },
      include: {
        industry: true,
      }
    });

    return res.status(201).json({ 
      message: 'Company created successfully',
      company: fullCompany
    });
  } catch (error) {
    console.error('Error creating company:', error);
    return res.status(500).json({ error: 'Failed to create company' });
  }
};

// Update company
export const updateCompany: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const user = (req as any).user as { userId: string, role: string };
    
    console.log(`[DEBUG] Update company request for ID: ${id}`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    console.log(`[DEBUG] Request body:`, req.body);
    
    // Find the company
    const company = await prisma.company.findUnique({
      where: { id },
    });

    if (!company) {
      console.log(`[ERROR] Company not found for ID: ${id}`);
      return res.status(404).json({ error: 'Company not found' });
    }

    // Check authorization
    const userWithCompany = await prisma.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } },
    });

    // Check if user has access to the company
    const hasCompanyAccess = userWithCompany?.userCompanies?.some(uc => uc.companyId === id);
    if (user.role !== 'ADMIN' && !hasCompanyAccess) {
      console.log(`[ERROR] User ${user.userId} not authorized to update company ${id}`);
      return res.status(403).json({ error: 'Not authorized to update this company' });
    }

    // Validate input
    const parsed = companySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      console.log(`[ERROR] Validation failed for company update:`, parsed.error.flatten());
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    console.log(`[DEBUG] Parsed data:`, parsed.data);

    // Update company
    const updatedCompany = await prisma.company.update({
      where: { id },
      data: {
        ...parsed.data,
        // Xử lý các giá trị null
        website: parsed.data.website || null,
        description: parsed.data.description || null,
        logoUrl: parsed.data.logoUrl || null,
        size: parsed.data.size || null,
        founded: parsed.data.founded || null,
        location: parsed.data.location || null,
        industryId: parsed.data.industryId || null,
      },
    });

    console.log(`[SUCCESS] Company updated successfully: ${id}`);
    return res.json({ 
      message: 'Company updated successfully',
      company: updatedCompany
    });
  } catch (error) {
    console.error('[ERROR] Error updating company:', error);
    return res.status(500).json({ error: 'Failed to update company' });
  }
};

// Upload company logo
export const uploadCompanyLogo: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const user = (req as any).user as { userId: string, role: string };
    
    console.log(`[DEBUG] Upload logo request for company ID: ${id}`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    
    // Check if file was uploaded
    if (!req.file) {
      console.log(`[ERROR] No file uploaded for company ID: ${id}`);
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Find the company
    const company = await prisma.company.findUnique({
      where: { id },
    });

    if (!company) {
      console.log(`[ERROR] Company not found for ID: ${id}`);
      return res.status(404).json({ error: 'Company not found' });
    }

    // Check authorization
    const userWithCompany = await prisma.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } },
    });

    // Check if user has access to the company
    const hasCompanyAccess = userWithCompany?.userCompanies?.some(uc => uc.companyId === id);
    if (user.role !== 'ADMIN' && !hasCompanyAccess) {
      console.log(`[ERROR] User ${user.userId} not authorized to update company ${id}`);
      return res.status(403).json({ error: 'Not authorized to update this company' });
    }

    // Generate file URL
    const fileUrl = `/uploads/company-logos/${req.file.filename}`;
    console.log(`[DEBUG] Generated file URL: ${fileUrl}`);

    // Update company with new logo URL
    const updatedCompany = await prisma.company.update({
      where: { id },
      data: {
        logoUrl: fileUrl,
      },
    });

    console.log(`[SUCCESS] Logo uploaded successfully for company ${id}`);
    return res.json({ 
      message: 'Company logo uploaded successfully',
      company: updatedCompany,
      fileUrl
    });
  } catch (error) {
    console.error('[ERROR] Error uploading company logo:', error);
    return res.status(500).json({ error: 'Failed to upload company logo' });
  }
};