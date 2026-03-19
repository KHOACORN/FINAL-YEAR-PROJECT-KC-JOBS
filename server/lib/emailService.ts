import nodemailer from 'nodemailer';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Create transporter for sending emails
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASSWORD || '',
  },
});

// Verify transporter configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Email transporter configuration error:', error);
  } else {
    console.log('Email transporter is ready to send messages');
  }
});

/**
 * Send verification email to user
 */
export async function sendVerificationEmail(email: string, name: string, verificationCode: string) {
  try {
    // Check if SMTP is configured
    if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
      console.error('SMTP configuration missing. Cannot send verification email.');
      return { success: false, error: 'Email service not configured' };
    }

    const verificationLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?code=${verificationCode}&email=${encodeURIComponent(email)}`;

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject: 'Xác nhận địa chỉ email của bạn - Email Verification',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Chào mừng bạn đến với nền tảng của chúng tôi!</h2>
          <p>Xin chào <strong>${name}</strong>,</p>
          <p>Cảm ơn bạn đã đăng ký tài khoản. Vui lòng xác nhận địa chỉ email của bạn bằng cách nhấp vào nút bên dưới:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationLink}" 
               style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Xác nhận Email
            </a>
          </div>
          
          <p>Nếu nút trên không hoạt động, vui lòng sao chép và dán đường link sau vào trình duyệt:</p>
          <p style="word-break: break-all; background-color: #f3f4f6; padding: 10px; border-radius: 4px;">
            ${verificationLink}
          </p>
          
          <p>Mã xác nhận của bạn là: <strong>${verificationCode}</strong></p>
          
          <p>Lưu ý: Mã xác nhận này sẽ hết hạn sau 24 giờ.</p>
          
          <p>Nếu bạn không đăng ký tài khoản, vui lòng bỏ qua email này.</p>
          
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 14px;">
            Đây là email tự động, vui lòng không trả lời email này.<br>
            © ${new Date().getFullYear()} Nền tảng của chúng tôi. Tất cả quyền được bảo lưu.
          </p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Verification email sent:', info.messageId);

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending verification email:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Generate a random verification code
 */
export function generateVerificationCode(): string {
  return Math.random().toString(36).substring(2, 10).toUpperCase(); // 8 character uppercase code
}

/**
 * Verify email verification code
 */
export async function verifyEmailCode(email: string, code: string): Promise<{ success: boolean; message: string; userId?: string }> {
  try {
    console.log('🔍 [VERIFY EMAIL CODE] Input email:', email);
    console.log('🔍 [VERIFY EMAIL CODE] Input code:', code);
    
    const user = await prisma.user.findUnique({
      where: { email },
    });
    
    console.log('🔍 [VERIFY EMAIL CODE] User found:', !!user);
    if (user) {
      console.log('🔍 [VERIFY EMAIL CODE] User email in DB:', user.email);
      console.log('🔍 [VERIFY EMAIL CODE] Stored verification code:', user.verificationCode);
      console.log('🔍 [VERIFY EMAIL CODE] Is verified:', user.isVerified);
    }

    if (!user) {
      return { success: false, message: 'Người dùng không tồn tại' };
    }

    if (user.isVerified) {
      return { success: false, message: 'Email đã được xác nhận trước đó' };
    }

    // Normalize both codes to uppercase for comparison to handle case sensitivity issues
    if (user.verificationCode?.toUpperCase() !== code.toUpperCase()) {
      return { success: false, message: 'Mã xác nhận không chính xác' };
    }

    if (!user.verificationCodeExpires || user.verificationCodeExpires < new Date()) {
      return { success: false, message: 'Mã xác nhận đã hết hạn' };
    }

    // Update user to verified status
    await prisma.user.update({
      where: { email },
      data: {
        isVerified: true,
        verificationCode: null,
        verificationCodeExpires: null,
      },
    });

    return { success: true, message: 'Xác nhận email thành công', userId: user.id };
  } catch (error) {
    console.error('Error verifying email code:', error);
    return { success: false, message: 'Lỗi xác nhận email' };
  }
}

/**
 * Send application status update notification email to candidate
 */
export async function sendApplicationStatusUpdateEmail(
  candidateEmail: string,
  candidateName: string,
  jobTitle: string,
  companyName: string,
  newStatus: string,
  feedback?: string,
  interviewDate?: string
) {
  try {
    // Check if SMTP is configured
    if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
      console.error('SMTP configuration missing. Cannot send status update email.');
      return { success: false, error: 'Email service not configured' };
    }

    const statusTranslations: Record<string, string> = {
      'PENDING': 'Chờ xét duyệt',
      'REVIEWING': 'Đang xem xét',
      'INTERVIEW': 'Phỏng vấn',
      'OFFER': 'Đã chấp nhận',
      'REJECTED': 'Từ chối',
    };

    const statusText = statusTranslations[newStatus] || newStatus;

    // Format interview date if provided
    const formattedInterviewDate = interviewDate ? new Date(interviewDate).toLocaleString('vi-VN') : null;

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: candidateEmail,
      subject: `Cập nhật trạng thái hồ sơ ứng tuyển - ${jobTitle} tại ${companyName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #3b82f6;">Cập nhật trạng thái hồ sơ ứng tuyển</h2>
          <p>Xin chào <strong>${candidateName}</strong>,</p>
          
          <p>Chúng tôi muốn thông báo với bạn về việc cập nhật trạng thái hồ sơ ứng tuyển cho vị trí:</p>
          
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">${jobTitle}</h3>
            <p style="color: #6b7280; margin-bottom: 0;"><strong>Công ty:</strong> ${companyName}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <p style="font-size: 14px; color: #6b7280; margin-bottom: 10px;">Trạng thái mới của bạn:</p>
            <div style="display: inline-block; background-color: #3b82f6; color: white; padding: 12px 30px; border-radius: 8px; font-weight: bold; font-size: 16px;">
              ${statusText}
            </div>
          </div>
          
          ${feedback ? `
            <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <h4 style="margin-top: 0; color: #92400e;">Phản hồi từ nhà tuyển dụng:</h4>
              <p style="color: #333; line-height: 1.6;">${feedback.replace(/\n/g, '<br>')}</p>
            </div>
          ` : ''}
          
          ${formattedInterviewDate ? `
            <div style="background-color: #dbeafe; border-left: 4px solid #3b82f6; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <h4 style="margin-top: 0; color: #1e40af;">📅 Lịch hẹn phỏng vấn:</h4>
              <p style="color: #333; font-size: 16px; font-weight: bold;">${formattedInterviewDate}</p>
              <p style="color: #6b7280; font-size: 14px; margin-top: 10px;">Vui lòng chuẩn bị đầy đủ và đến đúng giờ. Nếu có bất kỳ thay đổi nào, chúng tôi sẽ thông báo sớm.</p>
            </div>
          ` : ''}
          
          <div style="background-color: #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px;">
              <strong>💡 Gợi ý:</strong> Bạn có thể đăng nhập vào tài khoản của mình để xem chi tiết hồ sơ và các cập nhật mới nhất từ nhà tuyển dụng.
            </p>
          </div>
          
          <p style="color: #6b7280; font-size: 14px;">
            Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ với chúng tôi qua email này.
          </p>
          
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 14px;">
            Chúc bạn một ngày tốt lành!<br>
            <strong>Đội ngũ tuyển dụng ${companyName}</strong>
          </p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('[EMAIL SENT] Application status update email sent:', info.messageId);
    console.log('[EMAIL DETAILS] To:', candidateEmail, '| Job:', jobTitle, '| Company:', companyName, '| Status:', newStatus, '| Interview:', formattedInterviewDate || 'No');

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending application status update email:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}