# 🔐 HƯỚNG DẪN ĐĂNG NHẬP VỚI ROLE SELECTOR

## 📋 Flow Đăng Nhập Mới

### 1. Trang Đăng Nhập (Sign In)

#### Bước 1: Chọn vai trò TRƯỚC
```
┌─────────────────────────────────────┐
│  Bạn đăng nhập với tư cách          │
├─────────────────┬───────────────────┤
│  🎯 Ứng viên    │  🏢 Nhà tuyển dụng│
│  Tìm việc làm   │  Tuyển nhân tài   │
└─────────────────┴───────────────────┘
```

#### Bước 2: Nhập Email & Password
```
Email: user@example.com
Password: ••••••••
```

#### Bước 3: Đăng nhập
- ✅ Nếu role đúng → Đăng nhập thành công
- ❌ Nếu role SAI → Hiện lỗi + Tự động chọn đúng role

---

### 2. Validation Logic

#### Frontend Validation:
```typescript
// Auth.tsx - onSignin()
const res = await fetch("/api/auth/login", {
  body: JSON.stringify({
    email,
    password,
    role  // ⬅️ Gửi role để validate
  })
});

// Nếu sai role (403):
if (res.status === 403) {
  toast.error("Sai vai trò!");
  signinForm.setValue('role', data.expectedRole); // Auto chọn đúng
}
```

#### Backend Validation:
```typescript
// server/routes/auth.ts - postLogin()
if (body.role && user.role !== body.role) {
  return res.status(403).json({ 
    error: "Tài khoản này là Ứng viên. Vui lòng chọn đúng vai trò.",
    expectedRole: user.role,
    providedRole: body.role
  });
}
```

---

### 3. Trang Đăng Ký (Sign Up)

#### Giống như trước (không thay đổi):
```
1. Nhập Tên
2. Nhập Email
3. Nhập Password
4. Chọn vai trò (Ứng viên / Nhà tuyển dụng)
5. Đồng ý điều khoản
6. Đăng ký
```

---

### 4. Google OAuth Flow

#### Bước 1: Chọn vai trò trước khi click Google
```javascript
// Lưu role vào localStorage
const selectedRole = signinForm.getValues('role');
localStorage.setItem('pending_oauth_role', selectedRole);
window.location.href = '/api/auth/google';
```

#### Bước 2: Google xác thực
```
User → Google Login → Callback
```

#### Bước 3: AuthCallback xử lý
```javascript
// Lấy pending role (nếu có)
const pendingRole = localStorage.getItem('pending_oauth_role');

// Redirect dựa trên role thực tế của user
if (user.role === 'EMPLOYER') {
  navigate('/employer/dashboard');
} else {
  navigate('/dashboard');
}

// Xóa pending role
localStorage.removeItem('pending_oauth_role');
```

---

## 🎯 User Experience

### Scenario 1: Đăng nhập đúng role
```
1. User chọn "Ứng viên"
2. Nhập email/password của tài khoản CANDIDATE
3. ✅ Đăng nhập thành công
4. → Redirect: /dashboard
```

### Scenario 2: Đăng nhập SAI role
```
1. User chọn "Nhà tuyển dụng"
2. Nhập email/password của tài khoản CANDIDATE
3. ❌ Backend trả lỗi 403
4. 🔔 Toast: "Sai vai trò! Tài khoản này đăng ký với tư cách: Ứng viên"
5. 🔄 Form tự động chọn "Ứng viên"
6. User click "Đăng nhập" lại
7. ✅ Thành công
```

### Scenario 3: Google OAuth
```
1. User chọn "Ứng viên"
2. Click "Tiếp tục với Google"
3. → Lưu role="CANDIDATE" vào localStorage
4. Google authentication
5. Callback nhận token
6. Fetch user info → role="CANDIDATE"
7. → Redirect: /dashboard
8. Xóa pending role
```

---

## 📝 Files Đã Cập Nhật

### Frontend:
1. **client/pages/Auth.tsx**
   - Thêm role selector vào form đăng nhập
   - Update schema: `role: z.enum(['CANDIDATE', 'EMPLOYER'])`
   - Handle lỗi 403 và auto-correct role
   - Lưu pending role cho Google OAuth

2. **client/pages/AuthCallback.tsx**
   - Update redirect logic theo role
   - Clear pending OAuth role

### Backend:
3. **server/routes/auth.ts**
   - Update loginSchema: `role: z.enum().optional()`
   - Validate role khi login
   - Return 403 nếu role không khớp

---

## 🔒 Security Benefits

1. ✅ **Role Verification**: Đảm bảo user login với đúng account type
2. ✅ **Prevent Confusion**: User biết rõ đang login với vai trò gì
3. ✅ **Better UX**: Auto-correct nếu chọn sai
4. ✅ **Consistent Flow**: Cả email/password và Google OAuth đều có role selection

---

## 🧪 Testing

### Test 1: Đăng nhập với role đúng
```bash
Email: candidate@example.com
Password: 123456
Role: Ứng viên
Expected: ✅ Success → /dashboard
```

### Test 2: Đăng nhập với role sai
```bash
Email: candidate@example.com
Password: 123456
Role: Nhà tuyển dụng
Expected: ❌ Error toast → Auto switch to "Ứng viên"
```

### Test 3: Google OAuth
```bash
1. Chọn "Ứng viên"
2. Click Google button
3. Login with Google
Expected: ✅ Success → /dashboard (if account is CANDIDATE)
```

---

## 💡 Tips

- Mặc định: Form sẽ chọn "Ứng viên" (CANDIDATE)
- Error handling: Rõ ràng, dễ hiểu
- Auto-correction: Giúp user không phải nhập lại
- Visual feedback: Role badge hiển thị trong header sau khi login
