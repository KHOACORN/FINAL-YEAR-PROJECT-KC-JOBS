# Quick Guide: Candidate Detail Page - Employer Features

## 🎯 How to Use (For Employers)

### 1️⃣ Access Candidate Profile
1. Go to **Employer Dashboard**
2. Click **"Hồ sơ ứng viên"** tab
3. Find an application and click **"Xem hồ sơ"**
4. You'll be taken to `/candidates/{candidateId}`

### 2️⃣ View Candidate Information

#### Left Sidebar Shows:
- 📸 **Profile Picture**
- 👤 **Name & Title**
- 📊 **Current Application Status**
- 📧 **Email Address**
- 📱 **Phone Number** (if provided)
- 🌐 **Social Links** (Website, LinkedIn, GitHub)

#### Main Content Has 3 Tabs:

**Tab 1: Tổng quan (Overview)**
- Bio/Introduction
- Work Experience
- Education
- Expected Salary
- Availability Date

**Tab 2: Hồ sơ ứng tuyển (Application)**
- Application Status
- Application Date
- Cover Letter
- Employer Feedback
- CV Download Button

**Tab 3: Kỹ năng (Skills)**
- All candidate skills
- Proficiency level (1-5 stars)
- Years of experience per skill

### 3️⃣ Contact Candidate

#### Send Email
1. Click **"Gửi email"** button
2. Your email client opens with candidate's email pre-filled
3. Write your message and send

#### Call Candidate
1. Click **"Gọi điện"** button (if phone available)
2. Your phone dialer opens
3. Call is initiated

### 4️⃣ Update Application Status

#### Steps:
1. Click **"Cập nhật trạng thái"** button
2. Dialog window opens
3. Select new status from dropdown:
   - **Chờ xét duyệt** (PENDING) - Initial state
   - **Đang xem xét** (REVIEWING) - Under review
   - **Phỏng vấn** (INTERVIEW) - Invited to interview
   - **Đã chấp nhận** (OFFER) - Job offer made
   - **Từ chối** (REJECTED) - Application rejected
4. *Optional:* Add feedback message for candidate
5. Click **"Cập nhật"** button
6. Status is saved and candidate can see it

#### Status Colors:
- 🟡 **PENDING** - Yellow
- 🔵 **REVIEWING** - Blue
- 🟣 **INTERVIEW** - Purple
- 🟢 **OFFER** - Green
- 🔴 **REJECTED** - Red

### 5️⃣ Download Candidate CV
1. Scroll to **"Hồ sơ ứng tuyển"** tab
2. Click **"Xem CV: {filename}"** button
3. CV opens in new tab or downloads

### 6️⃣ Handle Multiple Applications
If the same candidate applied to multiple positions:
- Top of page shows **application selector**
- Click any application card to switch views
- All candidate info remains the same
- Application-specific data changes (status, cover letter, etc.)

## ⚡ Quick Actions Summary

| Action | Button Location | What It Does |
|--------|----------------|--------------|
| **Send Email** | Left sidebar | Opens email client |
| **Call Phone** | Left sidebar | Initiates phone call |
| **Update Status** | Left sidebar | Opens status dialog |
| **Download CV** | Left sidebar + Application tab | Downloads resume |
| **View Application** | Application tab | See cover letter & feedback |
| **Check Skills** | Skills tab | View all technical skills |

## 🎨 Visual Indicators

### Application Status Badge
Located at top of left sidebar - color indicates current status

### Loading State
- ⏳ Spinner appears while loading candidate data
- Message: "Đang tải thông tin ứng viên..."

### Error State
- ❌ Red X icon if candidate not found
- "Không tìm thấy thông tin ứng viên"
- Back button to return to dashboard

### Success Notification
- ✅ Toast appears after status update
- "Đã cập nhật trạng thái hồ sơ ứng tuyển"

### Error Notification
- ⚠️ Toast appears if update fails
- Shows error message

## 🔄 Typical Workflow

```
1. Candidate applies for job
      ↓
2. Employer sees application in dashboard (PENDING)
      ↓
3. Employer clicks "Xem hồ sơ"
      ↓
4. Reviews candidate profile, skills, CV
      ↓
5. Updates status to REVIEWING
      ↓
6. Sends email to candidate for interview
      ↓
7. Updates status to INTERVIEW
      ↓
8. After interview:
   - Updates to OFFER (if hired)
   - Updates to REJECTED (if not hired)
   - Adds feedback explaining decision
```

## 💡 Pro Tips

1. **Always Add Feedback**: When changing status, add a note explaining why. Candidates appreciate transparency.

2. **Use Status Progression**: Follow the logical flow (PENDING → REVIEWING → INTERVIEW → OFFER/REJECTED)

3. **Check All Tabs**: Don't just read the bio - check skills and application details too

4. **Multiple Applications**: If you see the selector at top, this candidate is interested in multiple roles at your company

5. **CV First**: Always download and review the CV before making decisions

6. **Contact Directly**: Use email/phone buttons for quick communication rather than navigating to email client manually

## 🚨 Troubleshooting

**Problem**: "Không tìm thấy thông tin ứng viên"  
**Solution**: This candidate hasn't applied to any of your jobs yet

**Problem**: Status update doesn't save  
**Solution**: Make sure you have permission to manage this company's applications

**Problem**: Email button doesn't work  
**Solution**: Check that candidate has provided an email address

**Problem**: Phone button doesn't appear  
**Solution**: Candidate hasn't provided phone number in their profile

**Problem**: Can't download CV  
**Solution**: Candidate didn't upload a CV with their application

## 📱 Mobile Support

All features work on mobile devices:
- Tap buttons instead of click
- Dialogs adapt to small screens
- Email/phone buttons work with mobile apps
- Touch-friendly interface

---

## Need Help?

If you encounter any issues:
1. Check your internet connection
2. Refresh the page
3. Make sure you're logged in as EMPLOYER role
4. Verify you have access to this company's applications

**Remember**: This page shows REAL data from your database, not test/mock data! 🎉
