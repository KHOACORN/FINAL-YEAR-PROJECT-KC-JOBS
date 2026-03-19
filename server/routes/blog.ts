import { Router } from 'express';
import * as blogController from '../controllers/blogController';
import { requireAuth } from '../middleware/auth';
import { Role } from '@prisma/client';

const router = Router();

// Public routes
/**
 * GET /api/blogs
 * Get all published blogs with pagination
 */
router.get('/', blogController.getAllBlogs);

/**
 * GET /api/blogs/:slug
 * Get single blog by slug
 */
router.get('/:slug', blogController.getBlogBySlug);

// Protected routes (admin only)
/**
 * GET /api/blogs/admin
 * Get all blogs for admin
 */
router.get('/admin', requireAuth, blogController.getAdminBlogs);

/**
 * GET /api/blogs/admin/:id
 * Get single blog by ID for admin
 */
router.get('/admin/:id', requireAuth, blogController.getAdminBlogById);

/**
 * POST /api/blogs
 * Create new blog
 */
router.post('/', requireAuth, blogController.createBlog);

/**
 * PUT /api/blogs/:id
 * Update blog
 */
router.put('/:id', requireAuth, blogController.updateBlog);

/**
 * DELETE /api/blogs/:id
 * Delete blog
 */
router.delete('/:id', requireAuth, blogController.deleteBlog);

export default router;