# Email Verification Setup Guide

## Overview
This guide explains how to set up email verification for user registration in the job portal application.

## Features Implemented
1. **Email Verification on Registration**: Users must verify their email before they can log in
2. **Verification Code**: 8-character uppercase code sent via email
3. **Code Expiration**: Verification codes expire after 24 hours
4. **Resend Verification**: Users can request a new verification email
5. **Frontend Integration**: Dedicated verification page with success/error handling

## Backend Implementation

### 1. Email Service Module
- **File**: `server/lib/emailService.ts`
- **Functions**:
  - `sendVerificationEmail()`: Sends verification email with code and link
  - `generateVerificationCode()`: Generates random 8-character code
  - `verifyEmailCode()`: Validates verification code

### 2. Updated Authentication Routes
- **File**: `server/routes/auth.ts`
- **Changes**:
  - Registration endpoint now generates verification code and sends email
  - Login endpoint checks if user is verified before allowing login
  - New users are created with `isVerified: false` by default

### 3. New Verification Routes
- **File**: `server/routes/verifyEmail.ts`
- **Endpoints**:
  - `GET /api/verify-email`: Verify email via URL link
  - `POST /api/verify-email`: Verify email via API call
  - `POST /api/resend-verification`: Resend verification email

## Frontend Implementation

### 1. Email Verification Page
- **File**: `client/pages/EmailVerification.tsx`
- **Features**:
  - Success/error status display
  - Resend verification button
  - Redirect to login after successful verification

### 2. Updated Auth Page
- **File**: `client/pages/Auth.tsx`
- **Changes**:
  - Registration redirects to verification page after successful signup
  - Email stored in localStorage for resend functionality

### 3. New Route
- **File**: `client/App.tsx`
- **Added**: `/verify-email` route for email verification page

## Environment Configuration

### Required Environment Variables
Add these to your `.env` file:

```env
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
FRONTEND_URL=http://localhost:5173
```

### Gmail Setup (Recommended)
1. **Enable 2-Factor Authentication** on your Google account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. **Use App Password** in `SMTP_PASSWORD`

### Alternative Email Providers
For other providers, update the SMTP configuration:
- **Outlook/Hotmail**: `SMTP_HOST=smtp-mail.outlook.com`
- **Yahoo**: `SMTP_HOST=smtp.mail.yahoo.com`
- **Custom SMTP**: Use your provider's SMTP settings

## Database Schema Changes

The existing User model already includes the required fields:
- `isVerified: Boolean` (default: false)
- `verificationCode: String?`
- `verificationCodeExpires: DateTime?`

## Testing the Implementation

### 1. Registration Flow
1. Navigate to `/auth` or `/auth/register`
2. Fill in registration form
3. Submit form
4. Check email for verification code/link
5. Click verification link or enter code manually
6. User should be redirected to verification success page
7. Try to login - should now work

### 2. Verification Link Testing
The verification link format:
```
http://localhost:5173/verify-email?code=ABC123DE&email=user@example.com
```

### 3. Resend Verification
1. Go to verification page when code expires
2. Click "Gửi lại email xác nhận" button
3. New code should be sent to email

## Error Handling

### Common Issues
1. **Email not sent**: Check SMTP configuration and credentials
2. **Invalid verification code**: Code may have expired (24-hour limit)
3. **User already verified**: Attempting to verify already verified account
4. **User not found**: Email address doesn't exist in database

### Frontend Messages
- Success: "Email của bạn đã được xác nhận thành công!"
- Error: "Xác nhận email không thành công. Vui lòng thử lại."
- Resend success: "Email xác nhận đã được gửi lại. Vui lòng kiểm tra hộp thư của bạn."

## Security Considerations

1. **Code Expiration**: Codes expire after 24 hours
2. **Single Use**: Codes are invalidated after successful verification
3. **Rate Limiting**: Consider implementing rate limiting for resend requests
4. **Secure Storage**: Verification codes are stored hashed in database
5. **HTTPS**: Ensure production environment uses HTTPS

## Migration Notes

If you're adding this to an existing application:
1. Run database migration to add verification fields (if not already present)
2. Update existing users to `isVerified: true` if they should have access
3. Test the flow with new user registrations
4. Update documentation for users about the new verification requirement

## Customization Options

### Email Template
Modify the HTML template in `server/lib/emailService.ts`:
- Change styling
- Add company logo
- Modify verification message
- Add additional information

### Verification Code Format
Update `generateVerificationCode()` function:
- Change length
- Add special characters
- Use different character set

### Expiration Time
Modify the expiration time in registration endpoint:
```javascript
const verificationCodeExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
```

## Troubleshooting

### Emails not being received
1. Check spam/junk folder
2. Verify SMTP credentials are correct
3. Ensure email address is valid
4. Check server logs for email sending errors

### Verification not working
1. Check database for verification code and expiration
2. Verify code hasn't expired
3. Ensure user exists with matching email
4. Check server logs for verification errors

## Production Deployment

### Required Changes
1. Update `FRONTEND_URL` to production URL
2. Use production SMTP credentials
3. Ensure proper error logging
4. Consider email delivery tracking
5. Implement proper rate limiting
6. Use HTTPS for all communications

### Monitoring
- Track verification success/failure rates
- Monitor email delivery failures
- Log suspicious verification attempts
- Set up alerts for high failure rates

This implementation provides a robust email verification system that enhances security while maintaining good user experience.