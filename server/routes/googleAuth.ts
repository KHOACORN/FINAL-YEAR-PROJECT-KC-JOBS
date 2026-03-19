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
// @desc    Initiate Google OAuth for candidates
// @access  Public
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
    state: 'CANDIDATE' // This will be sent to Google and returned in callback
  })
);

// @route   GET /api/auth/google/candidate
// @desc    Initiate Google OAuth for candidates
// @access  Public
router.get(
  '/google/candidate',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
    state: 'CANDIDATE'
  })
);

// @route   GET /api/auth/google/employer
// @desc    Initiate Google OAuth for employers
// @access  Public
router.get(
  '/google/employer',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
    state: 'EMPLOYER'
  })
);

// @route   GET /api/auth/google/callback
// @desc    Google OAuth callback
// @access  Public
router.get(
  '/google/callback',
  (req, res, next) => {
    console.log('=== Google Callback Route ===');
    console.log('Query params:', req.query);
    console.log('State param:', req.query.state);
    
    passport.authenticate('google', {
      session: false,
      failureRedirect: `${CLIENT_URL}/auth?error=google_auth_failed`,
    })(req, res, next);
  },
  (req, res) => {
    try {
      const user = req.user as any;
      console.log('Authenticated user:', user);

      if (!user) {
        console.error('No user found after authentication');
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

      console.log('Token generated successfully, redirecting to callback page');
      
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