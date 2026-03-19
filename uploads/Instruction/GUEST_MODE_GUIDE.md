# 🎭 Guest User Mode - Hướng Dẫn Sử Dụng

## 📋 Tổng Quan

Chế độ **Guest (Khách tham quan)** cho phép người dùng truy cập trang web mà không cần đăng ký tài khoản, với các tính năng hạn chế.

---

## ✨ Tính Năng Available

### ✅ Những Gì Guest Có Thể Làm:

1. **Xem việc làm** - Browse tất cả công việc có sẵn
2. **Xem công ty** - Khám phá thông tin công ty
3. **Xem khóa học** - Xem danh sách và chi tiết khóa học
4. **Xem blog** - Đọc các bài viết blog
5. **Tìm kiếm** - Sử dụng chức năng search cơ bản

### ❌ Những Gì Guest KHÔNG Thể Làm:

1. ❌ Ứng tuyển việc làm
2. ❌ Đăng tin tuyển dụng
3. ❌ Nhắn tin với nhà tuyển dụng/ứng viên
4. ❌ Lưu việc làm
5. ❌ Upload CV
6. ❌ Tạo profile cá nhân đầy đủ
7. ❌ Xem thông tin liên hệ chi tiết

---

## 🚀 Cách Sử Dụng

### Bước 1: Truy Cập Trang Login
```
http://localhost:8080/auth/login
```

### Bước 2: Chọn "Khách" Role
- Click vào ô **"Khách"** (có icon khiên bảo vệ)
- Mô tả: "Tham quan"

### Bước 3: Click "Đăng Nhập"
- Không cần nhập email/password
- Hệ thống sẽ tự động tạo tài khoản guest tạm thời

### Bước 4: Explore!
- Redirect đến `/guest/dashboard`
- Bắt đầu khám phá trang web

---

## 🔧 Technical Details

### Guest Account Info:
- **Email**: `guest_{timestamp}@guest.local`
- **Name**: `Guest User {last 6 digits of timestamp}`
- **Role**: `GUEST`
- **Token Expiry**: 24 hours (ngắn hơn regular users - 7 days)
- **Auto-verified**: ✅ (không cần email verification)

### Database Schema:
```prisma
enum Role {
  ADMIN
  EMPLOYER
  CANDIDATE
  GUEST  // ✨ New role added
}
```

### Backend Handler:
- File: `server/routes/auth.ts`
- Function: `handleGuestLogin()`
- Creates temporary user with unique email
- Shorter JWT expiration (24h vs 7d)

### Frontend Routes:
- `/guest/dashboard` - Guest dashboard page
- Guest can access `/dashboard` (shared with CANDIDATE)
- Cannot access `/employer/dashboard` hoặc `/admin`

---

## 🎨 UI Components

### Guest Dashboard Features:
1. **Hero Section** - Welcome message với gradient effects
2. **Stats Cards** - Show total jobs, companies, courses
3. **Quick Actions** - Buttons to browse jobs, companies, courses
4. **Limitations Notice** - Amber card showing what guests cannot do
5. **CTA Buttons** - Prompts to signup/login for full access

### Design Elements:
- Gradient backgrounds (blue/purple/pink theme)
- Motion animations using Framer Motion
- Responsive grid layouts
- Dark mode compatible

---

## 🔐 Security Notes

### Guest Limitations:
- Guests have **read-only** access to public data
- Cannot perform write operations (POST, PUT, DELETE)
- Token expires after 24 hours
- Auto-created accounts are marked as inactive after expiry

### Backend Protection:
Routes restricted by role-based middleware:
```typescript
// Example: Only EMPLOYER or ADMIN can post jobs
router.post('/jobs', authenticate, requireRole(['EMPLOYER', 'ADMIN']));
```

---

## 📊 User Flow Diagram

```
Landing Page
    ↓
Click "Đăng Nhập"
    ↓
Auth Page → Select "Khách" Role
    ↓
Backend: handleGuestLogin()
    ↓
Create Temp Guest User
    ↓
Generate JWT (24h)
    ↓
Redirect to /guest/dashboard
    ↓
Browse Content (Read-Only)
    ↓
[Optional] Click "Đăng Ký" → Full Access
```

---

## 🎯 Use Cases

### Khi Nào Nên Dùng Guest Mode:
1. ✅ Người dùng muốn xem trước nội dung trước khi đăng ký
2. ✅ Nhà tuyển dụng muốn explore ứng viên trước khi tạo tài khoản
3. ✅ Ứng viên muốn browse việc làm nhanh
4. ✅ Testing/demonstration purposes

### Khi Nào KHÔNG Nên Dùng:
1. ❌ Khi muốn ứng tuyển việc làm
2. ❌ Khi muốn đăng tin tuyển dụng
3. ❌ Khi cần lưu trữ CV/profile
4. ❌ Khi cần nhắn tin với người khác

---

## 🔄 Upgrade từ Guest → Full Account

Guest users có thể upgrade bằng cách:
1. Click nút "Đăng Ký Tài Khoản" trên guest dashboard
2. Điền form đăng ký (email, password, name, role)
3. Verify email
4. Login với tài khoản mới
5. Data từ guest session được giữ nguyên

---

## 🐛 Troubleshooting

### Lỗi: "Guest login failed"
- **Check**: Server đang chạy?
- **Check**: Console logs cho error details
- **Solution**: Restart server

### Lỗi: "Token expired"
- **Cause**: Guest token chỉ có 24h expiry
- **Solution**: Login lại hoặc đăng ký tài khoản chính thức

### Lỗi: "Access denied"
- **Cause**: Trying to access restricted route
- **Solution**: Stay within guest-accessible routes

---

## 📝 Files Modified/Created

### Backend:
- ✅ `prisma/schema.prisma` - Added GUEST enum
- ✅ `server/routes/auth.ts` - Added handleGuestLogin()
- ✅ `server/routes/auth.ts` - Updated validation schemas

### Frontend:
- ✅ `client/pages/Auth.tsx` - Added GUEST radio option
- ✅ `client/pages/GuestDashboard.tsx` - New dashboard page
- ✅ `client/components/AuthProvider.tsx` - Updated User type
- ✅ `client/components/RoleBasedRoute.tsx` - Added GUEST support
- ✅ `client/App.tsx` - Added guest routes
- ✅ `client/lib/adminApi.ts` - Updated types

### Types:
- ✅ All TypeScript interfaces updated with `"GUEST"` union type

---

## 🎉 Best Practices

### For Developers:
1. Always check user role before allowing actions
2. Use role-based route guards consistently
3. Don't expose sensitive data to GUEST role
4. Implement proper token expiration handling

### For Users:
1. Guest mode is for browsing only
2. Create account for full functionality
3. Guest sessions expire after 24 hours
4. Upgrade to keep your saved data

---

## 📞 Support

Nếu bạn gặp vấn đề với guest mode:
1. Check console logs
2. Verify server is running
3. Clear browser cache/cookies
4. Try incognito mode
5. Contact admin nếu vẫn gặp lỗi

---

**Created**: 2026-03-05  
**Last Updated**: 2026-03-05  
**Version**: 1.0
