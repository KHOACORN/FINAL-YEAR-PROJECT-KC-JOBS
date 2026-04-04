# 💬 CHAT CỘNG ĐỒNG - HƯỚNG DẪN SỬ DỤNG

## 📝 Tổng quan

Chat Cộng Đồng là tính năng cho phép tất cả người dùng đã đăng nhập có thể trò chuyện với nhau trong thời gian thực.

---

## ✅ Đã sửa lỗi

### Vấn đề cũ:
- ❌ Mỗi user chỉ thấy tin nhắn của chính mình
- ❌ Không thể xem tin nhắn từ người khác
- ❌ Chat không hoạt động như mong đợi

### Đã sửa:
- ✅ **Tất cả user đều thấy cùng tin nhắn** (public chat)
- ✅ **Hiển thị đúng tên và avatar** của người gửi
- ✅ **Phân biệt role**: Admin, Candidate, Employer
- ✅ **Polling tự động** mỗi 5 giây để cập nhật tin nhắn mới

---

## 🚀 Cách sử dụng

### 1. Đăng nhập
```
Bạn cần đăng nhập với bất kỳ tài khoản nào:
- Candidate: candidate@test.com / password123
- Employer: employer@test.com / password123  
- Admin: khoacorn938@gmail.com / [password]
```

### 2. Mở Chat
```
- Trên trang chủ hoặc dashboard
- Click vào icon chat ở góc phải màn hình
- Hoặc click "Chat Cộng Đồng" trong menu
```

### 3. Gửi tin nhắn
```
1. Nhập tin nhắn vào ô input
2. Nhấn Enter hoặc click nút Send
3. Tin nhắn sẽ hiện ngay lập tức
4. Tất cả user online đều thấy tin nhắn này
```

### 4. Tùy chỉnh giao diện
```
Click icon Settings (⚙️) để:
- Đổi theme: Sáng, Tối, Xanh dương, Xanh lá, Tím
- Đổi kích thước chữ: Nhỏ, Vừa, Lớn
- Bật/tắt thông báo
- Bật/tắt âm thanh
- Điều chỉnh độ mờ tin nhắn
```

---

## 🎯 Tính năng

### ✨ Cơ bản:
- Gửi/nhận tin nhắn text
- Hiển thị avatar và tên người gửi
- Timestamp cho mỗi tin nhắn
- Auto-scroll xuống tin nhắn mới nhất

### 🎨 Tùy chỉnh:
- 5 themes màu sắc
- 3 kích thước chữ
- Độ mờ tin nhắn (20% - 100%)
- Bật/tắt thông báo
- Bật/tắt âm thanh

### 👥 Phân quyền:
- Chỉ user đã đăng nhập mới được chat
- Guest thấy message "Đăng nhập để tham gia trò chuyện"
- Hiển thị badge role (Admin/User)

---

## 🔧 Technical Details

### Frontend (`client/components/ChatBox.tsx`):
```typescript
// Polling messages every 5 seconds
useEffect(() => {
  fetchMessages();
  const interval = setInterval(fetchMessages, 5000);
  return () => clearInterval(interval);
}, []);

// Send message
const sendMessage = async () => {
  const response = await fetch('/api/chat/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ content: newMessage }),
  });
};
```

### Backend (`server/controllers/chatController.ts`):
```typescript
// Get ALL community messages (not filtered by userId)
export const getRecentMessages = async (req, res) => {
  const messages = await prisma.message.findMany({
    take: limitNum,
    orderBy: { createdAt: 'asc' },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          role: true,
        },
      },
    },
  });
  
  res.json({ success: true, messages });
};

// Create new message
export const createMessage = async (req, res) => {
  const message = await prisma.message.create({
    data: {
      content: content.trim(),
      userId: (req as any).user.userId,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          role: true,
        },
      },
    },
  });
  
  res.status(201).json({ success: true, message });
};
```

### Database Schema (`prisma/schema.prisma`):
```prisma
model Message {
  id        String   @id @default(cuid())
  content   String
  userId    String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([createdAt])
  @@index([userId])
}
```

---

## 🐛 Troubleshooting

### ❌ Không thấy tin nhắn của người khác
**Giải pháp:**
```bash
# Restart server
npm run dev

# Clear browser cache
# Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
```

### ❌ Không gửi được tin nhắn
**Kiểm tra:**
- Đã đăng nhập chưa?
- Token còn valid không?
- Nội dung tin nhắn có > 0 ký tự?
- Nội dung < 500 ký tự?

### ❌ Tin nhắn không cập nhật real-time
**Giải pháp:**
- Polling đang chạy mỗi 5 giây
- Chờ tối đa 5 giây để thấy tin nhắn mới
- Refresh trang nếu cần

### ❌ Avatar không hiển thị
**Kiểm tra:**
- User có upload avatar chưa?
- Nếu chưa, sẽ hiển thị initials (ví dụ: "NA" cho "Nguyen An")

---

## 📊 API Endpoints

### GET /api/chat/messages
```
Lấy danh sách tin nhắn cộng đồng

Headers:
  Authorization: Bearer <token>

Query params:
  limit: number (default: 50)

Response:
{
  "success": true,
  "messages": [
    {
      "id": "string",
      "content": "string",
      "createdAt": "datetime",
      "userId": "string",
      "user": {
        "id": "string",
        "name": "string",
        "avatarUrl": "string?",
        "role": "CANDIDATE|EMPLOYER|ADMIN"
      }
    }
  ]
}
```

### POST /api/chat/messages
```
Gửi tin nhắn mới

Headers:
  Authorization: Bearer <token>
  Content-Type: application/json

Body:
{
  "content": "Nội dung tin nhắn"
}

Response:
{
  "success": true,
  "message": {
    "id": "string",
    "content": "string",
    "createdAt": "datetime",
    "userId": "string",
    "user": {
      "id": "string",
      "name": "string",
      "avatarUrl": "string?",
      "role": "string"
    }
  }
}
```

---

## 🎓 Lưu ý quan trọng

1. **Chat cộng đồng ≠ Private chat**
   - Mọi tin nhắn đều public
   - Tất cả user đều thấy
   - Không có chat riêng tư 1-1

2. **Không có WebSocket (chưa implement)**
   - Dùng polling mỗi 5 giây
   - Có thể upgrade lên Socket.io sau

3. **Giới hạn tin nhắn**
   - Tối đa 500 ký tự/tin nhắn
   - Lấy tối đa 50 tin nhắn gần nhất

4. **Bảo mật**
   - Chỉ authenticated users mới chat được
   - JWT token required
   - No XSS protection (cần sanitize input)

---

## 🚀 Future Improvements

Có thể thêm:
- [ ] WebSocket real-time updates
- [ ] Private messaging (1-1 chat)
- [ ] Group chats
- [ ] File/image attachments
- [ ] Emoji picker
- [ ] Message reactions (like, love, etc.)
- [ ] Delete/edit messages
- [ ] Message search
- [ ] Typing indicators
- [ ] Online status
- [ ] Push notifications

---

**✅ Chat cộng đồng đã hoạt động bình thường!**

Mọi user đăng nhập đều có thể:
- Xem tất cả tin nhắn
- Gửi tin nhắn mới
- Thấy tin nhắn từ mọi người
- Tùy chỉnh giao diện theo ý thích
