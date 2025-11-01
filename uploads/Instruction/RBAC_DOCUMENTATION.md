# 🔒 HỆ THỐNG PHÂN QUYỀN - ROLE-BASED ACCESS CONTROL (RBAC)

## Tổng quan
Hệ thống sử dụng phân quyền dựa trên vai trò (RBAC) với 3 vai trò chính:
- **CANDIDATE** (Ứng viên)
- **EMPLOYER** (Nhà tuyển dụng)
- **ADMIN** (Quản trị viên)

## Cơ chế hoạt động

### 1. Frontend Protection
#### Components phân quyền:
- **ProtectedRoute**: Chỉ check đã đăng nhập chưa
- **RoleBasedRoute**: Check đăng nhập + vai trò cụ thể
- **AdminRoute**: Chỉ dành cho Admin

#### Sử dụng RoleBasedRoute:
```tsx
<RoleBasedRoute allowedRoles={["CANDIDATE", "ADMIN"]}>
  <YourComponent />
</RoleBasedRoute>
```

### 2. Backend Protection
#### Middleware:
- `requireAuth`: Yêu cầu đăng nhập
- `requireRole([Role.EMPLOYER])`: Yêu cầu vai trò cụ thể

#### Example:
```javascript
router.post("/api/jobs", requireAuth, requireRole([Role.EMPLOYER, Role.ADMIN]), createJob);
```

## Phân quyền chi tiết

### 🎯 CANDIDATE (Ứng viên)
#### Quyền truy cập:
✅ `/dashboard` - Dashboard cá nhân
✅ `/profile` - Hồ sơ cá nhân
✅ `/cv-management` - Quản lý CV
✅ `/course-recommendations` - Khóa học đề xuất
✅ `/jobs` - Xem việc làm
✅ `/companies` - Xem công ty
✅ `/courses` - Xem khóa học

❌ `/employer/dashboard` - Dashboard NTD
❌ `/post-job` - Đăng tin tuyển dụng
❌ `/company-management` - Quản lý công ty
❌ `/candidates` - Danh sách ứng viên
❌ `/admin` - Trang quản trị

#### API Endpoints:
- ✅ GET `/api/jobs` - Xem việc làm
- ✅ POST `/api/applications` - Ứng tuyển
- ✅ GET/PUT `/api/user/profile` - Quản lý profile
- ✅ POST `/api/user/cvs` - Upload CV
- ❌ POST `/api/jobs` - Đăng tin tuyển dụng
- ❌ GET `/api/candidates` - Xem danh sách ứng viên

---

### 🏢 EMPLOYER (Nhà tuyển dụng)
#### Quyền truy cập:
✅ `/employer/dashboard` - Dashboard NTD
✅ `/profile` - Hồ sơ cá nhân
✅ `/company-management` - Quản lý công ty
✅ `/post-job` - Đăng tin tuyển dụng
✅ `/candidates` - Xem danh sách ứng viên
✅ `/candidates/:id` - Xem chi tiết & CV ứng viên
✅ `/jobs` - Xem và quản lý việc làm
✅ `/companies` - Xem công ty

❌ `/dashboard` - Dashboard ứng viên
❌ `/cv-management` - Quản lý CV (của ứng viên)
❌ `/course-recommendations` - Khóa học đề xuất
❌ `/admin` - Trang quản trị

#### API Endpoints:
- ✅ POST `/api/jobs` - Đăng tin tuyển dụng
- ✅ PUT/DELETE `/api/jobs/:id` - Sửa/xóa tin (của mình)
- ✅ POST `/api/companies` - Tạo công ty
- ✅ PUT `/api/companies/:id` - Cập nhật công ty (của mình)
- ✅ GET `/api/candidates` - Xem ứng viên
- ✅ GET `/api/user/:id/cvs` - Xem CV ứng viên (đã ứng tuyển)
- ✅ PUT `/api/applications/:id` - Cập nhật trạng thái đơn
- ❌ POST `/api/user/cvs` - Upload CV (tính năng ứng viên)

---

### 👑 ADMIN (Quản trị viên)
#### Quyền truy cập:
✅ **TẤT CẢ** các route
✅ `/admin` - Trang quản trị tổng

#### API Endpoints:
- ✅ Tất cả endpoint của CANDIDATE
- ✅ Tất cả endpoint của EMPLOYER
- ✅ POST/PUT/DELETE `/api/skills` - Quản lý kỹ năng
- ✅ DELETE `/api/users/:id` - Xóa user
- ✅ GET `/api/admin/*` - Các endpoint admin

---

## Redirect Logic

### Khi đăng nhập/đăng ký thành công:
```javascript
ADMIN     → /admin
EMPLOYER  → /employer/dashboard
CANDIDATE → /dashboard
```

### Khi truy cập route không có quyền:
1. Hiển thị toast notification: "Bạn không có quyền truy cập trang này!"
2. Auto redirect về dashboard phù hợp với role
3. Hoặc hiển thị trang `/access-denied` (nếu `showAccessDenied={true}`)

---

## Testing phân quyền

### Test Case 1: CANDIDATE cố truy cập `/employer/dashboard`
**Kỳ vọng:**
- ❌ Bị chặn
- 🔔 Hiện toast error
- ↩️ Redirect về `/dashboard`

### Test Case 2: EMPLOYER cố truy cập `/cv-management`
**Kỳ vọng:**
- ❌ Bị chặn
- 🔔 Hiện toast error
- ↩️ Redirect về `/employer/dashboard`

### Test Case 3: ADMIN truy cập bất kỳ trang nào
**Kỳ vọng:**
- ✅ Được phép
- Không có lỗi

---

## Bảo mật

### Frontend:
1. ✅ RoleBasedRoute component check role
2. ✅ Toast notification khi vi phạm
3. ✅ Auto redirect về trang phù hợp
4. ✅ UI ẩn/hiện menu theo role
5. ✅ Badge hiển thị role trong Header

### Backend:
1. ✅ JWT token validation
2. ✅ Role-based middleware
3. ✅ Owner check (chỉ sửa/xóa data của mình)
4. ✅ CV privacy (chỉ EMPLOYER + ADMIN xem được)
5. ✅ Database constraints

---

## File liên quan

### Components:
- `client/components/ProtectedRoute.tsx` - Check đăng nhập
- `client/components/RoleBasedRoute.tsx` - Check role
- `client/components/admin/AdminRoute.tsx` - Admin only
- `client/components/Header.tsx` - Menu theo role
- `client/pages/AccessDenied.tsx` - Trang từ chối truy cập

### Routing:
- `client/App.tsx` - Cấu hình routes với phân quyền

### Backend:
- `server/middleware/auth.ts` - requireAuth, requireRole
- `server/routes/*.ts` - API routes với middleware

### Auth:
- `client/components/AuthProvider.tsx` - Auth context
- `client/pages/Auth.tsx` - Login/Register với role selection

---

## Cập nhật lịch sử
- **2025-01-22**: Tạo hệ thống phân quyền RBAC
- **2025-01-22**: Thêm RoleBasedRoute component
- **2025-01-22**: Thêm AccessDenied page
- **2025-01-22**: Thêm toast notification khi vi phạm quyền
- **2025-01-22**: Thêm role badge trong Header
