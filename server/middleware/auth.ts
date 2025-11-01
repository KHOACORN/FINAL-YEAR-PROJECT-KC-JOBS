import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient, Role } from '@prisma/client';
import { prisma } from '../lib/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * Middleware to verify JWT token and attach user to request
 */
export function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'No token provided' 
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: string;
      email: string;
      role: string;
    };

    // Attach user info to request
    (req as any).user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ 
        error: 'Invalid token',
        message: 'The provided token is invalid or expired' 
      });
    }
    
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ 
        error: 'Token expired',
        message: 'Your session has expired. Please login again' 
      });
    }

    console.error('Authentication error:', error);
    res.status(500).json({ 
      error: 'Authentication failed',
      message: 'An error occurred during authentication' 
    });
  }
}

/**
 * ALIAS: requireAuth (same as isAuthenticated)
 * For backward compatibility with existing code
 */
export const requireAuth = isAuthenticated;

/**
 * Middleware to check if user has specific roles
 * Usage: requireRole([Role.ADMIN, Role.EMPLOYER])
 */
export function requireRole(allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Access user property from req
      const user = (req as any).user;
      
      if (!user) {
        return res.status(401).json({ 
          error: 'Authentication required',
          message: 'Please login to access this resource'
        });
      }

      if (!allowedRoles.includes(user.role as Role)) {
        return res.status(403).json({ 
          error: 'Access denied',
          message: `Only ${allowedRoles.join(' or ')} can access this resource`
        });
      }
      
      next();
    } catch (error) {
      console.error('requireRole middleware error:', error);
      res.status(500).json({ 
        error: 'Authorization check failed',
        message: 'An error occurred while checking permissions'
      });
    }
  };
}

/**
 * Optional middleware - does not require authentication but attaches user if token is present
 */
export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as {
        userId: string;
        email: string;
        role: string;
      };

      (req as any).user = {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
      };
    } catch (error) {
      // Token invalid, but that's okay for optional auth
      console.log('Optional auth: Invalid token');
    }

    next();
  } catch (error) {
    console.error('Optional auth error:', error);
    next();
  }
}