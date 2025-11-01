import { Response, NextFunction } from 'express';

/**
 * Middleware to check if user is ADMIN
 * Must be used AFTER isAuthenticated middleware
 */
export function isAdmin(req: any, res: Response, next: NextFunction) {
  try {
    // Check if user exists (should be set by isAuthenticated middleware)
    const user = (req as any).user;
    
    if (!user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please login to access this resource'
      });
    }

    // Check if user role is ADMIN
    if (user.role !== 'ADMIN') {
      return res.status(403).json({ 
        error: 'Access denied',
        message: 'Admin privileges required to access this resource'
      });
    }

    // User is admin, proceed to next middleware/route
    next();
  } catch (error) {
    console.error('isAdmin middleware error:', error);
    res.status(500).json({ 
      error: 'Authorization check failed',
      message: 'An error occurred while checking permissions'
    });
  }
}

/**
 * Optional: Middleware to check if user is ADMIN or EMPLOYER
 * Useful for routes that allow both roles
 */
export function isAdminOrEmployer(req: any, res: Response, next: NextFunction) {
  try {
    const user = (req as any).user;
    
    if (!user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please login to access this resource'
      });
    }

    if (user.role !== 'ADMIN' && user.role !== 'EMPLOYER') {
      return res.status(403).json({ 
        error: 'Access denied',
        message: 'Admin or Employer privileges required'
      });
    }

    next();
  } catch (error) {
    console.error('isAdminOrEmployer middleware error:', error);
    res.status(500).json({ 
      error: 'Authorization check failed',
      message: 'An error occurred while checking permissions'
    });
  }
}

/**
 * Optional: Middleware to check specific roles
 * Usage: checkRole(['ADMIN', 'EMPLOYER'])
 */
export function checkRole(allowedRoles: string[]) {
  return (req: any, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;
      
      if (!user) {
        return res.status(401).json({ 
          error: 'Authentication required',
          message: 'Please login to access this resource'
        });
      }

      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({ 
          error: 'Access denied',
          message: `Only ${allowedRoles.join(' or ')} can access this resource`
        });
      }

      next();
    } catch (error) {
      console.error('checkRole middleware error:', error);
      res.status(500).json({ 
        error: 'Authorization check failed',
        message: 'An error occurred while checking permissions'
      });
    }
  };
}