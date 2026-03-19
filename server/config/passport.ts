import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * Configure Passport.js with Google OAuth 2.0 strategy
 * Creates or updates user on successful Google authentication
 */
export function configurePassport() {
  // Google OAuth Strategy
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:8080/api/auth/google/callback',
        passReqToCallback: true, // Enable passing request to callback
        scope: ['profile', 'email'],
      },
      async (req, accessToken, refreshToken, profile, done) => {
        try {
          console.log('=== Google OAuth Callback ===');
          console.log('Profile:', profile);
          console.log('State (role) from req.query:', req.query.state);
          
          const email = profile.emails?.[0]?.value;
          const name = profile.displayName;
          const googleId = profile.id;
          const avatarUrl = profile.photos?.[0]?.value;
          
          // Get role from state parameter - handle both query and session state
          let role = req.query.state as string || 'CANDIDATE';
          console.log('Role extracted:', role);

          if (!email) {
            console.error('No email found in Google profile');
            return done(new Error('No email found in Google profile'));
          }

          // Find or create user
          let user = await prisma.user.findUnique({
            where: { email },
          });

          if (user) {
            console.log('Existing user found:', user.email, 'Role:', user.role);
            // User exists - update Google info if not set
            if (!user.googleId) {
              console.log('Linking Google account to existing user');
              user = await prisma.user.update({
                where: { id: user.id },
                data: {
                  googleId,
                  authProvider: 'google',
                  avatarUrl: avatarUrl || user.avatarUrl,
                },
              });
            } else {
              console.log('User already has Google ID linked');
            }
          } else {
            console.log('Creating new user with role:', role);
            // Create new user with the role from state parameter
            user = await prisma.user.create({
              data: {
                email,
                name,
                googleId,
                authProvider: 'google',
                avatarUrl,
                passwordHash: '', // Empty for Google OAuth users
                role: role as 'CANDIDATE' | 'EMPLOYER',
                isActive: true,
              },
            });
          }

          console.log('Authentication successful for user:', user.id);
          return done(null, user);
        } catch (error) {
          console.error('Google OAuth error:', error);
          return done(error as Error);
        }
      }
    )
  );

  // Serialize user for session
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
      });
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
}

export { passport };