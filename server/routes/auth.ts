import { Request, Response } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { sendVerificationEmail, generateVerificationCode } from '../lib/emailService';

/**
 * Authentication routes for local (email/password) login
 * Google OAuth is handled in googleAuth.ts
 */
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.nativeEnum(Role).default('CANDIDATE'),
  phone: z.string().optional(),
  companyId: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  password: z.string().optional(),
  role: z.nativeEnum(Role).optional(), // Optional: validate nếu frontend gửi
});

/**
 * Register new user with email and password
 * @route POST /api/auth/register
 * @access Public
 */
export async function postRegister(req: Request, res: Response) {
  try {
    console.log('Register request body:', req.body);
    const body = registerSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(body.password, 10);

    // Generate verification code and expiration
    const verificationCode = generateVerificationCode();
    const verificationCodeExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create user
    const user = await prisma.user.create({
      data: {
        email: body.email,
        name: body.name,
        passwordHash,
        role: body.role as Role,
        phone: body.phone,
        isVerified: false, // Set to false initially
        verificationCode,
        verificationCodeExpires,
        // companyId is handled through UserCompany relation now
        // We'll create the relation after user creation if needed
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        isVerified: true,
        // companyId is handled through UserCompany relation now
        createdAt: true,
      },
    });

    // Send verification email
    try {
      const emailResult = await sendVerificationEmail(user.email, user.name, verificationCode);
      if (!emailResult.success) {
        console.warn('Failed to send verification email:', emailResult.error);
      }
    } catch (emailError) {
      console.error('Error sending verification email:', emailError);
    }

    res.status(201).json({
      message: 'User registered successfully. Please check your email to verify your account.',
      user,
      // Don't send token yet - user needs to verify email first
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.errors 
      });
    }
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
}

/**
 * Login user with email and password
 * @route POST /api/auth/login
 * @access Public
 */
export async function postLogin(req: Request, res: Response) {
  try {
    console.log('Login request body:', req.body);
    const body = loginSchema.parse(req.body);
    console.log('Body parsed successfully:', body);

    // Special handling for GUEST role - create temporary guest user
    if (body.role === ('GUEST' as Role)) {
      return await handleGuestLogin(body, res);
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: body.email },
      // include user companies relation
    });

    if (!user) {
      console.log('User not found for email:', body.email);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    console.log('Found user:', user);

    // Check if user is Google OAuth user (no password)
    if (!user.passwordHash) {
      console.log('User is Google OAuth user, no password hash');
      return res.status(401).json({ 
        error: 'This account uses Google login. Please sign in with Google.' 
      });
    }

    // Verify password
    console.log('Comparing password for user:', user.email);
    const isValidPassword = await bcrypt.compare(body.password, user.passwordHash);
    console.log('Password valid:', isValidPassword);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check if user is verified
    if (!user.isVerified) {
      return res.status(401).json({ 
        error: 'Email chưa được xác nhận. Vui lòng kiểm tra email và xác nhận tài khoản trước khi đăng nhập.',
        needsVerification: true
      });
    }

    // Validate role nếu frontend gửi (optional check)
    // ADMIN được phép login với bất kỳ role nào
    if (body.role && user.role !== body.role && user.role !== 'ADMIN') {
      return res.status(403).json({ 
        error: `Tài khoản này là ${user.role === 'CANDIDATE' ? 'Ứng viên' : 'Nhà tuyển dụng'}. Vui lòng chọn đúng vai trò.`,
        expectedRole: user.role,
        providedRole: body.role
      });
    }

    // Generate JWT token
    console.log('Generating JWT token for user:', user.id);
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('Generated token for user:', user.id);

    // Remove password from response
    const { passwordHash, ...userWithoutPassword } = user;

    res.json({
      message: 'Login successful',
      user: userWithoutPassword,
      token,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.log('Zod validation error:', error.errors);
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.errors 
      });
    }
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
}

/**
 * Handle guest login - create temporary guest user
 */
async function handleGuestLogin(body: any, res: Response) {
  try {
    // Create a unique guest email using timestamp
    const timestamp = Date.now();
    const guestEmail = `guest_${timestamp}@guest.local`;
    const guestName = `Guest User ${timestamp.toString().slice(-6)}`;

    // Create guest user
    const guestUser = await prisma.user.create({
      data: {
        email: guestEmail,
        name: guestName,
        passwordHash: '', // No password for guests
        role: 'GUEST' as Role,
        isVerified: true, // Auto-verify guest users
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    // Generate JWT token for guest (shorter expiration - 24 hours)
    const token = jwt.sign(
      {
        userId: guestUser.id,
        email: guestUser.email,
        role: guestUser.role,
      },
      JWT_SECRET,
      { expiresIn: '24h' } // Guests have shorter session
    );

    console.log('Guest user created:', guestUser.id);

    res.json({
      message: 'Guest login successful',
      user: guestUser,
      token,
    });
  } catch (error) {
    console.error('Guest login error:', error);
    res.status(500).json({ error: 'Guest login failed' });
  }
}