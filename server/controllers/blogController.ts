import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

/**
 * Get all published blogs with pagination
 */
export const getAllBlogs = async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '10', category, search } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {
      status: 'published',
    };

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { content: { contains: search as string, mode: 'insensitive' } },
        { excerpt: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const [blogs, total] = await Promise.all([
      prisma.blog.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { publishedAt: 'desc' },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatarUrl: true,
            },
          },
        },
      }),
      prisma.blog.count({ where }),
    ]);

    res.json({
      success: true,
      blogs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Get blogs error:', error);
    res.status(500).json({ error: 'Failed to fetch blogs' });
  }
};

/**
 * Get single blog by slug
 */
export const getBlogBySlug = async (req: Request, res: Response) => {
  try {
    const slug = req.params.slug as string;

    const blog = await prisma.blog.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            bio: true,
          },
        },
      },
    });

    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    if (blog.status !== 'published') {
      return res.status(404).json({ error: 'Blog not found' });
    }

    res.json({ success: true, blog });
  } catch (error) {
    console.error('Get blog error:', error);
    res.status(500).json({ error: 'Failed to fetch blog' });
  }
};

/**
 * Get all blogs for admin (all statuses)
 */
export const getAdminBlogs = async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '10', status, search } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { content: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const [blogs, total] = await Promise.all([
      prisma.blog.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.blog.count({ where }),
    ]);

    res.json({
      success: true,
      blogs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Get admin blogs error:', error);
    res.status(500).json({ error: 'Failed to fetch blogs' });
  }
};

/**
 * Get single blog by ID for admin
 */
export const getAdminBlogById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    const blog = await prisma.blog.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    res.json({ success: true, blog });
  } catch (error) {
    console.error('Get admin blog error:', error);
    res.status(500).json({ error: 'Failed to fetch blog' });
  }
};

/**
 * Create new blog
 */
export const createBlog = async (req: Request, res: Response) => {
  try {
    const { title, content, excerpt, category, status, slug, imageUrl } = req.body;
    const adminId = (req as any).admin.id;

    // Generate slug if not provided
    const blogSlug = slug || title.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '-');

    const blog = await prisma.blog.create({
      data: {
        title,
        slug: blogSlug,
        content,
        excerpt,
        category,
        status,
        imageUrl,
        author: { connect: { id: adminId } },
        publishedAt: status === 'published' ? new Date() : null,
      },
    });

    res.status(201).json({ success: true, blog });
  } catch (error) {
    console.error('Create blog error:', error);
    res.status(500).json({ error: 'Failed to create blog' });
  }
};

/**
 * Update blog
 */
export const updateBlog = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { title, content, excerpt, category, status, slug, imageUrl } = req.body;

    // Generate slug if not provided
    const blogSlug = slug || title.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '-');

    const blog = await prisma.blog.update({
      where: { id },
      data: {
        title,
        slug: blogSlug,
        content,
        excerpt,
        category,
        status,
        imageUrl,
        publishedAt: status === 'published' && !req.body.publishedAt ? new Date() : undefined,
      },
    });

    res.json({ success: true, blog });
  } catch (error) {
    console.error('Update blog error:', error);
    res.status(500).json({ error: 'Failed to update blog' });
  }
};

/**
 * Delete blog
 */
export const deleteBlog = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    await prisma.blog.delete({ where: { id } });

    res.json({ success: true, message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({ error: 'Failed to delete blog' });
  }
};