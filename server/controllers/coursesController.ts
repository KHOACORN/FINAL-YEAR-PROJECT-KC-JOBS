import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const createCourseSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().min(1, 'Slug is required'),
  description: z.string().min(1, 'Description is required'),
  level: z.string().min(1, 'Level is required'),
  price: z.number().min(0, 'Price must be positive'),
  duration: z.string().min(1, 'Duration is required'),
  image: z.string().url('Invalid image URL'),
  instructor: z.string().min(1, 'Instructor is required'),
  students: z.number().min(0, 'Students must be positive or zero').optional(),
  rating: z.number().min(0, 'Rating must be between 0 and 5').max(5, 'Rating must be between 0 and 5').optional(),
  curriculum: z.array(z.object({
    section: z.string(),
    lectures: z.array(z.object({
      title: z.string(),
      duration: z.string(),
    })),
  })).optional(),
  skills: z.array(z.string()).optional(), // Changed to array of strings
  featured: z.boolean().optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

// Get all courses
export async function getCourses(req: Request, res: Response) {
  try {
    const { level, search } = req.query;

    const where: any = {
      status: 'active',
    };

    if (level) {
      where.level = level;
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const courses = await prisma.course.findMany({
      where,
      orderBy: {
        rating: 'desc',
      },
    });

    res.json({ courses });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
}

// Get single course by ID
export async function getCourseById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const course = await prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ course });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Failed to fetch course' });
  }
}

// Get recommended courses for user
export async function getRecommendedCourses(req: Request, res: Response) {
  try {
    // Access user from request
    const user = (req as any).user;
    const userId = user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get user's current skills
    const userSkills = await prisma.userSkill.findMany({
      where: { userId },
      include: { skill: true },
    });

    // Get all jobs user is interested in
    const applications = await prisma.application.findMany({
      where: { userId },
      include: {
        job: {
          include: {
            skills: {
              include: {
                skill: true,
              },
            },
          },
        },
      },
    });

    // Collect all required skills from jobs
    const requiredSkillIds = new Set<string>();
    applications.forEach((app) => {
      app.job.skills.forEach((js) => {
        requiredSkillIds.add(js.skillId);
      });
    });

    // Filter out skills user already has
    const userSkillIds = new Set(userSkills.map((us) => us.skillId));
    const missingSkillIds = Array.from(requiredSkillIds).filter(
      (id) => !userSkillIds.has(id)
    );

    // Find courses that teach missing skills
    // Since skills is now a JSON field, we need to query differently
    const courses = await prisma.course.findMany({
      where: {
        status: 'active',
      },
      orderBy: {
        rating: 'desc',
      },
      take: 10,
    });

    // Filter courses in memory since we can't easily query JSON fields
    const filteredCourses = courses.filter(course => {
      if (!course.skills || !Array.isArray(course.skills)) return false;
      // Convert JSON values to strings for comparison
      return course.skills.some(skillId => {
        const skillIdStr = typeof skillId === 'string' ? skillId : JSON.stringify(skillId);
        return missingSkillIds.includes(skillIdStr);
      });
    });

    res.json({ 
      courses: filteredCourses,
      missingSkills: missingSkillIds.length,
    });
  } catch (error) {
    console.error('Get recommended courses error:', error);
    res.status(500).json({ error: 'Failed to fetch recommended courses' });
  }
}

// Create course (admin only)
export async function createCourse(req: Request, res: Response) {
  try {
    // Access user from request
    const user = (req as any).user;
    const userId = user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const body = createCourseSchema.parse(req.body);
    
    // Check if slug already exists
    const existingCourse = await prisma.course.findUnique({
      where: { slug: body.slug },
    });
    
    if (existingCourse) {
      return res.status(400).json({ error: 'Course with this slug already exists' });
    }

    const course = await prisma.course.create({
      data: {
        title: body.title,
        slug: body.slug,
        description: body.description,
        level: body.level,
        price: body.price,
        duration: body.duration,
        image: body.image,
        instructor: body.instructor,
        students: body.students || 0,
        rating: body.rating || 0,
        curriculum: body.curriculum || [],
        skills: body.skills || [],
        featured: body.featured || false,
        status: body.status || 'active',
      },
    });

    res.status(201).json({
      message: 'Course created successfully',
      course,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors,
      });
    }
    console.error('Create course error:', error);
    res.status(500).json({ error: 'Failed to create course' });
  }
}

// Update course (admin only)
export async function updateCourse(req: Request, res: Response) {
  try {
    // Access user from request
    const user = (req as any).user;
    const userId = user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { id } = req.params;
    const body = createCourseSchema.partial().parse(req.body);

    const course = await prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const updated = await prisma.course.update({
      where: { id },
      data: {
        title: body.title,
        slug: body.slug,
        description: body.description,
        level: body.level,
        price: body.price,
        duration: body.duration,
        image: body.image,
        instructor: body.instructor,
        students: body.students,
        rating: body.rating,
        curriculum: body.curriculum,
        skills: body.skills,
        featured: body.featured,
        status: body.status,
      },
    });

    res.json({
      message: 'Course updated successfully',
      course: updated,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors,
      });
    }
    console.error('Update course error:', error);
    res.status(500).json({ error: 'Failed to update course' });
  }
}

// Delete course (admin only)
export async function deleteCourse(req: Request, res: Response) {
  try {
    // Access user from request
    const user = (req as any).user;
    const userId = user?.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { id } = req.params;

    const course = await prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    await prisma.course.delete({
      where: { id },
    });

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ error: 'Failed to delete course' });
  }
}