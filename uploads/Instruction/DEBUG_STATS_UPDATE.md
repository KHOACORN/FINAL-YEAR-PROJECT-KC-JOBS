# 📊 Debug: Employer Dashboard Stats

## 🐛 Vấn đề: Stats "Hồ sơ chờ xét duyệt" không cập nhật đúng

### ✅ Đã cải tiến:
1. Thêm logging chi tiết khi fetch data
2. Cải thiện việc tính toán pending applications count
3. Refresh data sau khi update application
4. Logging stats sau khi refresh

---

## 🔍 Cách Test

### Bước 1: Mở Browser Console (F12)
```
- Go to Employer Dashboard
- Open Console tab (F12)
```

### Bước 2: Xem logs khi load dashboard
```javascript
// Sẽ thấy logs như sau:

[STATS] Total applications: 5
[STATS] Pending applications: 2

// Hoặc:

Jobs API Response: Response { status: 200, ... }
Applications API Response: Response { status: 200, ... }
Jobs Data: { jobs: [...], total: 10 }
Applications Data: { applications: [...] }
```

### Bước 3: Update một application
```
1. Tìm một application với status = PENDING
2. Click "Phản hồi"
3. Chọn status mới (ví dụ: INTERVIEW)
4. Nhập feedback
5. Click "Gửi phản hồi"
```

### Bước 4: Xem logs sau khi update
```javascript
// Sẽ thấy:

[EMPLOYER DASHBOARD] Application updated successfully, refreshing data...

// Sau đó:
[STATS] Total applications: 5
[STATS] Pending applications: 1  // ← Giảm đi 1 vì đã update

[EMPLOYER DASHBOARD] Data refreshed. New stats: {
  totalApplications: 5,
  pendingApplications: 1
}
```

---

## 🎯 Expected Behavior

### Khi NTD cập nhật application từ PENDING → INTERVIEW:

**Trước khi update:**
- Card "Ứng viên ứng tuyển" hiển thị: `10 hồ sơ đang chờ xét duyệt`
- Console log: `[STATS] Pending applications: 10`

**Sau khi update:**
1. Toast success hiện ra
2. Dashboard refresh data
3. Card "Ứng viên ứng tuyển" cập nhật: `9 hồ sơ đang chờ xét duyệt`
4. Console log: `[STATS] Pending applications: 9`

---

## 🔎 Troubleshooting

### Trường hợp 1: Stats không thay đổi sau khi update

**Triệu chứng:**
- Update thành công application
- Toast success hiện ra
- Nhưng stats vẫn giữ nguyên

**Nguyên nhân có thể:**
1. Data không được refresh (`fetchEmployerData()` không chạy)
2. API `/api/applications` trả về data cũ (cache)
3. State update issue trong React

**Cách debug:**

1. **Check console logs:**
```javascript
// Phải thấy:
[EMPLOYER DASHBOARD] Application updated successfully, refreshing data...
[STATS] Total applications: X
[STATS] Pending applications: Y
```

2. **Nếu không thấy logs:**
- Check xem `fetchEmployerData()` có bị lỗi không
- Check network tab xem API call có successful không

3. **Nếu có logs nhưng số liệu sai:**
- Problem là do API trả về data sai
- Check backend logic filter applications

---

### Trường hợp 2: Stats hiển thị 0 mặc dù có applications

**Triệu chứng:**
- Có applications trong database
- Nhưng card hiển thị: `0 hồ sơ đang chờ xét duyệt`

**Nguyên nhân có thể:**
1. Tất cả applications đều không phải status PENDING
2. API filter sai (không trả về applications cho employer)
3. User không có company nào (employer không thuộc company)

**Cách debug:**

1. **Check console logs:**
```javascript
[STATS] Total applications: 0
[STATS] Pending applications: 0
```

2. **Check Network tab:**
```
GET /api/applications
Response: { applications: [] }
```

3. **Check backend logs:**
```
User record: { id: 'xxx', role: 'EMPLOYER' }
Company IDs: []  // ← Problem! Empty array
```

**Solution:**
```sql
-- Check trong database
SELECT * FROM "User" WHERE id = 'employer-user-id';
SELECT * FROM "UserCompany" WHERE userId = 'employer-user-id';
SELECT * FROM "Company" WHERE id IN (SELECT companyId FROM "UserCompany" WHERE userId = 'employer-user-id');
```

---

### Trường hợp 3: Stats nhảy số liên tục

**Triệu chứng:**
- Stats thay đổi liên tục khi reload
- Số liệu không ổn định

**Nguyên nhân:**
- Multiple fetch calls happening
- State updates not batched

**Solution:**
Đã fix bằng cách sử dụng `await fetchEmployerData()` và proper state management.

---

## 📊 Database Check

### Query kiểm tra applications:

```sql
-- Xem tất cả applications cho jobs của company cụ thể
SELECT 
  a.id,
  a.status,
  a."createdAt",
  j.title as "jobTitle",
  c.name as "companyName",
  u.name as "candidateName"
FROM "Application" a
JOIN "Job" j ON a."jobId" = j.id
JOIN "Company" c ON j."companyId" = c.id
JOIN "User" u ON a."userId" = u.id
WHERE c.id = 'your-company-id'
ORDER BY a."createdAt" DESC;

-- Kết quả mong đợi:
-- id | status | jobTitle | candidateName | ...
-- xxx | PENDING | Frontend Dev | Nguyen Van A
-- xxx | INTERVIEW | Backend Dev | Tran Thi B
-- xxx | PENDING | Designer | Le Van C
```

### Query kiểm tra stats:

```sql
-- Count applications by status
SELECT 
  status,
  COUNT(*) as count
FROM "Application" a
JOIN "Job" j ON a."jobId" = j.id
JOIN "Company" c ON j."companyId" = c.id
WHERE c.id = 'your-company-id'
GROUP BY status;

-- Kết quả mong đợi:
-- status | count
-- PENDING | 5
-- INTERVIEW | 3
-- OFFER | 2
-- REJECTED | 1
```

---

## 🧪 Test Script Chi Tiết

### Kịch bản test:

```
1. Login as Employer
   ↓
2. Go to Employer Dashboard
   ↓
3. Check stats card: "X hồ sơ đang chờ xét duyệt"
   ↓
4. Check console logs: [STATS] Pending applications: X
   ↓
5. Find a PENDING application
   ↓
6. Click "Phản hồi"
   ↓
7. Update status to INTERVIEW
   ↓
8. Add feedback
   ↓
9. Submit
   ↓
10. See toast success
    ↓
11. Check console logs:
    - [EMPLOYER DASHBOARD] Application updated successfully...
    - [STATS] Pending applications: X-1
    ↓
12. Verify stats card updated: "(X-1) hồ sơ đang chờ xét duyệt"
```

---

## ✅ Success Criteria

### Console Logs:
- [ ] `[STATS] Total applications: X`
- [ ] `[STATS] Pending applications: Y`
- [ ] `[EMPLOYER DASHBOARD] Application updated successfully, refreshing data...`
- [ ] `[EMPLOYER DASHBOARD] Data refreshed. New stats: {...}`

### UI Updates:
- [ ] Stats card shows correct pending count
- [ ] Applications list refreshes
- [ ] Application card shows new status badge
- [ ] Interview date displays (if scheduled)
- [ ] Feedback preview visible

### Network Tab:
- [ ] GET `/api/applications` returns 200
- [ ] POST `/api/applications/:id/response` returns 200
- [ ] Response contains updated application data

### Database:
- [ ] Application.status updated
- [ ] Application.feedback saved
- [ ] Message record created
- [ ] Email sent (if SMTP configured)

---

## 🚨 Common Issues & Solutions

### Issue: Stats always show 0
**Solution:** Check if employer is linked to any company
```sql
SELECT * FROM "UserCompany" WHERE userId = 'employer-id';
-- If empty, add employer to company
```

### Issue: Stats don't update after response
**Solution:** Force refresh by calling `await fetchEmployerData()`

### Issue: Wrong pending count
**Solution:** Verify API filter logic in `applicationController.ts`
```typescript
// Must filter by employer's companies
where.job = {
  companyId: { in: companyIds }
}
```

---

## 📞 Need Help?

If stats still not updating:
1. Check ALL console logs
2. Verify Network tab responses
3. Check database state with Prisma Studio
4. Restart development server
5. Clear browser cache

---

**Last Updated:** March 5, 2026  
**Status:** Debugging Ready
