import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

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
  role: z.enum(['CANDIDATE', 'EMPLOYER']).default('CANDIDATE'),
  phone: z.string().optional(),
  companyId: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
  role: z.enum(['CANDIDATE', 'EMPLOYER']).optional(), // Optional: validate nếu frontend gửi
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

    // Create user
    const user = await prisma.user.create({
      data: {
        email: body.email,
        name: body.name,
        passwordHash,
        role: body.role,
        phone: body.phone,
        // companyId is handled through UserCompany relation now
        // We'll create the relation after user creation if needed
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        // companyId is handled through UserCompany relation now
        createdAt: true,
      },
    });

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

    res.status(201).json({
      message: 'User registered successfully',
      user,
      token,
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