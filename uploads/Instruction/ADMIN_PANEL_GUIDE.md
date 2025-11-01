# 🎨 Admin Panel - Complete Guide

## 📋 Overview

Admin Panel hoàn toàn mới với **giao diện hiện đại, sang trọng** và hỗ trợ **Dark/Light Mode** đầy đủ.

## ✨ Features

### 🎯 Core Features

- ✅ **Modern Sidebar Navigation** - Collapsible, responsive, smooth animations
- ✅ **Beautiful Theme Toggle** - Animated switch between Dark/Light mode
- ✅ **Complete CRUD Operations** - Users, Jobs, Companies, Applications, Media
- ✅ **Settings Panel** - Profile, Security, Appearance, Notifications
- ✅ **Real-time Stats** - Dashboard with live statistics
- ✅ **Responsive Design** - Perfect on Desktop, Tablet, Mobile
- ✅ **Theme-Aware Components** - All components adapt to dark/light mode

### 🎨 Theme System

**Dark Mode:**
- Deep slate background with purple/accent gradients
- High contrast for better readability
- Modern glassmorphism effects

**Light Mode:**
- Clean white/gray backgrounds
- Soft shadows and borders
- Professional business look

## 🗺️ Page Structure

### 1. Dashboard (`/admin`)
**Features:**
- Total Users, Active Jobs, Companies, Applications stats
- Recent Users list with role badges
- Recent Jobs with status indicators
- Refresh data button
- Growth metrics (+12%, +8%, etc.)

### 2. Users (`/admin/users`)
**Features:**
- User list with search and role filter
- Role badges (ADMIN, EMPLOYER, CANDIDATE)
- Edit/Delete actions (Admin protected)
- Pagination
- Stats cards: Total Users, Admins, Employers, Candidates

### 3. Jobs (`/admin/jobs`)
**Features:**
- Job listings with company info
- Status management (Active, Closed, Pending)
- Edit/Delete operations
- Job details modal

### 4. Companies (`/admin/companies`)
**Features:**
- Company directory
- Industry categorization
- Employee count
- Company logo display
- CRUD operations

### 5. Applications (`/admin/applications`)
**Features:**
- Application status tracking
- Candidate information
- Job details
- Status change (Pending, Accepted, Rejected)
- Bulk actions

### 6. Media (`/admin/media`)
**Features:**
- Image/file upload
- Media library
- Delete media
- File size and type info

### 7. Settings (`/admin/settings`)
**Tabs:**

#### 📝 Profile
- Full Name
- Email Address
- Phone Number
- Save Changes button

#### 🔒 Security
- Current Password
- New Password
- Confirm Password
- Password visibility toggle
- Change Password action

#### 🎨 Appearance
- Current theme display
- Theme toggle with preview
- Light/Dark mode cards
- Visual theme selector

#### 🔔 Notifications
- Email Notifications toggle
- New User Alerts
- New Job Alerts
- Application Alerts
- System Updates
- Save Preferences

## 🎮 How to Use

### Access Admin Panel

1. **Login as Admin:**
   - Email: `khoacorn938@gmail.com`
   - Password: `KhoaNgo9999`
   - Role: Select either Candidate or Employer (system auto-detects ADMIN)

2. **Navigate:**
   - Use sidebar on desktop
   - Use hamburger menu on mobile
   - Click any menu item to navigate

3. **Toggle Theme:**
   - Click theme toggle in sidebar (desktop)
   - Click theme toggle in header (mobile)
   - Theme persists across sessions

### Manage Users

1. Go to **Users** page
2. Use search bar to find users by name/email
3. Filter by role using dropdown
4. Click **Edit** to modify user
5. Click **Delete** to remove (non-admin only)
6. View pagination at bottom

### Manage Jobs

1. Go to **Jobs** page
2. View all posted jobs
3. Edit job details
4. Change job status
5. Delete expired jobs

### Manage Companies

1. Go to **Companies** page
2. View company listings
3. Edit company information
4. Add/Remove companies

### Manage Applications

1. Go to **Applications** page
2. See all job applications
3. Change application status
4. View candidate details
5. Track application timeline

### Upload Media

1. Go to **Media** page
2. Click upload button
3. Select files
4. View uploaded media
5. Delete if needed

### Configure Settings

1. Go to **Settings** page
2. **Profile Tab:**
   - Update your name, email, phone
   - Click "Save Changes"
3. **Security Tab:**
   - Enter current password
   - Set new password
   - Confirm new password
   - Click "Change Password"
4. **Appearance Tab:**
   - Click theme toggle
   - Select Light or Dark mode
   - See instant preview
5. **Notifications Tab:**
   - Toggle each notification type
   - Click "Save Preferences"

## 🎨 Design System

### Colors

**Primary:** 
- Purple/Violet gradient
- Used for CTAs, active states

**Accent:**
- Complementary color
- Used for highlights

**Background (Dark):**
- `slate-900` to `slate-800` gradient
- Card: `slate-800`
- Border: `slate-700`

**Background (Light):**
- `white` to `gray-50`
- Card: `white`
- Border: `gray-200`

**Text (Dark):**
- Primary: `white`
- Secondary: `slate-400`
- Muted: `slate-500`

**Text (Light):**
- Primary: `slate-900`
- Secondary: `slate-600`
- Muted: `slate-400`

### Components

**Sidebar:**
- Width: 16rem (expanded), 4.5rem (collapsed)
- Transition: Smooth width animation
- Collapse toggle: Floating button

**Cards:**
- Rounded: `lg`
- Border: Subtle
- Shadow: Soft
- Hover: Accent background

**Buttons:**
- Primary: Gradient (primary → accent)
- Outline: Border with transparent bg
- Ghost: No border, hover accent
- Sizes: sm, default, lg

**Badges:**
- Role colors: Red (Admin), Blue (Employer), Green (Candidate)
- Status colors: Green (Active), Yellow (Pending), Red (Rejected)

### Animations

**Framer Motion:**
- Initial: `opacity: 0, y: 20`
- Animate: `opacity: 1, y: 0`
- Transition: Staggered delays (0.1s, 0.2s, etc.)

**Theme Toggle:**
- Icon rotation: 360° (dark), 0° (light)
- Scale pulse: `[1, 1.2, 1]`
- Glow effect: Radial gradient pulse

**Sidebar:**
- Width transition: Spring animation
- Menu items: Slide on hover

## 🛠️ Technical Details

### Tech Stack

- **React 18** - Latest React features
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **shadcn/ui** - High-quality components
- **Radix UI** - Accessible primitives
- **Lucide Icons** - Beautiful icon set

### File Structure

```
client/components/admin/
├── AdminLayout.tsx          # Main layout with sidebar
├── ThemeToggle.tsx          # Theme switcher component
├── AdminDashboard.tsx       # Dashboard page
├── AdminUsers.tsx           # User management
├── AdminJobs.tsx            # Job management
├── AdminCompanies.tsx       # Company management
├── AdminApplications.tsx    # Application tracking
├── AdminMedia.tsx           # Media library
├── AdminSettings.tsx        # Settings page
└── AdminRoute.tsx           # Protected route wrapper
```

### Routing

```typescript
/admin                    → AdminDashboard
/admin/users              → AdminUsers
/admin/jobs               → AdminJobs
/admin/companies          → AdminCompanies
/admin/applications       → AdminApplications
/admin/media              → AdminMedia
/admin/settings           → AdminSettings
```

## 🔐 Security

- ✅ **Role-based access** - Only ADMIN role can access
- ✅ **Protected routes** - AdminRoute wrapper
- ✅ **Token validation** - JWT in localStorage
- ✅ **Delete protection** - Can't delete admin users
- ✅ **Password hashing** - bcrypt on backend

## 📱 Responsive Breakpoints

- **Mobile:** `< 768px` - Hamburger menu, stacked layout
- **Tablet:** `768px - 1024px` - Collapsed sidebar default
- **Desktop:** `> 1024px` - Full sidebar, multi-column

## 🎯 Best Practices

1. **Always use theme-aware colors**
   - ❌ `text-white`, `bg-slate-900`
   - ✅ `text-foreground`, `bg-background`

2. **Use shadcn/ui components**
   - Consistent styling
   - Accessible by default
   - Theme-aware

3. **Animate page transitions**
   - Use Framer Motion
   - Stagger delays for lists
   - Smooth enter/exit

4. **Mobile-first design**
   - Test on mobile first
   - Use responsive classes
   - Hamburger menu on small screens

## 🐛 Troubleshooting

### Theme not switching?
- Check ThemeProvider wraps app
- Verify `useTheme()` hook usage
- Clear localStorage cache

### Sidebar not collapsing?
- Check window width
- Test collapse button
- Verify animation CSS

### Routes not working?
- Check AdminRoute wrapper
- Verify token in localStorage
- Check user role is ADMIN

### Components look broken?
- Rebuild: `npm run build`
- Clear cache: Delete `.vite` folder
- Restart dev server

## 🚀 Future Enhancements

- [ ] Analytics dashboard with charts
- [ ] Export data to CSV/Excel
- [ ] Bulk user operations
- [ ] Email templates management
- [ ] System logs viewer
- [ ] Advanced search filters
- [ ] Drag-and-drop media upload
- [ ] Dark/Light/Auto theme mode
- [ ] Custom color themes
- [ ] Keyboard shortcuts

## 📞 Support

Nếu bạn gặp vấn đề:
1. Check console for errors
2. Verify admin credentials
3. Test in incognito mode
4. Clear browser cache

---

**Built with ❤️ by Khoa Corn**  
*Modern, Beautiful, Functional Admin Panel*
