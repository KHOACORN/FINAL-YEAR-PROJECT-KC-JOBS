# 🚀 QUICK START GUIDE - KC JOBS PLATFORM

## ⚡ Quick Setup (3 Steps)

### Step 1: Clone the Project

```bash
# Open terminal and clone the repository
git clone https://github.com/your-username/khoango-main.git

# Navigate into the project folder
cd khoango-main
```

---

### Step 2: Install Dependencies & Setup

```bash
# Install all required packages
npm install

# Copy environment configuration
cp .env.example .env

# Setup database
npx prisma migrate dev
npx prisma generate

# Seed sample data (optional but recommended)
npx tsx prisma/seed.ts
```

---

### Step 3: Run the Application

```bash
# Start development server
npm run dev
```

**✅ Server will start at:** `http://localhost:8080`

Open your browser and visit: **http://localhost:8080**

---

## 👥 Demo Accounts

### Admin Account
```
Email: khoacorn938@gmail.com
Password: ********
Access: /admin
```

### Candidate Account
```
Email: candidate@test.com
Password: password123
Access: /user/dashboard
```

### Employer Account
```
Email: employer@test.com
Password: password123
Access: /employer/dashboard
```

---

## 📱 Main Features by Role

### 👤 Guest (Not Logged In)
- Browse job listings
- Search jobs by keyword, location
- Filter by salary, job type, experience level
- View company profiles
- Read blog articles

### 🎯 Candidate (Job Seeker)
- ✅ Apply for jobs
- ✅ Upload CV/Resume
- ✅ Save favorite jobs
- ✅ Track application status
- ✅ Get job recommendations
- ✅ Chat with employers
- ✅ Manage profile & skills

**Path:** Login → Dashboard → Browse Jobs → Apply

### 🏢 Employer (Recruiter)
- ✅ Post job listings
- ✅ Manage company profile
- ✅ View applications
- ✅ Search candidates
- ✅ Chat with applicants
- ✅ Track job performance

**Path:** Login → Employer Dashboard → Post Job → Review Applications

### 👨‍💼 Administrator
- ✅ Manage users
- ✅ Approve/reject jobs
- ✅ View analytics
- ✅ Moderate content
- ✅ System settings

**Path:** Login → /admin → Dashboard

---

## 🎯 Common Tasks

### First Time Setup
```bash
npm install                    # Install dependencies
cp .env.example .env          # Create environment file
npx prisma migrate dev        # Setup database
npx prisma generate           # Generate Prisma client
npx tsx prisma/seed.ts        # Add sample data
npm run dev                   # Start server
```

### Daily Development
```bash
npm run dev                   # Start dev server (port 8080)
```

### Reset Database (if needed)
```bash
rm prisma/dev.db              # Delete database (Windows: del prisma\dev.db)
npx prisma migrate dev        # Re-create
npx tsx prisma/seed.ts        # Re-seed data
```

---

## 🌐 Available Routes

| Route | Description | Access |
|-------|-------------|--------|
| `/` | Homepage | Everyone |
| `/jobs` | Browse jobs | Everyone |
| `/companies` | Company listings | Everyone |
| `/blog` | Blog articles | Everyone |
| `/login` | Login page | Everyone |
| `/auth` | Register page | Everyone |
| `/user/dashboard` | Candidate dashboard | Candidates only |
| `/employer/dashboard` | Employer dashboard | Employers only |
| `/admin` | Admin panel | Admins only |

---

## 🔧 Troubleshooting

### ❌ Port already in use
```bash
# Change port in .env file
PORT=3000

# Then restart: npm run dev
```

### ❌ Database errors
```bash
# Reset database
rm prisma/dev.db
npx prisma migrate dev
npx tsx prisma/seed.ts
```

### ❌ Can't login
```bash
# Make sure you ran seed script:
npx tsx prisma/seed.ts

# Use demo accounts above
```

---

## 📞 Need Help?

1. Check if server is running: `http://localhost:8080`
2. Clear browser cache and try again
3. Check browser console for errors (F12)
4. Restart development server

---

**That's it! You're ready to go! 🎉**

Happy coding! 
