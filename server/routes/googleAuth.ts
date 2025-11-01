import { Router } from 'express';
import { passport } from '../config/passport';
import jwt from 'jsonwebtoken';

/**
 * Google OAuth authentication routes
 * Handles OAuth flow and JWT token generation
 */
const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:8080';

// @route   GET /api/auth/google
// @desc    Initiate Google OAuth
// @access  Public
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
  })
);

// @route   GET /api/auth/google/callback
// @desc    Google OAuth callback
// @access  Public
router.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: '/auth?error=google_auth_failed',
  }),
  (req, res) => {
    try {
      const user = req.user as any;

      if (!user) {
        return res.redirect(`${CLIENT_URL}/auth?error=no_user`);
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: user.id,
          email: user.email,
          role: user.role,
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Redirect to frontend with token
      // Frontend will extract token from URL and store it
      res.redirect(`${CLIENT_URL}/auth/callback?token=${token}`);
    } catch (error) {
      console.error('Google OAuth callback error:', error);
      res.redirect(`${CLIENT_URL}/auth?error=callback_failed`);
    }
  }
);

export default router;
