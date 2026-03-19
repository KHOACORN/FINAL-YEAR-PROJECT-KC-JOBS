import type { Request, Response } from 'express';
import { prisma } from "../lib/prisma";
import multer from 'multer';
import { mediaStorage } from '../config/cloudinary';

// Configure multer for job image uploads using Cloudinary
const upload = multer({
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

export const uploadJobImageMiddleware = upload;

// Upload job image
export const uploadJobImage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = (req as any).user as { userId: string, role: string };
    
    console.log(`[DEBUG] Upload job image request for job ID: ${id}`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    
    // Check if file was uploaded
    if (!req.file) {
      console.log(`[ERROR] No file uploaded for job ID: ${id}`);
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Find the job
    const job = await prisma.job.findUnique({
      where: { id },
      include: { company: true }
    });

    if (!job) {
      console.log(`[ERROR] Job not found for ID: ${id}`);
      return res.status(404).json({ error: 'Job not found' });
    }

    // Check authorization - user must be admin or have access to the job's company
    if (user.role !== 'ADMIN') {
      // For employers, check if they have access to the company
      const userWithCompanies = await prisma.user.findUnique({
        where: { id: user.userId },
        include: { userCompanies: true }
      });

      const hasCompanyAccess = userWithCompanies?.userCompanies?.some(uc => uc.companyId === job.companyId);
      if (!hasCompanyAccess) {
        console.log(`[ERROR] User ${user.userId} not authorized to update job ${id}`);
        return res.status(403).json({ error: 'Not authorized to update this job' });
      }
    }

    // Get Cloudinary URL from uploaded file
    const fileUrl = (req.file as any).path || (req.file as any).secure_url; // Cloudinary returns the full URL in either path or secure_url
    console.log(`[DEBUG] Generated Cloudinary URL: ${fileUrl}`);

    if (!fileUrl) {
      console.log(`[ERROR] No URL returned from Cloudinary for job ID: ${id}`);
      return res.status(500).json({ error: 'Failed to upload job image - no URL returned' });
    }

    // Update job with new image URL
    const updatedJob = await prisma.job.update({
      where: { id },
      data: {
        imageUrl: fileUrl,
      },
    });

    console.log(`[SUCCESS] Job image uploaded successfully for job ${id}`);
    return res.json({ 
      message: 'Job image uploaded successfully',
      job: updatedJob,
      fileUrl
    });
  } catch (error) {
    console.error('[ERROR] Error uploading job image:', error);
    return res.status(500).json({ error: 'Failed to upload job image' });
  }
};

// Alternative: Upload job image when creating a new job
export const uploadJobImageForNewJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as { userId: string, role: string };
    
    console.log(`[DEBUG] Upload job image request for new job by user: ${user.userId}`);
    
    // Check if file was uploaded
    if (!req.file) {
      console.log(`[ERROR] No file uploaded for new job`);
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Get Cloudinary URL from uploaded file
    const fileUrl = (req.file as any).path; // Cloudinary returns the full URL
    console.log(`[DEBUG] Generated Cloudinary URL: ${fileUrl}`);

    // For new job, we'll return the URL to be used when creating the job
    return res.json({ 
      message: 'Job image uploaded successfully, use this URL when creating the job',
      imageUrl: fileUrl
    });
  } catch (error) {
    console.error('[ERROR] Error uploading job image for new job:', error);
    return res.status(500).json({ error: 'Failed to upload job image' });
  }
};