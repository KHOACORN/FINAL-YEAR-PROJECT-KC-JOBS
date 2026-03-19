import "dotenv/config";
import express from "express";
import cors from "cors";
import passport from "passport";
import path from "path";
import { Role } from "@prisma/client";

// ==================== CONFIG ====================
import { configurePassport } from "./config/passport";

// ==================== MIDDLEWARE ====================
import { requireAuth, requireRole, optionalAuth } from "./middleware/auth";

// ==================== CONTROLLERS ====================
import { getJobs, getJobById, createJob, updateJob, deleteJob, getSuggestedCandidates } from "./controllers/jobsController";
import { getSkills, getSkillById, createSkill, updateSkill, deleteSkill, seedSkills } from "./controllers/skillsController";
import { getCourses, getCourseById, getRecommendedCourses, createCourse, updateCourse, deleteCourse } from "./controllers/coursesController";
import { getApplications, getApplication, createApplication, withdrawApplication, getRecommendedJobs, sendDirectMessage, respondToApplication } from "./controllers/applicationController";
import {
  createContactMessage,
  getContactMessages,
  getContactMessageById,
  updateContactMessageStatus,
  deleteContactMessage,
} from './controllers/contactController';
import { getAllCandidates, getProfile, getCurrentUserProfile } from "./controllers/userController";

// ==================== ROUTES ====================
import { handleDemo } from "./routes/demo";
import { postLogin, postRegister } from "./routes/auth";
import { getMe, postApply, postUploadCV } from "./routes/protected";
import { getCompanies, getCompanyById, createCompany, updateCompany, uploadCompanyLogo, deleteCompanyLogo, deleteCompany, uploadLogoMiddleware, uploadLogoTemp } from "./routes/companies";
import { getApplicationById, updateApplication, deleteApplication, sendDirectMessage as sendDirectMessageRoute } from "./routes/ApplicationsRoutes";
import { getVerifyEmail, postVerifyEmail, postResendVerification } from "./routes/verifyEmail";
import { uploadJobImageRoute, uploadJobImageForNewJobRoute } from "./routes/jobImages";
import userRoutes from "./routes/user";
import adminRoutes from "./routes/admin";
import googleAuthRoutes from "./routes/googleAuth";
import contactRoutes from "./routes/contact";
import blogRoutes from "./routes/blog";
import chatRoutes from "./routes/chat";

/**
 * Creates and configures the Express application
 * @returns {express.Application} Configured Express app
 */
export function createServer() {
  const app = express();

  // ==================== CONFIGURATION ====================
  configurePassport();

  // ==================== MIDDLEWARE ====================
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(passport.initialize());
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // ==================== HEALTH & DEMO ====================
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });
  app.get("/api/demo", handleDemo);

  // ==================== AUTHENTICATION ====================
  app.post("/api/auth/register", postRegister);
  app.post("/api/auth/login", postLogin);
  app.use("/api/auth", googleAuthRoutes);

  // ==================== PROTECTED USER ROUTES ====================
  app.get("/api/me", requireAuth, getMe);
  app.post("/api/upload-cv", requireAuth, ...postUploadCV);
  app.post("/api/applications", requireAuth, createApplication);
  app.get("/api/applications", requireAuth, getApplications);
  app.get("/api/applications/:id", requireAuth, getApplication);
  app.put("/api/applications/:id", requireAuth, updateApplication);
  app.delete("/api/applications/:id", requireAuth, deleteApplication);
  // Route for sending direct messages from employer to candidate
  app.post("/api/applications/message", requireAuth, sendDirectMessageRoute);
  // Route for responding to applications (new)
  app.post("/api/applications/:id/response", requireAuth, respondToApplication);
  
  // Route for getting all candidates (for employers)
  app.get("/api/candidates", requireAuth, getAllCandidates);
  // Route for getting user by ID
  app.get("/api/users/:id", requireAuth, getProfile);
  // Route for getting current user profile
  app.get("/api/user/profile", requireAuth, getCurrentUserProfile);

  // ==================== USER ROUTER ====================
  // Profile, skills, CVs, dashboard, saved jobs, applications
  app.use("/api/user", userRoutes);

  // ==================== SKILLS ====================
  app.get("/api/skills", getSkills);
  app.get("/api/skills/:id", getSkillById);
  app.post("/api/skills", requireAuth, requireRole([Role.ADMIN]), createSkill);
  app.put("/api/skills/:id", requireAuth, requireRole([Role.ADMIN]), updateSkill);
  app.delete("/api/skills/:id", requireAuth, requireRole([Role.ADMIN]), deleteSkill);
  // Seed skills endpoint
  app.post("/api/skills/seed", requireAuth, requireRole([Role.ADMIN]), seedSkills);

  // ==================== COURSES ====================
  app.get("/api/courses", getCourses);
  app.get("/api/courses/recommended", requireAuth, getRecommendedCourses);
  app.get("/api/courses/:id", getCourseById);
  app.post("/api/courses", requireAuth, createCourse);
  app.put("/api/courses/:id", requireAuth, updateCourse);
  app.delete("/api/courses/:id", requireAuth, deleteCourse);

  // ==================== JOBS ====================
  app.get("/api/jobs", optionalAuth, getJobs);
  app.get("/api/jobs/:id", getJobById);
  app.post("/api/jobs", requireAuth, requireRole([Role.EMPLOYER, Role.ADMIN]), createJob);
  app.put("/api/jobs/:id", requireAuth, updateJob);
  app.delete("/api/jobs/:id", requireAuth, deleteJob);
  // New route for getting suggested candidates for a job
  app.get("/api/jobs/:id/candidates", requireAuth, requireRole([Role.EMPLOYER, Role.ADMIN]), getSuggestedCandidates);

  // ==================== COMPANIES ====================
  app.get("/api/companies", getCompanies);
  app.get("/api/companies/:id", getCompanyById);
  app.post("/api/companies", requireAuth, requireRole([Role.EMPLOYER, Role.ADMIN]), createCompany);
  app.put("/api/companies/:id", requireAuth, updateCompany);
  app.delete("/api/companies/:id", requireAuth, deleteCompany);
  // Route for uploading company logo
  app.post("/api/companies/:id/logo", requireAuth, uploadLogoMiddleware.single('logo'), uploadCompanyLogo);
  // Route for deleting company logo
  app.delete("/api/companies/:id/logo", requireAuth, deleteCompanyLogo);
  // Route for uploading company logo temporarily (before company creation)
  app.post("/api/companies/upload-logo-temp", requireAuth, uploadLogoMiddleware.single('image'), uploadLogoTemp);

  // ==================== ADMIN ====================
  app.use("/api/admin", adminRoutes);
  app.get("/api/admin/health", requireAuth, requireRole([Role.ADMIN]), (_req, res) => res.json({ ok: true }));

  // ==================== BLOG ====================
  app.use("/api/blogs", blogRoutes);

  // Contact routes
  app.use('/api/contact', contactRoutes);

  // Chat routes
  app.use('/api/chat', chatRoutes);
  
    // ==================== EMAIL VERIFICATION ====================
    app.get('/api/verify-email', getVerifyEmail);
    app.post('/api/verify-email', postVerifyEmail);
    app.post('/api/resend-verification', postResendVerification);
    
    // ==================== JOB IMAGES ====================
    app.post('/api/jobs/:id/image', requireAuth, ...uploadJobImageRoute);
    app.post('/api/jobs/temp-image', requireAuth, ...uploadJobImageForNewJobRoute);

  return app;
}