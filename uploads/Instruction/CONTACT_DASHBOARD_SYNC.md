# Contact Dashboard Synchronization

## Overview
Both User (Candidate) and Employer dashboards now have synchronized contact and response functionality with consistent naming and presentation.

## Synchronized Features

### Both Dashboards Now Have:
1. **"Liên hệ" (Contact)** tab - For sending new messages to admin
2. **"Phản hồi" (Response)** tab - For viewing sent messages and admin responses
3. **Consistent Status Tracking**:
   - Unread (message sent, not yet viewed by admin)
   - Read (message viewed by admin)
   - Replied (message responded to by admin)

### Data Displayed in Response Tab:
- Message subject and content
- Timestamp of when message was sent
- Status indicator (Chờ phản hồi / Đã phản hồi)
- Admin response content (when available)
- Timestamp of admin response

## Implementation Details

### User Dashboard ([UserDashboard.tsx](file:///D:/CONNECT%20JOBS/khoango-main/client/pages/UserDashboard.tsx))
- Tab structure: Applications → Saved → Recommendations → Phản hồi → Liên hệ
- Response tab shows messages with admin replies
- Contact tab for sending new messages

### Employer Dashboard ([EmployerDashboard.tsx](file:///D:/CONNECT%20JOBS/khoango-main/client/pages/EmployerDashboard.tsx))
- Tab structure: Tin tuyển dụng → Hồ sơ ứng viên → Thống kê → Phản hồi → Liên hệ
- Response tab shows messages with admin replies
- Contact tab for sending new messages

## Backend Integration
Both dashboards use the same backend API endpoints:
- `POST /api/contact` - Send new message
- `GET /api/contact/user` - Retrieve user's messages with admin responses

## Data Flow
1. User sends message → Saved in database with "unread" status
2. Admin views message → Status changes to "read"
3. Admin replies → Status changes to "replied", response saved
4. User views response → Sees admin reply in "Phản hồi" tab

## Synchronization Benefits
- Consistent user experience across both roles
- Unified backend data model
- Same status tracking system
- Identical UI/UX patterns