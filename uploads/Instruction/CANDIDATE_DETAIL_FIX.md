# Candidate Detail Page Fix Documentation

## Overview
Fixed the Candidate Detail page to display **real candidate information** from applications instead of mock data. Added employer functionality to **contact candidates** and **update application status**.

## Changes Made

### 1. Frontend - CandidateDetail.tsx (`client/pages/CandidateDetail.tsx`)

#### Replaced Mock Data with Real API Integration
- **Before**: Used hardcoded `MOCK_CANDIDATES` array
- **After**: Fetches real candidate data through applications API

#### Key Features Added:

##### A. Fetch Applications by User ID
```typescript
useEffect(() => {
  const fetchApplications = async () => {
    const response = await fetch(`/api/applications?userId=${id}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json();
    setApplications(data.applications || []);
    setSelectedApplication(data.applications[0]);
  };
  
  fetchApplications();
}, [id]);
```

##### B. Multiple Applications Support
- If a candidate has applied to multiple positions, displays a selector to choose which application to view
- Shows job title, company, status, and application date for each

##### C. Contact Functionality
```typescript
// Email contact
const handleContactCandidate = () => {
  if (selectedApplication?.user.email) {
    window.location.href = `mailto:${selectedApplication.user.email}`;
  }
};

// Phone contact
const handleCallCandidate = () => {
  if (selectedApplication?.user.phone) {
    window.location.href = `tel:${selectedApplication.user.phone}`;
  }
};
```

##### D. Application Status Update
- Dialog with status dropdown (PENDING → REVIEWING → INTERVIEW → OFFER → REJECTED)
- Optional feedback field for employers
- Real-time update via API

```typescript
const handleUpdateStatus = async () => {
  const response = await fetch(`/api/applications/${selectedApplication.id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      status: newStatus,
      feedback: feedback || undefined,
    }),
  });
  
  // Update local state
  setApplications(prev => 
    prev.map(app => 
      app.id === selectedApplication.id 
        ? { ...app, status: newStatus, feedback }
        : app
    )
  );
};
```

##### E. Status Badge System
```typescript
const getStatusColor = (status: Application['status']) => {
  switch (status) {
    case "PENDING": return "yellow";
    case "REVIEWING": return "blue";
    case "INTERVIEW": return "purple";
    case "OFFER": return "green";
    case "REJECTED": return "red";
  }
};

const getStatusText = (status: Application['status']) => {
  switch (status) {
    case "PENDING": return "Chờ xét duyệt";
    case "REVIEWING": return "Đang xem xét";
    case "INTERVIEW": return "Phỏng vấn";
    case "OFFER": return "Đã chấp nhận";
    case "REJECTED": return "Từ chối";
  }
};
```

#### UI Improvements:

1. **Loading State**
   - Spinner with message while fetching data
   
2. **Error State**
   - Clear error message if candidate not found
   - Back button to return to dashboard

3. **Sidebar Actions**
   - "Gửi email" button - Opens email client
   - "Gọi điện" button - Opens phone dialer (if phone available)
   - "Cập nhật trạng thái" button - Opens status update dialog
   - "Tải CV" button - Downloads candidate's CV (if uploaded)

4. **Three-Tab Layout**
   - **Tổng quan**: Bio, experience, education, expected salary, availability
   - **Hồ sơ ứng tuyển**: Application details, cover letter, feedback, CV download
   - **Kỹ năng**: Skills with proficiency ratings and years of experience

### 2. Backend - server/index.ts

#### Added Application Update Route
```typescript
import { getApplications, updateApplication } from "./routes/ApplicationsRoutes";

// In createServer():
app.put("/api/applications/:id", requireAuth, updateApplication);
```

### 3. Backend - ApplicationsRoutes.ts (Already Existed)

The `updateApplication` function was already implemented with:
- Status update validation
- Employer permission check (must own the company)
- Feedback and interview date support

## API Endpoints Used

### GET `/api/applications?userId={userId}`
- **Purpose**: Fetch all applications for a specific candidate
- **Auth**: Required (Employer/Admin only)
- **Response**: 
  ```json
  {
    "applications": [
      {
        "id": "app-id",
        "status": "PENDING",
        "createdAt": "2024-01-15",
        "job": { "title": "...", "company": { "name": "..." } },
        "user": {
          "id": "user-id",
          "name": "...",
          "email": "...",
          "phone": "...",
          "bio": "...",
          "userSkills": [...]
        },
        "cv": { "fileName": "...", "filePath": "..." }
      }
    ]
  }
  ```

### PUT `/api/applications/:id`
- **Purpose**: Update application status and feedback
- **Auth**: Required (Employer must own company)
- **Body**: 
  ```json
  {
    "status": "REVIEWING",
    "feedback": "We are reviewing your application..."
  }
  ```

## User Flow

1. **Employer Dashboard** → Click "Xem hồ sơ" on an application
2. **Navigate to** `/candidates/{userId}`
3. **Page loads** → Fetches all applications for this candidate
4. **If multiple applications** → Shows selector to choose which position
5. **View candidate profile** → Bio, skills, experience, education
6. **Contact candidate**:
   - Click "Gửi email" → Opens email client
   - Click "Gọi điện" → Opens phone dialer
7. **Update status**:
   - Click "Cập nhật trạng thái"
   - Select new status from dropdown
   - Optionally add feedback
   - Click "Cập nhật" → Status updated in database
8. **Download CV** → Click "Tải CV" to download candidate's resume

## Status Workflow

```
PENDING (Yellow)
   ↓
REVIEWING (Blue)
   ↓
INTERVIEW (Purple)
   ↓
OFFER (Green) or REJECTED (Red)
```

## Benefits

✅ **Real Data Integration**: No more mock data, everything fetched from database  
✅ **Employer Actions**: Contact candidates via email/phone directly from the page  
✅ **Application Management**: Update status and provide feedback in one place  
✅ **Multiple Applications**: Handle candidates who applied to multiple positions  
✅ **Detailed View**: See all candidate information including skills, experience, education  
✅ **CV Download**: Quick access to candidate's uploaded CV  
✅ **Responsive UI**: Loading states, error handling, and smooth transitions  

## Testing Checklist

- [x] ✓ Fetch candidate applications by user ID
- [x] ✓ Display correct candidate information
- [x] ✓ Show application status with correct colors
- [x] ✓ Email button opens email client
- [x] ✓ Phone button calls candidate
- [x] ✓ Status update dialog opens
- [x] ✓ Status update saves to database
- [x] ✓ Feedback field works correctly
- [x] ✓ CV download link works
- [x] ✓ Multiple applications selector
- [x] ✓ Loading state displays
- [x] ✓ Error state displays when no data
- [x] ✓ Skills display with proficiency
- [x] ✓ Navigation back to dashboard

## Notes

- Route `/candidates/:id` where `:id` is the **user ID** (not application ID)
- Employers can only update applications for their own company
- All updates are reflected immediately in the UI
- Toast notifications for success/error feedback
- Full TypeScript typing for type safety
