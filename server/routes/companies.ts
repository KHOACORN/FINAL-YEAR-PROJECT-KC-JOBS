import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma";
import { z } from "zod";
import multer from 'multer';
import { companyLogoStorage, cloudinary } from '../config/cloudinary';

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

// Configure multer for company logo uploads using Cloudinary
const upload = multer({
  storage: companyLogoStorage,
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
        }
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

    // Get Cloudinary URL from uploaded file
    const fileUrl = (req.file as any).path; // Cloudinary returns the full URL
    console.log(`[DEBUG] Generated Cloudinary URL: ${fileUrl}`);

    // If the company already has a logo, delete the old one from Cloudinary
    if (company.logoUrl) {
      try {
        let publicId = null;
        
        // Check if the URL is a valid Cloudinary URL
        if (company.logoUrl.includes('cloudinary.com')) {
          try {
            // Extract public ID from the old logo URL
            const url = new URL(company.logoUrl);
            const pathParts = url.pathname.split('/');
            
            // Look for the 'upload' part and get the next part which contains the public ID
            const uploadIndex = pathParts.indexOf('upload');
            if (uploadIndex !== -1 && uploadIndex + 1 < pathParts.length) {
              let extractedPublicId = pathParts[uploadIndex + 1];
              
              // If the part looks like a version (starts with 'v' followed by numbers), get the next part instead
              if (extractedPublicId && extractedPublicId.startsWith('v') && !isNaN(Number(extractedPublicId.substring(1)))) {
                if (uploadIndex + 2 < pathParts.length) {
                  extractedPublicId = pathParts[uploadIndex + 2];
                }
              }
              
              // Remove extension if present
              if (extractedPublicId) {
                publicId = extractedPublicId.split('.')[0];
              }
            }
          } catch (urlError) {
            console.error('Error parsing Cloudinary URL:', urlError);
            // If URL parsing fails, try to extract from the end of the URL
            const parts = company.logoUrl.split('/');
            const lastPart = parts[parts.length - 1];
            publicId = lastPart.split('.')[0]; // Remove extension
          }
        } else {
          // If it's not a Cloudinary URL, skip deletion
          console.log('Skipping Cloudinary deletion for non-Cloudinary URL:', company.logoUrl);
        }
        
        // Delete from Cloudinary if we have a valid public ID
        if (publicId) {
          await new Promise((resolve, reject) => {
            cloudinary.uploader.destroy(publicId, (result, error) => {
              if (error) {
                console.error('Error deleting old image from Cloudinary:', error);
                // Continue with the update even if Cloudinary deletion fails
              } else {
                console.log('Successfully deleted old image from Cloudinary:', result);
              }
              resolve(result);
            });
          });
        }
      } catch (cloudinaryError) {
        console.error('Unexpected error during old image Cloudinary deletion:', cloudinaryError);
        // Continue with the update even if Cloudinary deletion fails
      }
    }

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

// Delete company logo
export const deleteCompanyLogo: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const user = (req as any).user as { userId: string, role: string };
    
    console.log(`[DEBUG] Delete logo request for company ID: ${id}`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    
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

    // If company has a logo URL, try to delete it from Cloudinary
    if (company.logoUrl) {
      try {
        let publicId = null;
        
        // Check if the URL is a valid Cloudinary URL
        if (company.logoUrl.includes('cloudinary.com')) {
          try {
            // Extract public ID from Cloudinary URL
            // Cloudinary URLs typically follow the format: https://res.cloudinary.com/[cloud_name]/image/upload/[version]/[public_id].[extension]
            const url = new URL(company.logoUrl);
            const pathParts = url.pathname.split('/');
            
            // Look for the 'upload' part and get the next part which contains the public ID
            const uploadIndex = pathParts.indexOf('upload');
            if (uploadIndex !== -1 && uploadIndex + 1 < pathParts.length) {
              let extractedPublicId = pathParts[uploadIndex + 1];
              
              // If the part looks like a version (starts with 'v' followed by numbers), get the next part instead
              if (extractedPublicId && extractedPublicId.startsWith('v') && !isNaN(Number(extractedPublicId.substring(1)))) {
                if (uploadIndex + 2 < pathParts.length) {
                  extractedPublicId = pathParts[uploadIndex + 2];
                }
              }
              
              // Remove extension if present
              if (extractedPublicId) {
                publicId = extractedPublicId.split('.')[0];
              }
            }
          } catch (urlError) {
            console.error('Error parsing Cloudinary URL:', urlError);
            // If URL parsing fails, try to extract from the end of the URL
            const parts = company.logoUrl.split('/');
            const lastPart = parts[parts.length - 1];
            publicId = lastPart.split('.')[0]; // Remove extension
          }
        } else {
          // If it's not a Cloudinary URL, skip deletion
          console.log('Skipping Cloudinary deletion for non-Cloudinary URL:', company.logoUrl);
        }
        
        // Delete from Cloudinary if we have a valid public ID
        if (publicId) {
          await new Promise((resolve, reject) => {
            cloudinary.uploader.destroy(publicId, (result, error) => {
              if (error) {
                console.error('Error deleting image from Cloudinary:', error);
                // Continue with the deletion even if Cloudinary deletion fails
              } else {
                console.log('Successfully deleted image from Cloudinary:', result);
              }
              resolve(result);
            });
          });
        }
      } catch (cloudinaryError) {
        console.error('Unexpected error during Cloudinary deletion:', cloudinaryError);
        // Continue with the deletion even if Cloudinary deletion fails
      }
    }

    // Update company to remove logo URL
    const updatedCompany = await prisma.company.update({
      where: { id },
      data: {
        logoUrl: null,
      },
    });

    console.log(`[SUCCESS] Logo deleted successfully for company ${id}`);
    return res.json({ 
      message: 'Company logo deleted successfully',
      company: updatedCompany
    });
  } catch (error) {
    console.error('[ERROR] Error deleting company logo:', error);
    return res.status(500).json({ error: 'Failed to delete company logo' });
  }
};

// Delete company
export const deleteCompany: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const user = (req as any).user as { userId: string, role: string };
    
    console.log(`[DEBUG] Delete company request for ID: ${id}`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    
    // Find the company
    const company = await prisma.company.findUnique({
      where: { id },
    });

    if (!company) {
      console.log(`[ERROR] Company not found for ID: ${id}`);
      return res.status(404).json({ error: 'Company not found' });
    }

    // Check authorization - only admin or company owner can delete
    if (user.role !== 'ADMIN') {
      // Check if user has access to the company through UserCompany relationship
      const userWithCompany = await prisma.user.findUnique({
        where: { id: user.userId },
        include: { userCompanies: { include: { company: true } } },
      });

      const hasCompanyAccess = userWithCompany?.userCompanies?.some(uc => uc.companyId === id);
      if (!hasCompanyAccess) {
        console.log(`[ERROR] User ${user.userId} not authorized to delete company ${id}`);
        return res.status(403).json({ error: 'Not authorized to delete this company' });
      }
    }
    
    // Check if company has any jobs associated with it
    const companyWithJobs = await prisma.company.findUnique({
      where: { id },
      include: {
        jobs: {
          select: {
            id: true
          }
        }
      }
    });
    
    if (companyWithJobs && companyWithJobs.jobs.length > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete company with active jobs. Please delete all jobs first.' 
      });
    }
    
    // If company has a logo and it's a Cloudinary URL, try to delete it from Cloudinary
    if (company.logoUrl && company.logoUrl.includes('cloudinary.com')) {
      try {
        let publicId = null;
        
        // Extract public ID from Cloudinary URL
        const url = new URL(company.logoUrl);
        const pathParts = url.pathname.split('/');
        
        // Look for the 'upload' part and get the next part which contains the public ID
        const uploadIndex = pathParts.indexOf('upload');
        if (uploadIndex !== -1 && uploadIndex + 1 < pathParts.length) {
          let extractedPublicId = pathParts[uploadIndex + 1];
          
          // If the part looks like a version (starts with 'v' followed by numbers), get the next part instead
          if (extractedPublicId && extractedPublicId.startsWith('v') && !isNaN(Number(extractedPublicId.substring(1)))) {
            if (uploadIndex + 2 < pathParts.length) {
              extractedPublicId = pathParts[uploadIndex + 2];
            }
          }
          
          // Remove extension if present
          if (extractedPublicId) {
            publicId = extractedPublicId.split('.')[0];
          }
        }
        
        // Delete from Cloudinary if we have a valid public ID
        if (publicId) {
          await new Promise((resolve, reject) => {
            cloudinary.uploader.destroy(publicId, (result, error) => {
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
      } catch (cloudinaryError) {
        console.error('Unexpected error during Cloudinary logo deletion:', cloudinaryError);
        // Continue with the deletion even if Cloudinary deletion fails
      }
    }
    
    // Delete the company
    await prisma.company.delete({ where: { id } });
    
    console.log(`[SUCCESS] Company deleted successfully: ${id}`);
    return res.json({ 
      message: 'Company deleted successfully'
    });
  } catch (error) {
    console.error('[ERROR] Error deleting company:', error);
    return res.status(500).json({ error: 'Failed to delete company' });
  }
};

// Upload company logo temporarily (before company creation)
export const uploadLogoTemp: RequestHandler = async (req, res) => {
  try {
    const user = (req as any).user as { userId: string, role: string };
    
    console.log(`[DEBUG] Upload temporary logo request`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    
    // Check if file was uploaded
    if (!req.file) {
      console.log(`[ERROR] No file uploaded`);
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Get Cloudinary URL from uploaded file
    const fileUrl = (req.file as any).path; // Cloudinary returns the full URL
    console.log(`[DEBUG] Generated Cloudinary URL: ${fileUrl}`);

    console.log(`[SUCCESS] Logo uploaded successfully to temp storage`);
    return res.json({ 
      message: 'Company logo uploaded successfully',
      imageUrl: fileUrl
    });
  } catch (error) {
    console.error('[ERROR] Error uploading temporary company logo:', error);
    return res.status(500).json({ error: 'Failed to upload company logo' });
  }
};
