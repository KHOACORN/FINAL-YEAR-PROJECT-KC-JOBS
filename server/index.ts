import "dotenv/config";
import express from "express";
import cors from "cors";
import passport from "passport";
import path from "path";
import { Role } from "@prisma/client";

// ==================== CONFIG ====================
import { configurePassport } from "./config/passport";

// ==================== MIDDLEWARE ====================
import { requireAuth, requireRole } from "./middleware/auth";

// ==================== CONTROLLERS ====================
import { getJobs, getJobById, createJob, updateJob, deleteJob } from "./controllers/jobsController";
import { getSkills, getSkillById, createSkill, updateSkill, deleteSkill } from "./controllers/skillsController";
import { getCourses, getCourseById, getRecommendedCourses, createCourse, updateCourse, deleteCourse } from "./controllers/coursesController";
import { getApplications, getApplication, createApplication, withdrawApplication, getRecommendedJobs, sendDirectMessage } from "./controllers/applicationController";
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
import { getCompanies, getCompanyById, createCompany, updateCompany, uploadCompanyLogo, uploadLogoMiddleware } from "./routes/companies";
import { getApplicationById, updateApplication, deleteApplication, sendDirectMessage as sendDirectMessageRoute } from "./routes/ApplicationsRoutes";
import userRoutes from "./routes/user";
import adminRoutes from "./routes/admin";
import googleAuthRoutes from "./routes/googleAuth";
import contactRoutes from "./routes/contact";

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

  // ==================== COURSES ====================
  app.get("/api/courses", getCourses);
  app.get("/api/courses/recommended", requireAuth, getRecommendedCourses);
  app.get("/api/courses/:id", getCourseById);
  app.post("/api/courses", requireAuth, createCourse);
  app.put("/api/courses/:id", requireAuth, updateCourse);
  app.delete("/api/courses/:id", requireAuth, deleteCourse);

  // ==================== JOBS ====================
  app.get("/api/jobs", getJobs);
  app.get("/api/jobs/:id", getJobById);
  app.post("/api/jobs", requireAuth, requireRole([Role.EMPLOYER, Role.ADMIN]), createJob);
  app.put("/api/jobs/:id", requireAuth, updateJob);
  app.delete("/api/jobs/:id", requireAuth, deleteJob);

  // ==================== COMPANIES ====================
  app.get("/api/companies", getCompanies);
  app.get("/api/companies/:id", getCompanyById);
  app.post("/api/companies", requireAuth, requireRole([Role.EMPLOYER, Role.ADMIN]), createCompany);
  app.put("/api/companies/:id", requireAuth, updateCompany);
  // Route for uploading company logo
  app.post("/api/companies/:id/logo", requireAuth, uploadLogoMiddleware.single('logo'), uploadCompanyLogo);

  // ==================== ADMIN ====================
  app.use("/api/admin", adminRoutes);
  app.get("/api/admin/health", requireAuth, requireRole([Role.ADMIN]), (_req, res) => res.json({ ok: true }));

  // Contact routes
  app.use('/api/contact', contactRoutes);

  return app;
}