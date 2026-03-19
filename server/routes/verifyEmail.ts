import { Request, Response } from 'express';
import { verifyEmailCode } from '../lib/emailService';

/**
 * Verify user email with the provided code
 * @route GET /api/verify-email
 * @access Public
 */
export async function getVerifyEmail(req: Request, res: Response) {
  try {
    const { code, email } = req.query;

    if (!code || typeof code !== 'string' || !email || typeof email !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: 'Mã xác nhận và email là bắt buộc' 
      });
    }

    console.log('🔍 [DEBUG] Raw email from query:', email);
    console.log('🔍 [DEBUG] Code from query:', code);

    // Decode URL-encoded email
    const decodedEmail = decodeURIComponent(email);
    
    console.log('🔍 [DEBUG] Decoded email:', decodedEmail);
    
    const result = await verifyEmailCode(decodedEmail, code);

    // Render HTML response directly instead of redirecting
    if (result.success) {
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Xác nhận email thành công</title>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f0f9ff; }
            .container { max-width: 500px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            .success { color: #10b981; font-size: 48px; margin-bottom: 20px; }
            h1 { color: #0f172a; margin-bottom: 15px; }
            p { color: #64748b; margin-bottom: 25px; }
            .btn { background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="success">✓</div>
            <h1>Xác nhận email thành công!</h1>
            <p>Email của bạn đã được xác nhận. Bây giờ bạn có thể đăng nhập vào hệ thống.</p>
            <a href="/auth" class="btn">Đăng nhập ngay</a>
          </div>
        </body>
        </html>
      `);
    } else {
      res.status(400).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Xác nhận email thất bại</title>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #fef2f2; }
            .container { max-width: 500px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            .error { color: #ef4444; font-size: 48px; margin-bottom: 20px; }
            h1 { color: #0f172a; margin-bottom: 15px; }
            p { color: #64748b; margin-bottom: 25px; }
            .btn { background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="error">✗</div>
            <h1>Xác nhận email thất bại</h1>
            <p>${result.message}</p>
            <a href="/auth" class="btn">Quay lại đăng nhập</a>
            <a href="/" class="btn" style="background: #6b7280;">Về trang chủ</a>
          </div>
        </body>
        </html>
      `);
    }
  } catch (error) {
    console.error('Error in verify email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi xác nhận email' 
    });
  }
}

/**
 * Verify user email with the provided code (POST version for API calls)
 * @route POST /api/verify-email
 * @access Public
 */
export async function postVerifyEmail(req: Request, res: Response) {
  try {
    const { code, email } = req.body;

    if (!code || !email) {
      return res.status(400).json({ 
        success: false, 
        message: 'Mã xác nhận và email là bắt buộc' 
      });
    }

    // Decode URL-encoded email if needed
    const decodedEmail = typeof email === 'string' ? decodeURIComponent(email) : email;
    
    const result = await verifyEmailCode(decodedEmail, code);

    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    console.error('Error in verify email:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi xác nhận email' 
    });
  }
}

/**
 * Resend verification email
 * @route POST /api/resend-verification
 * @access Public
 */
export async function postResendVerification(req: Request, res: Response) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email là bắt buộc' 
      });
    }

    // Decode URL-encoded email if needed
    const decodedEmail = typeof email === 'string' ? decodeURIComponent(email) : email;

    // Import here to avoid circular dependencies
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    
    const user = await prisma.user.findUnique({
      where: { email: decodedEmail },
    });

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'Người dùng không tồn tại' 
      });
    }

    if (user.isVerified) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email đã được xác nhận trước đó' 
      });
    }

    // Generate new verification code
    const { generateVerificationCode, sendVerificationEmail } = await import('../lib/emailService');
    const verificationCode = generateVerificationCode();
    const verificationCodeExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Update user with new verification code
    await prisma.user.update({
      where: { email: decodedEmail },
      data: {
        verificationCode,
        verificationCodeExpires,
      },
    });

    // Send verification email
    const emailResult = await sendVerificationEmail(decodedEmail, user.name, verificationCode);

    if (emailResult.success) {
      res.status(200).json({ 
        success: true, 
        message: 'Email xác nhận đã được gửi lại' 
      });
    } else {
      res.status(500).json({ 
        success: false, 
        message: 'Gửi email xác nhận thất bại' 
      });
    }
  } catch (error) {
    console.error('Error in resend verification:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi gửi lại email xác nhận' 
    });
  }
}