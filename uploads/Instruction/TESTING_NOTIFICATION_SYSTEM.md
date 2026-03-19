# Testing Guide: Application Status Notification System

## Quick Test Procedure

### Prerequisites
1. Ensure you have:
   - A candidate account with applications
   - A recruiter/employer account
   - Access to the database
   - (Optional) SMTP configuration for email testing

### Test Scenario 1: Status Update with Email Notification

#### Steps:

1. **Login as Candidate**
   ```
   - Go to /auth
   - Login with candidate account
   - Apply for at least one job position
   ```

2. **Login as Recruiter**
   ```
   - Go to /auth
   - Login with employer/admin account
   - Navigate to Employer Dashboard
   - Find the candidate's application
   ```

3. **Update Application Status**
   ```
   - Click "Xem hồ sơ" on the application
   - Click "Cập nhật trạng thái" button
   - Select a new status (e.g., REVIEWING, INTERVIEW)
   - Add feedback (optional but recommended for testing)
   - Click "Cập nhật"
   ```

4. **Verify Success Message**
   ```
   Expected: "Đã cập nhật trạng thái hồ sơ ứng tuyển. Thông báo đã được gửi đến ứng viên."
   ```

5. **Check Database**
   ```sql
   -- Check if message was created
   SELECT * FROM Message 
   WHERE content LIKE '%trạng thái hồ sơ%' 
   ORDER BY createdAt DESC 
   LIMIT 1;
   ```

6. **Login as Candidate Again**
   ```
   - Go to User Dashboard (/user-dashboard)
   - Click on "Thông báo" tab
   - Verify the notification appears
   ```

7. **Check Application Status**
   ```
   - Click on "Ứng tuyển" tab
   - Select the application
   - Verify status has been updated
   - Check if feedback is displayed
   ```

8. **Email Verification** (if SMTP configured)
   ```
   - Check candidate's email inbox
   - Look for email with subject: "Cập nhật trạng thái hồ sơ ứng tuyển - [Job Title] tại [Company Name]"
   - Verify email contains:
     * Candidate name
     * Job title and company
     * New status badge
     * Feedback (if provided)
   ```

### Test Scenario 2: Multiple Status Updates

1. **Perform Multiple Updates**
   ```
   PENDING → REVIEWING → INTERVIEW → OFFER
   ```

2. **Verify Each Update Creates:**
   - ✅ Email sent (if SMTP configured)
   - ✅ System message created
   - ✅ Status updated in database
   - ✅ Feedback saved

3. **Check Notification History**
   ```
   - In User Dashboard → Thông báo tab
   - Should see all 4 notifications
   - Most recent should appear first (or based on API sorting)
   ```

### Test Scenario 3: Error Handling

1. **Test without SMTP Configuration**
   ```
   - Remove or comment out SMTP env variables
   - Update application status
   - Verify:
     * Status still updates successfully
     * No error shown to user
     * Console shows: "SMTP configuration missing..."
   ```

2. **Test with Invalid Status**
   ```
   - Try to update with invalid status value
   - Expected: Zod validation error
   - No email or message should be created
   ```

### Test Scenario 4: Different Status Values

Test each status transition:

| From | To | Expected Result |
|------|-----|-----------------|
| PENDING | REVIEWING | ✅ Email + Message |
| REVIEWING | INTERVIEW | ✅ Email + Message |
| INTERVIEW | OFFER | ✅ Email + Message |
| INTERVIEW | REJECTED | ✅ Email + Message |
| OFFER | REJECTED | ✅ Email + Message |

### Expected Results Checklist

#### Backend:
- [ ] Email function called when status changes
- [ ] Message created in database
- [ ] Logs show "[NOTIFICATION] Sending status update email..."
- [ ] Logs show "[EMAIL SENT]..." (if SMTP configured)
- [ ] No errors when SMTP not configured

#### Frontend - Candidate Detail:
- [ ] Success message mentions notification sent
- [ ] Dialog closes after successful update
- [ ] Status badge updates immediately
- [ ] Feedback displays correctly

#### Frontend - User Dashboard:
- [ ] "Thông báo" tab appears
- [ ] Messages load correctly
- [ ] Empty state shows when no messages
- [ ] Timestamps in Vietnamese format
- [ ] Sender role badge displays correctly
- [ ] UI is responsive

### Debug Commands

#### Check Messages in Database:
```sql
-- Get all application status update messages
SELECT 
  m.id,
  m.content,
  m.createdAt,
  u.name as candidateName,
  u.email as candidateEmail
FROM Message m
JOIN User u ON m.userId = u.id
WHERE m.content LIKE '%trạng thái hồ sơ%'
ORDER BY m.createdAt DESC;
```

#### Check Application Updates:
```sql
-- Get recent application updates
SELECT 
  a.id,
  a.status,
  a.feedback,
  a.updatedAt,
  u.name as candidateName,
  j.title as jobTitle,
  c.name as companyName
FROM Application a
JOIN User u ON a.userId = u.id
JOIN Job j ON a.jobId = j.id
JOIN Company c ON j.companyId = c.id
ORDER BY a.updatedAt DESC
LIMIT 10;
```

#### Check Email Logs:
```bash
# In server console, look for:
[NOTIFICATION] Sending status update email to candidate: ...
[EMAIL SENT] Application status update email sent: ...
[EMAIL DETAILS] To: ... | Job: ... | Company: ... | Status: ...
```

### Common Issues & Solutions

#### Issue 1: Email not sending
**Solution:** Check SMTP configuration in `.env`:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

#### Issue 2: Messages not appearing
**Solution:** 
1. Check if message creation code runs
2. Verify `/api/chat/messages` endpoint is accessible
3. Check browser console for API errors

#### Issue 3: Validation errors
**Solution:** Ensure status values match enum:
- PENDING
- REVIEWING
- INTERVIEW
- OFFER
- REJECTED

#### Issue 4: Tab not showing
**Solution:** 
1. Clear browser cache
2. Check React component mounted correctly
3. Verify state initialization

### Performance Testing

#### Load Test:
1. Update 100 applications in quick succession
2. Monitor:
   - Email sending queue
   - Database write performance
   - API response times

#### Expected Performance:
- Status update: < 200ms
- Email send (async): < 50ms
- Message creation: < 50ms
- Total operation: < 300ms

### Security Testing

#### Authorization Tests:
1. ✅ Only authenticated users can update applications
2. ✅ Recruiters can only update their company's applications
3. ✅ Candidates can only view their own messages
4. ✅ Admin can view all messages

#### Data Validation:
1. ✅ Status must be valid enum value
2. ✅ Feedback is sanitized (no XSS)
3. ✅ Email addresses are validated
4. ✅ Message length is limited (500 chars)

### Sign-off Criteria

The feature is ready for production when:
- [ ] All test scenarios pass
- [ ] Emails send successfully (with SMTP)
- [ ] Messages appear in dashboard
- [ ] No console errors
- [ ] UI is responsive on mobile
- [ ] Documentation is complete
- [ ] Code review approved
- [ ] Performance metrics met

### Rollback Plan

If issues occur:
1. Comment out notification code in `ApplicationsRoutes.ts`
2. Deploy previous version
3. Database messages can be safely deleted if needed

### Monitoring

After deployment, monitor:
- Email delivery rates
- Error logs for notification failures
- User feedback on notifications
- Database message growth rate
