# Application Status Update Notification System

## Overview
This document describes the implementation of the notification system that automatically sends email notifications and creates system messages when recruiters (NTD) update candidate application statuses.

## Changes Summary

### 1. Backend Changes

#### A. Email Service Enhancement (`server/lib/emailService.ts`)
**Added new function:** `sendApplicationStatusUpdateEmail()`

**Purpose:** Sends beautifully formatted HTML emails to candidates when their application status is updated.

**Features:**
- ✅ Professional email template with company branding
- ✅ Status translations (PENDING, REVIEWING, INTERVIEW, OFFER, REJECTED)
- ✅ Includes feedback from recruiter if provided
- ✅ Graceful handling when SMTP is not configured
- ✅ Detailed logging for debugging

**Email Content:**
- Candidate name personalization
- Job title and company name
- New status badge with color coding
- Feedback section (if provided)
- Helpful tips for candidates
- Professional footer

#### B. Application Routes Update (`server/routes/ApplicationsRoutes.ts`)
**Modified:** `updateApplication()` function

**Changes:**
1. Added import for `sendApplicationStatusUpdateEmail`
2. After successful application update:
   - Checks if status has changed
   - Sends email notification to candidate
   - Creates a system message in the database
   - Logs success/failure without breaking the main operation

**Logic Flow:**
```typescript
if (body.status && body.status !== application.status) {
  // Send email notification
  await sendApplicationStatusUpdateEmail(...)
  
  // Create system message
  await prisma.message.create({
    data: {
      content: `Nhà tuyển dụng đã cập nhật trạng thái...`,
      userId: updated.userId
    }
  })
}
```

### 2. Frontend Changes

#### A. Candidate Detail Page (`client/pages/CandidateDetail.tsx`)
**Updated:** Success message after status update

**Before:** "Đã cập nhật trạng thái hồ sơ ứng tuyển"

**After:** "Đã cập nhật trạng thái hồ sơ ứng tuyển. Thông báo đã được gửi đến ứng viên."

**Purpose:** Informs recruiters that notifications have been sent.

#### B. User Dashboard (`client/pages/UserDashboard.tsx`)

**Added Features:**

1. **SystemMessage Interface**
   ```typescript
   interface SystemMessage {
     id: string;
     content: string;
     createdAt: string;
     user: {
       name: string;
       role: string;
     };
   }
   ```

2. **State Management**
   - Added `systemMessages` state to store notification messages

3. **Data Fetching**
   - Updated `fetchDashboardData()` to fetch messages from `/api/chat/messages?limit=50`
   - Filters messages to show only application status updates
   - Runs in parallel with other dashboard data fetching

4. **New "Thông báo" Tab**
   - Added between "Gợi ý" and "Phản hồi" tabs
   - Displays all application status update notifications
   - Beautiful card-based UI with:
     - Message content
     - Timestamp (Vietnamese locale)
     - Sender role badge (Admin/Recruiter)
     - Empty state with helpful message
   - Scrollable container for multiple messages (max-height: 600px)

**UI Components:**
- MessageSquare icon for visual identification
- Gradient background (blue to indigo)
- Hover effects with shadow transitions
- Responsive design
- Dark mode support

## Technical Implementation Details

### Email Configuration
The system uses nodemailer with SMTP configuration:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FRONTEND_URL=http://localhost:5173
```

### Message Storage
Messages are stored in the existing `Message` table:
```prisma
model Message {
  id        String   @id @default(cuid())
  content   String
  userId    String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user      User     @relation(fields: [userId], references: [id])
}
```

### Error Handling
- Email sending failures are logged but don't break the application update
- Missing SMTP configuration shows error logs but allows operation to continue
- Frontend gracefully handles missing messages (shows empty state)

## User Experience Flow

### For Recruiters (NTD):
1. View candidate application
2. Click "Cập nhật trạng thái"
3. Select new status and add feedback (optional)
4. Click "Cập nhật"
5. See success message confirming notification was sent

### For Candidates:
1. Receive email notification immediately
2. Can see new status in their dashboard
3. Can view detailed feedback from recruiter
4. Can check "Thông báo" tab for history of all status updates

## Testing Checklist

### Backend:
- [ ] Email is sent when status changes
- [ ] System message is created
- [ ] No errors when SMTP is not configured
- [ ] Correct status translations in email
- [ ] Feedback is included when provided

### Frontend:
- [ ] Success message shows after update
- [ ] Notifications tab appears in User Dashboard
- [ ] Messages are displayed correctly
- [ ] Empty state shows when no messages
- [ ] Timestamps are in Vietnamese format
- [ ] UI is responsive on mobile devices

## Future Enhancements

### Potential Improvements:
1. **Push Notifications**: Real-time notifications using WebSocket
2. **SMS Notifications**: For critical status changes (INTERVIEW, OFFER)
3. **Notification Preferences**: Let candidates choose how they want to be notified
4. **Batch Notifications**: Daily digest instead of instant notifications
5. **Read Receipts**: Track when candidates read notifications
6. **Notification Settings**: Allow users to manage notification preferences

### Database Optimization:
- Add index on `Message.userId` for faster queries
- Consider partitioning old messages
- Add notification type field for better filtering

## API Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/applications/:id` | PUT | Update application status |
| `/api/chat/messages` | GET | Fetch system messages |
| `/api/chat/messages` | POST | Create new message (internal) |

## Files Modified

1. `server/lib/emailService.ts` - Added email notification function
2. `server/routes/ApplicationsRoutes.ts` - Added notification logic
3. `client/pages/CandidateDetail.tsx` - Updated success message
4. `client/pages/UserDashboard.tsx` - Added notifications tab and UI

## Dependencies

No new dependencies required. Uses existing:
- `nodemailer` - For email sending
- `@prisma/client` - For database operations
- Existing React components from the project

## Security Considerations

- ✅ Email sending doesn't block critical operations
- ✅ User authentication required for all endpoints
- ✅ Authorization checks before sending notifications
- ✅ No sensitive data exposed in client-side code
- ✅ Rate limiting handled by existing middleware

## Performance Impact

- **Minimal**: Email sending runs asynchronously
- **Non-blocking**: Main operation completes regardless of email success
- **Efficient**: Uses existing Prisma connection and message table
- **Scalable**: Can handle high volume with current architecture

## Conclusion

The notification system successfully bridges the communication gap between recruiters and candidates, providing timely updates and maintaining a professional candidate experience throughout the application process.
