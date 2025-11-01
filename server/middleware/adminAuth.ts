import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import * as bcrypt from 'bcrypt';
import { prisma } from '../lib/prisma';

// Interface cho Admin User
interface AdminUser {
  id: string;
  email: string;
  role: 'ADMIN';
}

// Extend Request interface
declare global {
  namespace Express {
    interface Request {
      admin?: AdminUser;
    }
  }
}

// Middleware để verify admin JWT token
export const requireAdminAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Admin access token required' });
    }

    const token = authHeader.substring(7);
    const secret = process.env.JWT_SECRET || 'your-secret-key';
    
    const decoded = jwt.verify(token, secret) as any;
    
    // Verify admin user exists and is active
    const admin = await prisma.user.findUnique({
      where: { 
        id: decoded.userId,
        role: 'ADMIN'
      },
      select: { id: true, email: true, role: true }
    });

    if (!admin) {
      return res.status(403).json({ error: 'Admin access denied' });
    }

    req.admin = admin as AdminUser;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid admin token' });
  }
};

// Admin login endpoint
export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Find admin user
    const admin = await prisma.user.findUnique({
      where: { 
        email,
        role: 'ADMIN'
      }
    });

    if (!admin) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    // Generate JWT token
    const secret = process.env.JWT_SECRET || 'your-secret-key';
    const token = jwt.sign(
      { 
        userId: admin.id, 
        email: admin.email, 
        role: 'ADMIN' 
      },
      secret,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin logout endpoint
export const adminLogout = async (req: Request, res: Response) => {
  // In a real app, you might want to blacklist the token
  res.json({ success: true, message: 'Admin logged out successfully' });
};

// Get admin profile
export const getAdminProfile = async (req: Request, res: Response) => {
  try {
    const admin = await prisma.user.findUnique({
      where: { id: req.admin!.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        createdAt: true
      }
    });

    res.json({ success: true, admin });
  } catch (error) {
    console.error('Get admin profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Export all admin auth functions
export const adminAuthExports = {
  requireAdminAuth,
  adminLogin,
  adminLogout,
  getAdminProfile
};