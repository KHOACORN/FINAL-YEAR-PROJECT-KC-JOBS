# Connect Jobs - Nền tảng tuyển dụng IT

Một nền tảng tuyển dụng chuyên nghiệp dành cho ngành công nghệ thông tin, hỗ trợ kết nối nhà tuyển dụng và ứng viên một cách hiệu quả.

## Tính năng chính

- Tìm kiếm việc làm IT theo kỹ năng, vị trí, địa điểm
- Quản lý hồ sơ cá nhân và kỹ năng
- Đăng tin tuyển dụng (dành cho nhà tuyển dụng)
- Hệ thống gợi ý công việc phù hợp
- Quản lý CV và hồ sơ ứng viên
- Khóa học phát triển kỹ năng

## Yêu cầu hệ thống

- Node.js 18+ 
- pnpm 8+
- SQLite (cho development)

## Cài đặt

1. Cài đặt dependencies:
```bash
pnpm install
```

2. Thiết lập cơ sở dữ liệu:
```bash
pnpm db:setup
```

3. Chạy ứng dụng development:
```bash
pnpm dev
```

## Truy cập ứng dụng

Sau khi chạy, truy cập ứng dụng tại:
- Desktop: http://localhost:8080
- Mobile: http://YOUR_IP_ADDRESS:8080 (thay YOUR_IP_ADDRESS bằng địa chỉ IP của máy tính)

## Cấu hình

Ứng dụng sử dụng các biến môi trường sau (có thể cấu hình trong file .env):
- `VITE_API_URL`: URL của API server (mặc định: http://localhost:8080/api)

## Xử lý lỗi thường gặp

### Lỗi CORS khi chạy trên mobile
Nếu gặp lỗi CORS khi truy cập từ thiết bị mobile, hãy đảm bảo:
1. Đã chạy lệnh `pnpm dev` để khởi động server
2. Địa chỉ IP trong URL đúng với IP của máy tính đang chạy server
3. Tường lửa (firewall) không chặn cổng 8080

### Lỗi không tải được dữ liệu
Nếu dữ liệu không hiển thị:
1. Kiểm tra kết nối mạng
2. Đảm bảo server đang chạy ở cổng 8080
3. Kiểm tra console browser để xem lỗi chi tiết

## Tối ưu hóa mobile

Ứng dụng đã được tối ưu hóa cho thiết bị di động với:
- Giao diện responsive thích ứng với mọi kích thước màn hình
- Các thành phần tương tác cảm ứng (touch-friendly)
- Tối ưu hiệu suất cho thiết bị di động
- Hỗ trợ cả chế độ sáng và tối

## Đóng góp

1. Fork repository
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit thay đổi (`git commit -m 'Add some AmazingFeature'`)
4. Push lên branch (`git push origin feature/AmazingFeature`)
5. Mở Pull Request

## Giấy phép

MIT