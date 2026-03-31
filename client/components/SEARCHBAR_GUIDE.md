# 🎯 SearchBar Component - Professional Version

## ✨ Tính năng mới

### 1. **Keyboard Shortcuts**
- `Ctrl+K` (hoặc `Cmd+K` trên Mac): Focus vào thanh tìm kiếm
- `↑/↓`: Di chuyển trong kết quả
- `Enter`: Chọn kết quả đang highlight
- `Escape`: Đóng search dropdown

### 2. **Recent Searches**
- Tự động lưu 5 tìm kiếm gần đây vào localStorage
- Hiển thị khi chưa nhập query
- Có thể xóa từng search riêng lẻ

### 3. **Advanced Filtering**
- Tabs filter: Tất cả, Công việc, Công ty, Kỹ năng
- Thống kê số lượng kết quả cho mỗi loại
- Badge hiển thị count rõ ràng

### 4. **Enhanced Results Display**
- Logo công ty cho jobs/companies
- Mô tả ngắn cho mỗi kết quả
- Metadata chi tiết:
  - 📍 Địa điểm
  - 💰 Mức lương
  - ⏰ Thời gian đăng (relative time)
  - 👥 Số ứng viên

### 5. **Professional UI/UX**
- Animation mượt mà với Framer Motion
- Highlight từ khóa tìm kiếm
- Hover states rõ ràng
- Responsive design
- Dark mode support

## 📋 Cấu trúc dữ liệu

### SearchResult Interface
```typescript
interface SearchResult {
  id: string;
  title: string;
  type: 'job' | 'company' | 'skill';
  subtitle?: string;
  description?: string;
  logoUrl?: string;
  metadata?: {
    location?: string;
    salary?: string;
    industry?: string;
    category?: string;
    postedAt?: string;
    applicants?: number;
  };
}
```

### SearchStats Interface
```typescript
interface SearchStats {
  jobs: number;
  companies: number;
  skills: number;
}
```

## 🎨 Customization

### Thay đổi số lượng kết quả tối đa
```typescript
// Trong performSearch function
const jobResults: SearchResult[] = jobsResponse.jobs.slice(0, 5) // Đổi số này
const companyResults: SearchResult[] = companiesResponse.companies.slice(0, 5)
const skillResults: SearchResult[] = skillsResponse.data.slice(0, 5)
```

### Thay đổi số lượng recent searches
```typescript
setRecentSearches(searches.slice(0, 5)) // Đổi số này
```

### Custom tabs filter
```tsx
<TabsList className="grid w-full grid-cols-4 bg-muted/50">
  <TabsTrigger value="all">Tất cả</TabsTrigger>
  <TabsTrigger value="jobs">Công việc</TabsTrigger>
  <TabsTrigger value="companies">Công ty</TabsTrigger>
  <TabsTrigger value="skills">Kỹ năng</TabsTrigger>
  {/* Thêm tab mới ở đây */}
</TabsList>
```

## 🔧 Troubleshooting

### Lỗi thường gặp

#### 1. Không hiển thị recent searches
- Kiểm tra localStorage key: `'recentSearches'`
- Clear localStorage và test lại

#### 2. Keyboard shortcuts không hoạt động
- Kiểm tra conflict với app khác
- Đảm bảo input được focus

#### 3. Stats không hiển thị đúng
- Kiểm tra API response format
- Đảm bảo các fields: `jobs.length`, `companies.length`, `skills.length`

## 📱 Responsive Design

- Mobile: Hiển thị đơn giản hóa
- Desktop: Full features với badges và stats
- Tablet: Adaptive layout

## 🌐 Localization

Component sử dụng `react-i18next` cho internationalization:

```typescript
t("search.placeholder", "Tìm kiếm...")
t("search.type.job", "Công việc")
t("search.loading", "Đang tìm kiếm...")
```

## 🚀 Performance Tips

1. **Debounce search**: 300ms delay trước khi gọi API
2. **Limit results**: Chỉ hiển thị 5 kết quả mỗi loại
3. **Lazy loading**: Tabs content chỉ load khi active
4. **Memoization**: Có thể thêm React.memo cho performance

## 🎯 Best Practices

1. **Always provide fallback text** cho translations
2. **Handle errors gracefully** trong API calls
3. **Clear cache** khi cần thiết
4. **Test keyboard navigation** trên mọi browser

## 📊 Metrics to Track

- Search queries per day
- Most searched terms
- Click-through rate on results
- Average search depth (how many results users view)

---

**Version**: 2.0.0  
**Last Updated**: 2026-03-29  
**Author**: AI Assistant
