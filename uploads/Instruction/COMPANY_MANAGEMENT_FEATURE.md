# Hướng Dẫn Sử Dụng Tính Năng Quản Lý Công Ty Và Đăng Tin Tuyển Dụng

## 📋 Tổng Quan

Hệ thống đã được nâng cấp để hỗ trợ các tính năng sau:

### ✅ Tính Năng Mới

1. **Tạo công ty mới khi đăng tin** - Nhà tuyển dụng (NTD) có thể tạo công ty mới kèm logo ngay trong form đăng tin
2. **Quản lý riêng biệt** - Mỗi NTD chỉ thấy và quản lý được công ty & tin tuyển dụng của chính mình
3. **Upload logo công ty** - Hỗ trợ upload logo với Cloudinary integration
4. **Tab quản lý kép** - Vừa quản lý tin tuyển dụng, vừa quản lý thông tin công ty

---

## 🎯 Luồng Hoạt Động

### 1️⃣ **Đối Với Nhà Tuyển Dụng Mới**

#### Bước 1: Truy cập trang đăng tin
- Đường dẫn: `/post-job`
- Hoặc từ Employer Dashboard: click "Đăng tin mới"

#### Bước 2: Tạo công ty mới
1. Nếu chưa có công ty, sẽ thấy nút **"Tạo công ty mới"**
2. Click vào nút để mở dialog tạo công ty
3. Nhập thông tin:
   - **Tên công ty** (bắt buộc)
   - **Logo công ty** (tùy chọn) - Click "Chọn ảnh" để upload
4. Click **"Tạo công ty"**

#### Bước 3: Điền form đăng tin
Sau khi tạo công ty:
- Tên công ty sẽ tự động điền
- Logo công ty sẽ hiển thị để xác nhận
- Điền các thông tin tuyển dụng còn lại
- Upload ảnh công việc (nếu cần)
- Submit form

---

### 2️⃣ **Đối Với Nhà Tuyển Dụng Đã Có Công Ty**

#### Khi đăng tin mới:
1. Gõ tên công ty vào ô tìm kiếm
2. Chọn từ danh sách công ty đã tồn tại
3. Hệ thống sẽ hiển thị:
   - Logo công ty
   - Tên công ty
   - Website (nếu có)
   - Địa điểm
   - Badge "Của bạn" để xác nhận

---

### 3️⃣ **Quản Lý Thông Tin Tuyển Dụng**

Truy cập: `/manage-jobs-complete` hoặc từ Employer Dashboard

#### Tab "Tin tuyển dụng":
- Xem tất cả tin tuyển dụng của bạn
- Thống kê: Tổng số tin, đang hoạt động, tạm dừng
- Tìm kiếm & lọc theo trạng thái
- Hành động:
  - ✏️ **Sửa**: Chỉnh sửa thông tin tin + upload ảnh
  - 👁️ **Xem**: Xem chi tiết tin
  - ⏸️ **Tạm dừng/Kích hoạt**: Đổi trạng thái tin
  - 🗑️ **Xóa**: Xóa tin tuyển dụng

#### Tab "Công ty của bạn":
- Xem danh sách công ty bạn sở hữu
- Thông tin hiển thị:
  - Logo công ty
  - Tên công ty
  - Địa điểm
  - Website
  - Mô tả
- Hành động:
  - 📝 **Đăng tin**: Nhanh chóng tạo tin cho công ty này
  - ✏️ **Sửa**: Chỉnh sửa thông tin công ty (NEW! ⭐)

---

## 🔒 Phân Quyền Dữ Liệu

### Nguyên tắc quan trọng:

✅ **Mỗi NTD chỉ thấy dữ liệu của chính mình:**
- Chỉ thấy công ty mà mình đã tạo
- Chỉ thấy tin tuyển dụng thuộc công ty của mình
- Không thể xem/sửa/xóa dữ liệu của NTD khác

✅ **Bảo mật API:**
- Backend tự động filter theo user ID
- Check authorization trước khi update/delete
- Token-based authentication

---

## 📸 Hướng Dẫn Upload Ảnh/Logo

### Upload Logo Công Ty:
1. Click "Chọn ảnh" trong dialog tạo công ty
2. Chọn file ảnh từ máy
3. Preview sẽ hiển thị ngay lập tức
4. Xóa ảnh nếu cần bằng click vào dấu X
5. **Giới hạn**: Tối đa 5MB, định dạng JPG/PNG

### Upload Ảnh Công Việc:
1. Trong form đăng tin, click icon Upload ở góc avatar
2. Chọn file ảnh từ máy
3. Preview sẽ hiển thị
4. Hoặc nhập URL ảnh có sẵn
5. **Giới hạn**: Tối đa 2MB cho upload trực tiếp

---

## 🛠️ Cài Đặt Kỹ Thuật

### Frontend Changes:

#### `client/pages/PostJob.tsx`
- Thêm dialog tạo công ty mới
- Upload logo với preview
- Search & select company từ danh sách
- Form validation

#### `client/pages/ManageJobsComplete.tsx`
- Tab interface (Jobs | Companies)
- Company list view
- Job CRUD operations
- Image upload functionality

### Backend Changes:

#### `server/routes/companies.ts`
- Thêm endpoint `uploadLogoTemp` cho temporary upload
- Support Cloudinary integration

#### `server/index.ts`
- Route registration: `POST /api/companies/upload-logo-temp`

#### `server/controllers/jobsController.ts`
- Tự động filter jobs theo employer's companies
- Check authorization khi tạo job

---

## 🧪 Test Cases

### Test Case 1: Employer mới tạo tài khoản
```
1. Login với tài khoản employer mới
2. Vào /post-job
3. Click "Tạo công ty mới"
4. Nhập tên công ty + upload logo
5. Submit → Success
6. Điền form đăng tin → Submit
7. Check database: Company + Job created ✅
```

### Test Case 2: Employer đã có công ty
```
1. Login với employer đã có công ty
2. Vào /post-job
3. Gõ tên công ty vào search box
4. Chọn công ty từ dropdown
5. Hoàn thành form → Submit
6. Job được tạo với companyId đúng ✅
```

### Test Case 3: Data Isolation
```
Employer A:
- Tạo công ty A1, A2
- Đăng job J1, J2 cho A1
- Chỉ thấy A1, A2 và J1, J2 ✅

Employer B:
- Tạo công ty B1
- Đăng job J3 cho B1
- Chỉ thấy B1 và J3 ✅

→ Hoàn toàn độc lập ✅
```

### Test Case 4: Manage Jobs Complete
```
1. Vào /manage-jobs-complete
2. Tab "Tin tuyển dụng":
   - Thấy danh sách jobs của mình
   - Filter, search hoạt động ✅
   - Edit/Delete successful ✅
3. Tab "Công ty của bạn":
   - Thấy danh sách companies ✅
   - Click "Đăng tin" redirect đúng ✅
```

---

## 📌 Lưu Ý Quan Trọng

### Cho Nhà Tuyển Dụng:

⚠️ **Khi tạo công ty:**
- Tên công ty nên đầy đủ (ví dụ: "Công ty TNHH ABC")
- Logo nên rõ ràng, kích thước phù hợp
- Thông tin công ty sẽ hiển thị cho ứng viên

⚠️ **Khi đăng tin:**
- Tiêu đề công việc phải có ít nhất 5 ký tự
- Mô tả công việc càng chi tiết càng tốt
- Yêu cầu và quyền lợi nên rõ ràng
- Lương min/max phải hợp lý (max >= min)

⚠️ **Quản lý tin:**
- Có thể tạm dừng tin mà không cần xóa
- Khi xóa sẽ mất hoàn toàn (không restore được)
- Số lượng ứng viên được tracking tự động

### Cho Developer/Admin:

🔧 **Database Schema:**
- `UserCompany` table liên kết User ↔ Company
- `Job.companyId` trỏ đến company sở hữu
- Role-based access control qua middleware

🔧 **API Endpoints:**
```typescript
// Company creation with logo
POST /api/companies
POST /api/companies/upload-logo-temp

// Job management (auto-filtered by user)
GET  /api/jobs
POST /api/jobs
PUT  /api/jobs/:id
DELETE /api/jobs/:id

// User's companies
GET /api/user/companies
```

🔧 **Security:**
- Authentication required cho tất cả endpoints
- Authorization check (chỉ owner hoặc admin)
- File upload validation (size, type)
- Cloudinary storage cho images

---

## 🎨 UI/UX Features

### Dialog Tạo Công Ty:
- ✅ Responsive design
- ✅ Avatar preview với fallback icon
- ✅ Progress indicator khi upload
- ✅ Validation trước khi submit
- ✅ Toast notifications

### Company Search:
- ✅ Real-time search (300ms debounce)
- ✅ Dropdown với company info
- ✅ Logo + name + location preview
- ✅ "Của bạn" badge cho owned companies

### Tabs Interface:
- ✅ Clean tab switching
- ✅ Badge count (số lượng jobs/companies)
- ✅ Consistent styling
- ✅ Empty state messages

---

## 📊 Database Structure

### User → Company Relationship:
```
User (employer)
  ↓ (UserCompany junction table)
Company
  ↓ (OneToMany)
Job
```

### Key Fields:
- `UserCompany.userId`: Owner của công ty
- `UserCompany.role`: Vai trò (OWNER, ADMIN, MEMBER)
- `Job.companyId`: Công ty sở hữu job
- `Company.logoUrl`: Cloudinary URL

---

## 🚀 Performance Optimizations

### Frontend:
- Debounced search (300ms)
- Lazy loading images
- Optimistic UI updates
- LocalStorage caching

### Backend:
- Indexed queries on companyId
- Pagination support
- Selective field projection
- Cloudinary CDN

---

## 🆘 Troubleshooting

### Lỗi thường gặp:

**1. "Không thể tạo công ty"**
- ✅ Check: User role phải là EMPLOYER
- ✅ Check: Token valid
- ✅ Check: Cloudinary credentials

**2. "Upload logo thất bại"**
- ✅ Check: File size < 5MB
- ✅ Check: File type (JPG/PNG)
- ✅ Check: Cloudinary connection

**3. "Không thấy jobs của tôi"**
- ✅ Check: User đang login đúng account
- ✅ Check: Job isActive = true
- ✅ Check: Company association correct

**4. "Not authorized to update company"**
- ✅ Check: User is in UserCompany table
- ✅ Check: userId matches
- ✅ Check: Token không expired

---

## 📞 Support

Nếu gặp vấn đề:
1. Check console logs (F12 → Console)
2. Check network tab (failed requests)
3. Verify database records
4. Test với Postman/curl

---

## ✅ Checklist Hoàn Thành

- [x] Dialog tạo công ty với logo upload
- [x] Company search & selection
- [x] Temporary logo upload API
- [x] Job posting flow integration
- [x] Manage Jobs page với tabs
- [x] Data isolation (mỗi NTD chỉ thấy data của mình)
- [x] Edit/Delete jobs
- [x] View companies list
- [x] **Edit company với logo upload** ⭐ NEW
- [x] Cloudinary integration
- [x] Error handling & validation
- [x] Toast notifications
- [x] Responsive design

---

**Version:** 1.0  
**Last Updated:** 2026-03-18  
**Status:** ✅ Production Ready
