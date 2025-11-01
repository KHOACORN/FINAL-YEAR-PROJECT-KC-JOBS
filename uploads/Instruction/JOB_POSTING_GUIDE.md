# Hướng dẫn đăng tin tuyển dụng

## Vấn đề đã fix

### 🐛 Vấn đề ban đầu
- Khi nhà tuyển dụng đăng tin tuyển dụng qua form PostJob, hệ thống **KHÔNG GỌI API** để lưu vào database
- Code cũ chỉ `console.log()` dữ liệu rồi chuyển trang → Không có job nào được tạo thật sự
- Trang Jobs không hiển thị tin mới vì không có gì trong database

### ✅ Giải pháp đã áp dụng

#### 1. **Cập nhật form PostJob.tsx**
- Thêm logic gọi API `/api/jobs` với phương thức POST
- Sử dụng `jobsApi.create()` từ `@/lib/api` 
- Map dữ liệu từ form (tiếng Việt) sang format API (FULL_TIME, PART_TIME, etc.)
- Xử lý error và hiển thị thông báo cho user

#### 2. **Validation schema**
- Đã làm `salaryMin` và `salaryMax` thành optional
- Thêm các error message rõ ràng bằng tiếng Việt

## Yêu cầu để đăng tin tuyển dụng

### ✋ Điều kiện tiên quyết

1. **Tài khoản phải có role EMPLOYER hoặc ADMIN**
   - Chỉ có employer/admin mới được tạo job
   - Backend kiểm tra qua middleware: `requireRole([Role.EMPLOYER, Role.ADMIN])`

2. **Employer phải được liên kết với một Company**
   - Trong database, User (role=EMPLOYER) phải có `companyId` không null
   - Backend tự động lấy companyId từ user đang login

### 📝 Kiểm tra tài khoản hiện tại

Để kiểm tra xem tài khoản của bạn có đủ điều kiện không:

```sql
-- Kiểm tra trong database (SQLite)
SELECT 
  id, 
  email, 
  name, 
  role, 
  companyId,
  isActive
FROM User 
WHERE role = 'EMPLOYER';
```

**Kết quả mong đợi:**
- `role`: phải là "EMPLOYER" hoặc "ADMIN"
- `companyId`: phải có giá trị (không null)
- `isActive`: phải là true (1)

### 🔧 Tạo tài khoản Employer (nếu chưa có)

#### Cách 1: Qua Admin Panel
1. Login với tài khoản ADMIN
2. Vào `/admin/users`
3. Tạo user mới với role = EMPLOYER
4. Gán companyId cho user đó

#### Cách 2: Qua API Register
```typescript
// POST /api/auth/register
{
  "email": "employer@example.com",
  "password": "password123",
  "name": "Nhà tuyển dụng",
  "role": "EMPLOYER"
}
```

**Lưu ý:** Sau khi tạo, bạn cần gán `companyId` cho user này qua Admin Panel hoặc database

#### Cách 3: Update database trực tiếp
```sql
-- Cập nhật user hiện tại thành employer và gán company
UPDATE User 
SET role = 'EMPLOYER', 
    companyId = 'company-id-here'
WHERE email = 'your-email@example.com';
```

## Flow đăng tin tuyển dụng

### Bước 1: Login với tài khoản Employer
```
Login → Kiểm tra token → Verify role = EMPLOYER
```

### Bước 2: Điền form tại `/post-job`
Form yêu cầu:
- ✅ Tiêu đề công việc (title) - min 5 ký tự
- ✅ Tên công ty (company) - min 2 ký tự (chỉ hiển thị, không dùng)
- ✅ Địa điểm (location) - min 2 ký tự
- ✅ Loại công việc (jobType) - bắt buộc chọn
- ⚪ Lương min/max (salaryMin/salaryMax) - tùy chọn
- ✅ Mô tả (description) - min 20 ký tự
- ✅ Yêu cầu (requirements) - min 20 ký tự
- ✅ Quyền lợi (benefits) - min 20 ký tự
- ✅ Kỹ năng (skills) - min 5 ký tự
- ✅ Email liên hệ (contactEmail) - phải là email hợp lệ

### Bước 3: Submit form
```
Form validation → API call → Database insert → Redirect to /jobs
```

### Bước 4: Kiểm tra kết quả
- Job mới xuất hiện ở đầu danh sách `/jobs`
- Job có `isActive = true` (mặc định)
- Job được gắn với company của employer

## API Reference

### POST /api/jobs
**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Senior Frontend Developer",
  "description": "Mô tả công việc chi tiết...",
  "location": "Hà Nội",
  "type": "FULL_TIME",
  "experienceLevel": "MID",
  "salaryMin": 15000000,
  "salaryMax": 25000000
}
```

**Response Success (201):**
```json
{
  "message": "Job created successfully",
  "job": {
    "id": "clxxx...",
    "title": "Senior Frontend Developer"
  }
}
```

**Response Error (403):**
```json
{
  "error": "Only employers can create jobs"
}
```

**Response Error (400):**
```json
{
  "error": "Employer must be associated with a company"
}
```

## Troubleshooting

### ❌ Lỗi: "Only employers can create jobs"
**Nguyên nhân:** User hiện tại không có role EMPLOYER hoặc ADMIN

**Giải pháp:**
1. Kiểm tra role trong database
2. Cập nhật role thành EMPLOYER
3. Logout và login lại để refresh token

### ❌ Lỗi: "Employer must be associated with a company"
**Nguyên nhân:** User có role EMPLOYER nhưng chưa được gán companyId

**Giải pháp:**
1. Tạo company trước (nếu chưa có)
2. Gán companyId cho user
3. Thử đăng tin lại

### ❌ Job đã tạo nhưng không hiển thị
**Nguyên nhân có thể:**
1. Job có `isActive = false`
2. Cache chưa refresh
3. Filter đang ẩn job đó

**Giải pháp:**
1. Kiểm tra trong database: `SELECT * FROM Job ORDER BY createdAt DESC LIMIT 5;`
2. Refresh trang `/jobs`
3. Clear filter (nút "Xóa bộ lọc")

### ❌ Lỗi validation
**Các field bắt buộc:**
- title (min 5 ký tự)
- description (min 20 ký tự)
- location (min 2 ký tự)
- jobType (phải chọn)
- requirements (min 20 ký tự)
- benefits (min 20 ký tự)
- skills (min 5 ký tự)
- contactEmail (email hợp lệ)

## Testing

### 1. Tạo employer test account
```bash
# Chạy trong terminal/command prompt
pnpm prisma studio
```
Mở Prisma Studio → User → Tạo user mới với role = EMPLOYER

### 2. Tạo company test
```sql
INSERT INTO Company (id, name, location) 
VALUES ('test-company-id', 'Test Company', 'Hà Nội');
```

### 3. Gán company cho employer
```sql
UPDATE User 
SET companyId = 'test-company-id'
WHERE email = 'employer@test.com';
```

### 4. Test API với curl
```bash
# Login để lấy token
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"employer@test.com","password":"password123"}'

# Dùng token để tạo job
curl -X POST http://localhost:8080/api/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -d '{
    "title": "Test Job",
    "description": "This is a test job description with minimum 20 characters",
    "location": "Hà Nội",
    "type": "FULL_TIME",
    "experienceLevel": "MID"
  }'
```

## Code Changes Summary

### File đã sửa: `client/pages/PostJob.tsx`

**Thay đổi chính:**
1. Import `jobsApi` từ `@/lib/api`
2. Chuyển `onSubmit` từ sync → async function
3. Map `jobType` từ kebab-case (full-time) sang SCREAMING_SNAKE_CASE (FULL_TIME)
4. Gọi `jobsApi.create(jobData)` thay vì chỉ console.log
5. Thêm try-catch để xử lý error
6. Hiển thị toast error nếu API call thất bại
7. Làm `salaryMin` và `salaryMax` thành optional trong schema

**Code cũ:**
```typescript
function onSubmit(values) {
  console.log(values); // ❌ Chỉ log, không lưu
  toast.success("Đăng tin thành công!");
  navigate("/jobs");
}
```

**Code mới:**
```typescript
async function onSubmit(values) {
  try {
    const jobData = {
      title: values.title,
      description: values.description,
      location: values.location,
      type: jobTypeMap[values.jobType], // Map sang FULL_TIME, etc.
      experienceLevel: "MID",
      salaryMin: values.salaryMin || undefined,
      salaryMax: values.salaryMax || undefined,
    };
    
    await jobsApi.create(jobData); // ✅ Gọi API thật
    toast.success("Đăng tin thành công!");
    setTimeout(() => navigate("/jobs"), 1500);
  } catch (error) {
    toast.error(error.message);
  }
}
```

## Notes

- Backend đã có sẵn API endpoint và controller
- Jobs page đã có logic fetch jobs từ API
- Chỉ cần đảm bảo user có đúng role và companyId
- Mọi job mới tạo sẽ tự động có `isActive = true`
- Jobs được sort theo `createdAt DESC` nên job mới nhất sẽ hiện đầu tiên

## Next Steps

1. ✅ Fix form PostJob để gọi API (DONE)
2. 🔄 Tạo/kiểm tra employer account với company
3. 🔄 Test đăng tin tuyển dụng
4. 📋 (Optional) Thêm field experience level vào form
5. 📋 (Optional) Thêm skill selector thay vì text input
6. 📋 (Optional) Company name auto-fill từ employer profile
