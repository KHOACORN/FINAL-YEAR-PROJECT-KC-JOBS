# Connect Jobs - Job Board & Talent Platform

A modern full-stack job board application with Google OAuth integration, built with React, Express, Prisma, and TypeScript.

## 🚀 Features

### Core Features
- ✅ **User Authentication**: Local (email/password) + Google OAuth 2.0
- ✅ **Role-Based Access Control**: Candidate, Employer, Admin
- ✅ **Job Management**: Create, browse, search, and apply for jobs
- ✅ **Company Profiles**: Company pages with job listings
- ✅ **User Profiles**: Profile management, CV upload, skills tracking
- ✅ **Course Recommendations**: Personalized course suggestions based on skill gaps
- ✅ **Admin Dashboard**: Full admin panel for managing users, jobs, companies
- ✅ **Internationalization (i18n)**: Multi-language support with i18next

### Technical Features
- ✅ **Type-Safe API**: Shared TypeScript types between client and server
- ✅ **Database ORM**: Prisma with SQLite (easily switchable to PostgreSQL/MySQL)
- ✅ **Real-time Validation**: Zod schema validation with i18n error messages
- ✅ **Modern UI**: Radix UI components + TailwindCSS + Framer Motion
- ✅ **File Uploads**: CV and avatar uploads with proper validation
- ✅ **JWT Authentication**: Secure token-based auth with 7-day expiration

## 📦 Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: React Router 6 (SPA mode)
- **Styling**: TailwindCSS 3 + Radix UI
- **State Management**: React Query (TanStack Query)
- **Forms**: React Hook Form + Zod validation
- **Animations**: Framer Motion
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js with Express 5
- **Database**: Prisma ORM with SQLite
- **Authentication**: Passport.js (Local + Google OAuth)
- **Validation**: Zod
- **File Uploads**: Multer
- **Password Hashing**: bcrypt

### Development
- **Build Tool**: Vite 7
- **Package Manager**: pnpm
- **Testing**: Vitest
- **TypeScript**: Strict mode enabled
- **Code Quality**: Prettier

## 🛠️ Installation

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm

### Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd khoango-main
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Set up environment variables**
Create a `.env` file in the root directory:
```env
# Database
DATABASE_URL="file:./dev.db"

# JWT Secret (change in production!)
JWT_SECRET="your-secret-key-change-in-production"

# Google OAuth (get from Google Cloud Console)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GOOGLE_CALLBACK_URL="http://localhost:8080/api/auth/google/callback"

# Optional
CLIENT_URL="http://localhost:8080"
PING_MESSAGE="pong"
```

4. **Set up the database**
```bash
# Generate Prisma Client
pnpm prisma:generate

# Push schema to database
pnpm prisma:push

# (Optional) Seed database with sample data
pnpm prisma:seed
```

5. **Start development server**
```bash
pnpm dev
```

The application will be available at `http://localhost:8080`

## 📚 Google OAuth Setup

See [GOOGLE_OAUTH_SETUP.md](./GOOGLE_OAUTH_SETUP.md) for detailed instructions on setting up Google OAuth credentials.

**Quick Steps:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:8080/api/auth/google/callback`
6. Copy Client ID and Secret to `.env`

## 📖 Project Structure

```
khoango-main/
├── client/                    # React frontend
│   ├── pages/                # Page components
│   │   ├── Landing.tsx       # Landing page
│   │   ├── Auth.tsx          # Login/Register page
│   │   ├── Home.tsx          # User home page
│   │   ├── Jobs.tsx          # Job listings
│   │   ├── JobDetail.tsx     # Job details
│   │   ├── Companies.tsx     # Company listings
│   │   ├── Courses.tsx       # Course recommendations
│   │   ├── UserProfile.tsx   # User profile page
│   │   ├── UserDashboard.tsx # User dashboard
│   │   └── AdminPage.tsx     # Admin dashboard
│   ├── components/           # Reusable components
│   │   ├── ui/               # UI component library
│   │   ├── Layout.tsx        # Main layout
│   │   ├── AuthProvider.tsx  # Auth context
│   │   └── ProtectedRoute.tsx# Route guard
│   ├── App.tsx               # Main app with routing
│   └── global.css            # Global styles
│
├── server/                    # Express backend
│   ├── config/               # Configuration
│   │   └── passport.ts       # Passport strategies
│   ├── controllers/          # Business logic
│   │   ├── adminController.ts
│   │   ├── jobsController.ts
│   │   ├── skillsController.ts
│   │   ├── coursesController.ts
│   │   └── userController.ts
│   ├── middleware/           # Express middleware
│   │   ├── auth.ts           # JWT authentication
│   │   └── adminAuth.ts      # Admin authentication
│   ├── routes/               # API routes
│   │   ├── auth.ts           # Local auth routes
│   │   ├── googleAuth.ts     # Google OAuth routes
│   │   ├── user.ts           # User routes
│   │   ├── admin.ts          # Admin routes
│   │   └── companies.ts      # Company routes
│   └── index.ts              # Express app setup
│
├── prisma/                    # Database
│   ├── schema.prisma         # Prisma schema
│   ├── seed.ts               # Database seeding
│   └── migrations/           # Migration history
│
├── shared/                    # Shared types
│   └── api.ts                # API interfaces
│
└── uploads/                   # User uploads
    ├── avatars/              # User avatars
    └── cvs/                  # User CVs
```

## 🎯 Available Scripts

```bash
# Development
pnpm dev                 # Start dev server (port 8080)
pnpm typecheck           # TypeScript type checking

# Database
pnpm prisma:generate     # Generate Prisma Client
pnpm prisma:push         # Push schema to database
pnpm prisma:seed         # Seed database with sample data
pnpm db:setup            # Complete database setup
pnpm db:studio           # Open Prisma Studio GUI
pnpm db:reset            # Reset database (WARNING: deletes all data)

# Build & Production
pnpm build               # Build for production
pnpm build:client        # Build client only
pnpm build:server        # Build server only
pnpm start               # Start production server

# Code Quality
pnpm format.fix          # Format code with Prettier
pnpm test                # Run tests
```

## 🔑 API Routes

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with email/password
- `GET /api/auth/google` - Initiate Google OAuth
- `GET /api/auth/google/callback` - Google OAuth callback

### User
- `GET /api/me` - Get current user
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `GET /api/user/skills` - Get user skills
- `POST /api/user/skills` - Add skill
- `DELETE /api/user/skills/:id` - Remove skill
- `GET /api/user/cvs` - Get user CVs
- `POST /api/user/cvs` - Upload CV
- `DELETE /api/user/cvs/:id` - Delete CV

### Jobs
- `GET /api/jobs` - List all jobs
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs` - Create job (Employer/Admin only)
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job

### Companies
- `GET /api/companies` - List all companies
- `GET /api/companies/:id` - Get company details
- `POST /api/companies` - Create company (Employer/Admin only)
- `PUT /api/companies/:id` - Update company

### Admin
- `GET /api/admin/dashboard/stats` - Dashboard statistics
- `GET /api/admin/users` - List all users
- `GET /api/admin/jobs` - List all jobs
- `GET /api/admin/companies` - List all companies

## 🎨 UI Components

The project includes a comprehensive UI component library built with Radix UI and TailwindCSS:

- **Forms**: Input, Select, Checkbox, Radio, Switch, Textarea
- **Data Display**: Table, Card, Badge, Avatar, Separator
- **Feedback**: Alert, Toast, Dialog, Alert Dialog
- **Navigation**: Tabs, Accordion, Dropdown Menu, Navigation Menu
- **Layout**: Scroll Area, Resizable Panels
- **Others**: Button, Tooltip, Popover, Calendar, Command Palette

## 🌍 Internationalization

The app supports multiple languages using i18next:

- English (en-us)
- Vietnamese (vi)

Translation files are located in `client/i18n.ts`.

## 🔒 Security

- ✅ **Password Hashing**: bcrypt with salt rounds
- ✅ **JWT Tokens**: 7-day expiration, HTTP-only recommended
- ✅ **Input Validation**: Zod schema validation on all endpoints
- ✅ **CORS**: Configured for development
- ✅ **File Upload Limits**: 10MB max file size
- ✅ **SQL Injection Protection**: Prisma parameterized queries

## 📄 Database Schema

Main models:
- **User**: User accounts with roles (CANDIDATE, EMPLOYER, ADMIN)
- **Job**: Job postings
- **Company**: Company profiles
- **Skill**: Skills catalog
- **Course**: Learning courses
- **Application**: Job applications
- **CV**: User resumes
- **SavedJob**: Bookmarked jobs

See `prisma/schema.prisma` for the complete schema.

## 🚀 Deployment

### Production Build
```bash
pnpm build
pnpm start
```

### Environment Variables (Production)
```env
DATABASE_URL="postgresql://..." # Switch to PostgreSQL for production
JWT_SECRET="use-a-strong-random-secret"
GOOGLE_CLIENT_ID="production-client-id"
GOOGLE_CLIENT_SECRET="production-client-secret"
GOOGLE_CALLBACK_URL="https://yourdomain.com/api/auth/google/callback"
CLIENT_URL="https://yourdomain.com"
```

### Deployment Platforms
- **Vercel**: Frontend + Serverless functions
- **Netlify**: Static frontend + Functions
- **Railway**: Full-stack deployment
- **Heroku**: Full-stack deployment
- **Docker**: Containerized deployment

## 📝 Code Optimization

This project has been optimized for maintainability. See [OPTIMIZATION_SUMMARY.md](./OPTIMIZATION_SUMMARY.md) for details on:
- Removed duplicate files (~900 lines of code)
- Organized import structure
- Added JSDoc documentation
- Clean route organization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📜 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with [Fusion Starter](https://github.com/fusion-starter)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)

---

**Happy Coding! 🎉**
