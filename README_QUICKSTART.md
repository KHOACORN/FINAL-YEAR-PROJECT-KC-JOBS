# 🚀 QUICK START GUIDE - KC JOBS PLATFORM

## ⚡ Quick Setup (3 Steps)

### Step 1: Clone the Project

```bash
# Open terminal and clone the repository
git clone https://github.com/KHOACORN/FINAL-YEAR-PROJECT-KC-JOBS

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

**📝 Create `.env` file manually (if needed):**

If `cp .env.example .env` doesn't work, create a new file named `.env` in the project root and add:

```env
# Server Configuration
PORT=8080
NODE_ENV=development

# Database Configuration (SQLite)
DATABASE_URL="file:./prisma/dev.db"

# JWT Secret (change in production!)
JWT_SECRET="your-super-secret-jwt-key-change-in-production"

# Google OAuth (Optional - can leave empty for local development)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GOOGLE_CALLBACK_URL="http://localhost:8080/api/auth/google/callback"

# Email Service (Optional - can leave empty for local development)
EMAIL_SERVICE="gmail"
EMAIL_USER=""
EMAIL_PASSWORD=""
EMAIL_FROM="KC Jobs <noreply@kcjobs.com>"

# Cloudinary for Image Upload (Optional - can leave empty)
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Client URLs
CLIENT_URL="http://localhost:8080"
API_URL="http://localhost:8080"
```

> **Note:** Only `PORT`, `DATABASE_URL`, and `JWT_SECRET` are required for local development. Other fields can be left empty or filled later.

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