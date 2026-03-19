# Debug Guide: Messages Not Appearing in Dashboard

## Problem Identified
**Database check shows: 0 messages**

This means notifications are NOT being created in the database.

## Root Cause Analysis

### Current Status:
✅ Code is correctly written in `ApplicationsRoutes.ts`
✅ Notification logic checks for both status changes AND feedback updates
✅ Message creation code is present
❌ **BUT** no messages exist in database

### Most Likely Causes:

1. **Server Not Restarted** ❌
   - Updated code is not running
   - Server still using old compiled code
   
2. **No Test Updates Performed** ❌
   - No application status updates made after deploying fix
   - Need to perform a fresh update to trigger notification

3. **Condition Not Met** ❌
   - `statusChanged || feedbackUpdated` evaluates to false
   - Means neither status nor feedback actually changed

## Step-by-Step Solution

### Step 1: RESTART Server (CRITICAL!)

```bash
# Stop current server (Ctrl+C)

# Clear build cache
rm -rf dist/

# Rebuild
npm run build

# Start server
npm start
```

**Look for these logs on startup:**
```
✓ Compiled successfully
Server running on port 8080
Email transporter is ready to send messages
```

### Step 2: Perform a Test Update

#### Option A: As Recruiter/Employer

1. Login as recruiter
2. Go to Employer Dashboard
3. Find an application
4. Click "Xem hồ sơ"
5. Click "Cập nhật trạng thái"
6. **Change status** (e.g., PENDING → REVIEWING)
7. **Add feedback**: "Test notification system"
8. Click "Cập nhật"

#### Option B: As Admin

1. Login as admin
2. Go to Admin Dashboard
3. Find applications
4. Update status or add feedback
5. Save changes

### Step 3: Check Server Logs

**Immediately after update, look for:**

```
[NOTIFICATION] Sending status update notification to candidate: candidate@email.com
[NOTIFICATION] Status changed: true Feedback updated: true
[EMAIL SENT] Application status update email sent: <message-id>
[NOTIFICATION] Creating system message with content: Nhà tuyển dụng đã cập nhật...
[NOTIFICATION] Message created successfully: <message-id>
[NOTIFICATION] Email and message sent successfully
```

**If you see:**
- ✅ All above logs → Notification working!
- ⚠️ "[NOTIFICATION] No notification sent" → No changes detected
- ❌ No notification logs at all → Code not executing

### Step 4: Verify Database

Run the check script again:

```bash
node check-messages.mjs
```

**Expected output:**
```
📊 Checking recent messages in database...

Found 1 messages

✅ Messages found. Showing details:

1. [DD/MM/YYYY HH:mm:ss]
   User: Candidate Name (candidate@email.com)
   Content: Nhà tuyển dụng đã cập nhật trạng thái...
   ID: <message-id>
```

### Step 5: Check Frontend

1. Login as the **candidate** who received the update
2. Go to User Dashboard (`/user-dashboard`)
3. Click "**Thông báo**" tab

**Expected:**
- ✅ Message appears with content from NTD
- ✅ Shows timestamp
- ✅ Shows sender role badge

## Common Issues & Solutions

### Issue 1: Still 0 Messages After Restart

**Cause:** Updates happening through different endpoint or old code cached

**Solution:**
```bash
# Full clean and rebuild
rm -rf node_modules/.vite
rm -rf dist/
npm install
npm run build
npm start
```

### Issue 2: Logs Show "No notification sent"

**Cause:** No actual change in status or feedback

**Debug:**
```typescript
// Add more detailed logging before the condition
console.log('BEFORE CHECK:');
console.log('  body.status:', body.status);
console.log('  application.status:', application.status);
console.log('  body.feedback:', body.feedback);
console.log('  Are they different?', body.status !== application.status);
```

**Fix:** Ensure you're actually changing something:
- Change status to DIFFERENT value
- Add NEW feedback (not same as existing)

### Issue 3: 401 Errors When Fetching Messages

**Cause:** Authentication header missing or token expired

**Solution:**
```javascript
// In browser console
console.log('Token:', localStorage.getItem('token'));
// If null or expired, login again
```

### Issue 4: Messages Created But Wrong User

**Cause:** userId mismatch

**Debug Query:**
```sql
SELECT 
  m.id,
  m.content,
  m.userId,
  u.name as candidateName
FROM Message m
JOIN User u ON m.userId = u.id
ORDER BY m.createdAt DESC
LIMIT 10;
```

Check if `m.userId` matches the candidate's user ID.

## Verification Checklist

After performing test update:

- [ ] Server restarted with fresh build
- [ ] Application status/feedback updated
- [ ] Server logs show `[NOTIFICATION] Sending status update...`
- [ ] Server logs show `[NOTIFICATION] Message created successfully...`
- [ ] `node check-messages.mjs` shows messages in database
- [ ] Candidate can see messages in dashboard
- [ ] No 401 errors in browser console
- [ ] Message content is correct Vietnamese text

## Quick Test Script

Create this file to test the API directly:

**File:** `test-notification.cjs`
```javascript
const fetch = require('node-fetch');

async function testNotification() {
  const token = 'YOUR_JWT_TOKEN_HERE'; // Get from browser localStorage
  const applicationId = 'APPLICATION_ID_HERE'; // Get from database
  
  try {
    const response = await fetch(`http://localhost:8080/api/applications/${applicationId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        status: 'REVIEWING',
        feedback: 'Test notification - please ignore'
      })
    });
    
    const result = await response.json();
    console.log('Update result:', result);
  } catch (error) {
    console.error('Error:', error);
  }
}

testNotification();
```

## Database Inspection Queries

### Check Recent Messages:
```sql
SELECT 
  m.id,
  m.content,
  m.createdAt,
  m.userId,
  u.name as candidateName,
  u.email as candidateEmail
FROM Message m
JOIN User u ON m.userId = u.id
ORDER BY m.createdAt DESC
LIMIT 20;
```

### Check Applications With Feedback:
```sql
SELECT 
  a.id,
  a.status,
  a.feedback,
  a.updatedAt,
  u.name as candidateName,
  j.title as jobTitle
FROM Application a
JOIN User u ON a.userId = u.id
JOIN Job j ON a.jobId = j.id
WHERE a.feedback IS NOT NULL AND a.feedback != ''
ORDER BY a.updatedAt DESC
LIMIT 10;
```

### Count Messages Per User:
```sql
SELECT 
  u.name,
  u.email,
  COUNT(m.id) as messageCount
FROM User u
LEFT JOIN Message m ON u.id = m.userId
GROUP BY u.id, u.name, u.email
ORDER BY messageCount DESC;
```

## Expected Message Flow

```
1. Recruiter updates application
   ↓
2. Backend receives PUT /api/applications/:id
   ↓
3. Checks if statusChanged OR feedbackUpdated
   ↓
4. Creates email (if SMTP configured)
   ↓
5. Creates message in database
   ↓
6. Candidate dashboard polls /api/chat/messages
   ↓
7. Message appears in "Thông báo" tab
```

## Success Criteria

The fix is working when:

1. ✅ Server logs show notification creation
2. ✅ Database has messages (check with `node check-messages.mjs`)
3. ✅ Candidate sees messages in dashboard
4. ✅ No console errors
5. ✅ Message content is readable Vietnamese
6. ✅ Timestamp is correct
7. ✅ Sender role displays correctly

## Critical Reminders

⚠️ **ALWAYS restart server after code changes**
⚠️ **Clear build cache (dist/) before rebuild**
⚠️ **Test with ACTUAL status/feedback changes**
⚠️ **Check BOTH email logs AND database creation**
⚠️ **Verify candidate is fetching messages with valid token**

## Next Steps

1. **Stop server**
2. **Run:** `rm -rf dist/`
3. **Run:** `npm run build`
4. **Start server:** `npm start`
5. **Perform test update** (change status + add feedback)
6. **Check logs** for notification messages
7. **Run:** `node check-messages.mjs`
8. **Login as candidate** and verify dashboard

If still not working after these steps, check:
- Is `requireAuth` middleware working?
- Is Prisma client properly connected?
- Are there any TypeScript compilation errors?
- Is the correct branch/version deployed?
