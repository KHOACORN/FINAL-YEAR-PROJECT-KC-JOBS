# 🔍 Debug Guide: Application Notifications

## 🐛 Vấn đề: Ứng viên không nhận được thông báo từ NTD

### ✅ Đã fix và cải tiến:
1. Thêm logging chi tiết vào backend
2. Thêm logging vào frontend
3. Cải thiện error handling

---

## 📋 Các bước Test

### Bước 1: Kiểm tra Backend Logs

```bash
# Chạy server và xem logs
pnpm dev

# Khi NTD cập nhật application, sẽ thấy logs như sau:
[NOTIFICATION] Checking notification requirements: {
  statusChanged: true,
  feedbackUpdated: true,
  interviewScheduled: true,
  candidateId: "cm3qkxxxx000...",
  candidateEmail: "candidate@example.com"
}

[NOTIFICATION] Sending update notification to candidate: candidate@example.com

[NOTIFICATION] Creating message with content: Nhà tuyển dụng đã cập nhật...

[NOTIFICATION] For userId: cm3qkxxxx000...

[NOTIFICATION] Message created successfully: cm3qlxxxx001...

[NOTIFICATION] Message data: {
  id: "cm3qlxxxx001...",
  userId: "cm3qkxxxx000...",
  content: "Nhà tuyển dụng đã cập nhật trạng thái...",
  createdAt: "2026-03-05T..."
}

[NOTIFICATION] Email sent successfully: <message-id>
```

### Bước 2: Kiểm tra Frontend Logs

```javascript
// Mở browser console (F12) khi login sebagai Candidate
// Sẽ thấy logs:

[UserDashboard] Fetched system messages: 1
[UserDashboard] Messages: [
  {
    id: "cm3qlxxxx001...",
    userId: "cm3qkxxxx000...",
    content: "Nhà tuyển dụng đã cập nhật...",
    createdAt: "...",
    user: { ... }
  }
]
```

### Bước 3: Kiểm tra Database

```sql
-- Connect to database
npx prisma studio

-- Or use SQL query:
SELECT * FROM Message 
WHERE userId = 'candidate-user-id' 
ORDER BY createdAt DESC 
LIMIT 5;

-- Kết quả mong đợi:
-- id | content | userId | createdAt | updatedAt
-- xxx | "Nhà tuyển dụng đã cập nhật..." | candidate-id | 2026-03-05 | ...
```

---

## 🔎 Troubleshooting

### Trường hợp 1: Backend không tạo Message

**Triệu chứng:**
- Không có log `[NOTIFICATION] Message created successfully`
- Hoặc có lỗi trong try-catch block

**Nguyên nhân có thể:**
1. `statusChanged`, `feedbackUpdated`, `interviewScheduled` đều = false
2. Lỗi khi gọi `prisma.message.create()`
3. `updatedApplication.userId` bị null/undefined

**Cách fix:**
```typescript
// Trong applicationController.ts
console.log('[NOTIFICATION] Checking notification requirements:', {
  statusChanged,
  feedbackUpdated,
  interviewScheduled,
  candidateId: updatedApplication.userId,
  candidateEmail: updatedApplication.user.email
});
```

Kiểm tra logs để biết chính xác vấn đề.

---

### Trường hợp 2: Message được tạo nhưng Frontend không hiển thị

**Triệu chứng:**
- Backend log: `[NOTIFICATION] Message created successfully: xxx`
- Frontend log: `[UserDashboard] Fetched system messages: 0`

**Nguyên nhân có thể:**
1. Frontend fetch sai API endpoint
2. Authentication issue (token hết hạn)
3. User ID không khớp

**Cách kiểm tra:**

1. **Kiểm tra API response:**
```javascript
// Trong browser console (Network tab)
// Tìm request đến /api/chat/messages?limit=50
// Click vào request và xem:
// - Request Headers: Authorization: Bearer <token>
// - Response: { success: true, messages: [...] }
```

2. **Kiểm tra token:**
```javascript
// Trong browser console
console.log('Token:', localStorage.getItem('token'));

// Token phải tồn tại và valid
```

3. **Kiểm tra user ID:**
```javascript
// Decode token để xem userId
const token = localStorage.getItem('token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log('User ID:', payload.userId);
```

---

### Trường hợp 3: Email không gửi được

**Triệu chứng:**
- Log: `[NOTIFICATION] Email sending failed: <error>`
- Hoặc: `SMTP configuration missing`

**Nguyên nhân:**
- Thiếu SMTP configuration trong .env

**Cách fix:**
Thêm vào `.env`:
```env
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
```

Hoặc nếu không cần email, system messages vẫn hoạt động bình thường.

---

## 🧪 Test Script Chi Tiết

### 1. Login as Employer
```
1. Go to: http://localhost:8080/auth
2. Login with employer account
3. Navigate to: Employer Dashboard
4. Go to tab: "Hồ sơ ứng viên"
5. Find an application
6. Click "Phản hồi"
```

### 2. Update Application
```
Status: Chọn "INTERVIEW"
Interview Date: Chọn ngày giờ (ví dụ: 14:00 10/03/2026)
Feedback: "Chuẩn bị portfolio đầy đủ nhé"
Click: "Gửi phản hồi"
```

### 3. Check Backend Logs
```
Look for:
✅ [NOTIFICATION] Checking notification requirements
✅ [NOTIFICATION] Sending update notification to candidate
✅ [NOTIFICATION] Message created successfully
✅ [NOTIFICATION] Email sent successfully (if SMTP configured)
```

### 4. Login as Candidate
```
1. Logout employer account
2. Login with candidate account (đã apply job)
3. Go to: User Dashboard
4. Click tab: "Thông báo"
```

### 5. Verify Notification
```
Expected to see:
✅ Card với border-left màu purple
✅ Icon MessageSquare
✅ Badge thời gian
✅ Content: "Nhà tuyển dụng đã cập nhật..."
✅ Link "Xem hồ sơ"
```

### 6. Check Applications Tab
```
Click tab "Ứng tuyển":
✅ Application card hiển thị status mới
✅ 📅 Interview date hiển thị
✅ 💬 Feedback preview hiển thị
```

### 7. Check Application Detail Dialog
```
Click vào application:
✅ Dialog mở ra
✅ Status badge hiển thị
✅ Interview date chi tiết (ngày + giờ)
✅ Feedback section highlighted
```

---

## 📊 Expected Database State

### After Employer Updates Application:

**Application Table:**
```sql
SELECT id, status, feedback, interviewDate, updatedAt 
FROM Application 
WHERE id = 'application-id';

-- Result:
-- id: cm3qjxxxx...
-- status: INTERVIEW
-- feedback: "Chuẩn bị portfolio đầy đủ nhé"
-- interviewDate: 2026-03-10 14:00:00
-- updatedAt: 2026-03-05 10:30:00
```

**Message Table:**
```sql
SELECT id, content, userId, createdAt 
FROM Message 
WHERE userId = 'candidate-id' 
ORDER BY createdAt DESC;

-- Result:
-- id: cm3qlxxxx...
-- content: "Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí Software Engineer tại Công ty ABC thành: INTERVIEW. Phản hồi: Chuẩn bị portfolio đầy đủ nhé. Lịch phỏng vấn: 14:00 10/03/2026"
-- userId: cm3qkxxxx... (candidate ID)
-- createdAt: 2026-03-05 10:30:00
```

---

## 🎯 Success Criteria

### Backend:
- [ ] Logs show message creation
- [ ] No errors in try-catch block
- [ ] Application updated correctly
- [ ] Email sent (if SMTP configured)

### Frontend:
- [ ] System messages fetched successfully
- [ ] Messages array not empty
- [ ] UI displays notifications
- [ ] Applications show interview dates
- [ ] Feedback visible

### Database:
- [ ] Application.status updated
- [ ] Application.feedback saved
- [ ] Application.interviewDate saved
- [ ] Message record created
- [ ] Message.userId = candidate ID

---

## 🚨 Common Issues & Solutions

### Issue 1: "No notification needed - nothing changed"
**Solution:** Ensure you're actually changing status or adding feedback

### Issue 2: "Failed to fetch messages"
**Solution:** Check authentication token and network tab

### Issue 3: Messages array is empty
**Solution:** 
1. Verify userId matches
2. Check Message table in database
3. Refresh dashboard (F5)

### Issue 4: Email not received
**Solution:** 
1. Check SMTP configuration
2. Check spam folder
3. Email is optional - system messages still work

---

## 📞 Need Help?

If still having issues:
1. Check all logs (backend + frontend)
2. Verify database state
3. Test with different user accounts
4. Clear browser cache
5. Restart development server

---

**Last Updated:** March 5, 2026  
**Status:** Debugging Ready
