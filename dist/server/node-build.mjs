import "dotenv/config";
import * as path from "path";
import path__default from "path";
import express, { Router } from "express";
import cors from "cors";
import passport from "passport";
import { PrismaClient, Role } from "@prisma/client";
import { Strategy } from "passport-google-oauth20";
import jwt from "jsonwebtoken";
import { z } from "zod";
import * as fs from "fs";
import * as bcrypt from "bcrypt";
import nodemailer from "nodemailer";
import multer from "multer";
import path$1 from "node:path";
import fs$1 from "node:fs";
import { v2 } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
const prisma$9 = new PrismaClient();
process.env.JWT_SECRET || "your-secret-key-change-in-production";
function configurePassport() {
  passport.use(
    new Strategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || "http://localhost:8080/api/auth/google/callback",
        passReqToCallback: true,
        // Enable passing request to callback
        scope: ["profile", "email"]
      },
      async (req, accessToken, refreshToken, profile, done) => {
        try {
          console.log("=== Google OAuth Callback ===");
          console.log("Profile:", profile);
          console.log("State (role) from req.query:", req.query.state);
          const email = profile.emails?.[0]?.value;
          const name = profile.displayName;
          const googleId = profile.id;
          const avatarUrl = profile.photos?.[0]?.value;
          let role = req.query.state || "CANDIDATE";
          console.log("Role extracted:", role);
          if (!email) {
            console.error("No email found in Google profile");
            return done(new Error("No email found in Google profile"));
          }
          let user = await prisma$9.user.findUnique({
            where: { email }
          });
          if (user) {
            console.log("Existing user found:", user.email, "Role:", user.role);
            if (!user.googleId) {
              console.log("Linking Google account to existing user");
              user = await prisma$9.user.update({
                where: { id: user.id },
                data: {
                  googleId,
                  authProvider: "google",
                  avatarUrl: avatarUrl || user.avatarUrl
                }
              });
            } else {
              console.log("User already has Google ID linked");
            }
          } else {
            console.log("Creating new user with role:", role);
            user = await prisma$9.user.create({
              data: {
                email,
                name,
                googleId,
                authProvider: "google",
                avatarUrl,
                passwordHash: "",
                // Empty for Google OAuth users
                role,
                isActive: true
              }
            });
          }
          console.log("Authentication successful for user:", user.id);
          return done(null, user);
        } catch (error) {
          console.error("Google OAuth error:", error);
          return done(error);
        }
      }
    )
  );
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await prisma$9.user.findUnique({
        where: { id }
      });
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
}
const JWT_SECRET$2 = process.env.JWT_SECRET || "your-secret-key-change-in-production";
function isAuthenticated(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Authentication required",
        message: "No token provided"
      });
    }
    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, JWT_SECRET$2);
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role
    };
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        error: "Invalid token",
        message: "The provided token is invalid or expired"
      });
    }
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        error: "Token expired",
        message: "Your session has expired. Please login again"
      });
    }
    console.error("Authentication error:", error);
    res.status(500).json({
      error: "Authentication failed",
      message: "An error occurred during authentication"
    });
  }
}
const requireAuth = isAuthenticated;
function requireRole(allowedRoles) {
  return (req, res, next) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({
          error: "Authentication required",
          message: "Please login to access this resource"
        });
      }
      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          error: "Access denied",
          message: `Only ${allowedRoles.join(" or ")} can access this resource`
        });
      }
      next();
    } catch (error) {
      console.error("requireRole middleware error:", error);
      res.status(500).json({
        error: "Authorization check failed",
        message: "An error occurred while checking permissions"
      });
    }
  };
}
function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next();
    }
    const token = authHeader.substring(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET$2);
      req.user = {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role
      };
    } catch (error) {
      console.log("Optional auth: Invalid token");
    }
    next();
  } catch (error) {
    console.error("Optional auth error:", error);
    next();
  }
}
const prisma$8 = globalThis.prisma || new PrismaClient({
  log: ["error"]
});
process.on("beforeExit", async () => {
  await prisma$8.$disconnect();
});
const jobSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  location: z.string().optional(),
  type: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "REMOTE"]),
  experienceLevel: z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD", "EXECUTIVE"]).default("MID"),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  imageUrl: z.string().optional(),
  // Add imageUrl field for job-specific image
  deadline: z.string().datetime().optional(),
  industryId: z.string().optional(),
  skills: z.array(z.string()).optional(),
  company: z.string().optional()
  // Add optional company field for association
});
const getJobs = async (req, res) => {
  try {
    const {
      title,
      location,
      type,
      experienceLevel,
      salaryMin,
      salaryMax,
      industryId,
      skillIds,
      page = "1",
      limit = "10"
    } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;
    const where = { isActive: true };
    const user = req.user;
    console.log("[DEBUG] getJobs - User:", user ? { userId: user.userId, role: user.role } : "No user");
    console.log("[DEBUG] getJobs - Request query:", req.query);
    if (user && user?.role === "EMPLOYER") {
      console.log("[DEBUG] getJobs - Employer detected, filtering by companies...");
      const userCompanies = await prisma$8.userCompany.findMany({
        where: { userId: user.userId },
        select: { companyId: true }
      });
      console.log("[DEBUG] getJobs - User companies count:", userCompanies.length);
      const companyIds = userCompanies.map((uc) => uc.companyId);
      console.log("[DEBUG] getJobs - Company IDs:", companyIds);
      if (companyIds.length === 0) {
        console.log("[DEBUG] getJobs - Employer has no companies, returning empty. This is expected for new employers who haven't created a company yet.");
        return res.json({
          jobs: [],
          pagination: {
            total: 0,
            page: pageNum,
            limit: limitNum,
            totalPages: 0
          }
        });
      }
      where.companyId = { in: companyIds };
      console.log("[DEBUG] getJobs - Filtering by company IDs:", companyIds);
    } else if (user && user?.role !== "ADMIN") {
      console.log("[DEBUG] getJobs - Non-employer user (role: " + user?.role + "), returning empty");
      return res.json({
        jobs: [],
        pagination: {
          total: 0,
          page: pageNum,
          limit: limitNum,
          totalPages: 0
        }
      });
    } else {
      console.log("[DEBUG] getJobs - No user or ADMIN, showing all active jobs");
    }
    if (title) where.title = { contains: title };
    if (location) where.location = { contains: location };
    if (type) where.type = type;
    if (experienceLevel) where.experienceLevel = experienceLevel;
    if (salaryMin) where.salaryMin = { gte: parseInt(salaryMin) };
    if (salaryMax) where.salaryMax = { lte: parseInt(salaryMax) };
    if (industryId) where.industryId = industryId;
    if (skillIds) {
      const skillIdArray = skillIds.split(",");
      where.skills = {
        some: {
          skillId: { in: skillIdArray }
        }
      };
    }
    const total = await prisma$8.job.count({ where });
    const jobs = await prisma$8.job.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logoUrl: true
          }
        },
        industry: {
          select: {
            id: true,
            name: true
          }
        },
        skills: {
          include: {
            skill: true
          }
        }
      },
      skip,
      take: limitNum,
      orderBy: { createdAt: "desc" }
    });
    const formattedJobs = jobs.map((job) => ({
      ...job,
      skills: job.skills.map((js) => js.skill)
    }));
    return res.json({
      jobs: formattedJobs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return res.status(500).json({ error: "Failed to fetch jobs" });
  }
};
const getJobById = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await prisma$8.job.findUnique({
      where: { id },
      include: {
        company: true,
        industry: true,
        skills: {
          include: {
            skill: true
          }
        }
      }
    });
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    const formattedJob = {
      ...job,
      skills: job.skills.map((js) => js.skill)
    };
    return res.json(formattedJob);
  } catch (error) {
    console.error("Error fetching job:", error);
    return res.status(500).json({ error: "Failed to fetch job" });
  }
};
const createJob = async (req, res) => {
  try {
    console.log("📝 [CREATE JOB] Starting...");
    console.log("📝 [CREATE JOB] Request body:", JSON.stringify(req.body, null, 2));
    const user = req.user;
    if (!user || !user.userId) {
      console.error("❌ [CREATE JOB] No user found in request");
      return res.status(401).json({ error: "Unauthorized - Please login" });
    }
    console.log("👤 [CREATE JOB] User:", { userId: user.userId, role: user.role });
    if (user.role !== "EMPLOYER" && user.role !== "ADMIN") {
      console.error("❌ [CREATE JOB] Invalid role:", user.role);
      return res.status(403).json({ error: "Only employers can create jobs" });
    }
    const userCompanies = await prisma$8.userCompany.findMany({
      where: { userId: user.userId },
      include: { company: true }
    });
    console.log("🏢 [CREATE JOB] User companies:", userCompanies.map((uc) => uc.company.name));
    let companyId;
    if (req.body.companyId) {
      const hasAccess = userCompanies.some((uc) => uc.companyId === req.body.companyId);
      if (!hasAccess) {
        return res.status(403).json({ error: "You do not have access to this company" });
      }
      companyId = req.body.companyId;
    } else if (req.body.company) {
      let userCompany = userCompanies.find((uc) => uc.company.name === req.body.company);
      if (!userCompany) {
        let company = await prisma$8.company.findFirst({
          where: { name: req.body.company }
        });
        if (!company) {
          company = await prisma$8.company.create({
            data: {
              name: req.body.company
              // Add other default fields as needed
            }
          });
          console.log("🏢 [CREATE JOB] Created new company:", company.name);
        }
        const newUserCompany = await prisma$8.userCompany.create({
          data: {
            userId: user.userId,
            companyId: company.id,
            role: "OWNER"
          }
        });
        companyId = company.id;
      } else {
        companyId = userCompany.companyId;
      }
    } else if (userCompanies.length > 0) {
      companyId = userCompanies[0].companyId;
    } else {
      console.error("❌ [CREATE JOB] No company associated with employer");
      return res.status(400).json({ error: "Employer must be associated with a company" });
    }
    console.log("🔍 [CREATE JOB] Validating input...");
    const parsed = jobSchema.safeParse(req.body);
    if (!parsed.success) {
      console.error("❌ [CREATE JOB] Validation failed:", parsed.error.flatten());
      return res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten()
      });
    }
    const { skills, industryId, deadline, company: companyName, imageUrl, ...jobData } = parsed.data;
    console.log("💾 [CREATE JOB] Creating job with data:", {
      title: jobData.title,
      location: jobData.location,
      type: jobData.type,
      imageUrl,
      // Log imageUrl if present
      companyId
    });
    const job = await prisma$8.job.create({
      data: {
        title: jobData.title,
        description: jobData.description,
        location: jobData.location,
        type: jobData.type,
        experienceLevel: jobData.experienceLevel,
        salaryMin: jobData.salaryMin ?? null,
        salaryMax: jobData.salaryMax ?? null,
        imageUrl: imageUrl ?? null,
        // Add imageUrl to the job data
        companyId,
        industryId: industryId ?? null,
        deadline: deadline ? new Date(deadline) : null
      }
    });
    if (skills && skills.length > 0) {
      const skillConnections = skills.map((skillId) => ({
        skillId,
        jobId: job.id
      }));
      await prisma$8.jobSkill.createMany({
        data: skillConnections
      });
    }
    console.log("✅ [CREATE JOB] Job created successfully:", job.id);
    const fullJob = await prisma$8.job.findUnique({
      where: { id: job.id },
      include: {
        company: true,
        industry: true,
        skills: {
          include: {
            skill: true
          }
        }
      }
    });
    const formattedJob = {
      ...fullJob,
      skills: fullJob?.skills.map((js) => js.skill) || []
    };
    return res.status(201).json({
      message: "Job created successfully",
      job: formattedJob
    });
  } catch (error) {
    console.error("❌ [CREATE JOB] Error:", error);
    console.error("❌ [CREATE JOB] Stack:", error.stack);
    return res.status(500).json({
      error: "Failed to create job",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
};
const updateJob$1 = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    console.log("[UPDATE JOB] === START ===");
    console.log("[UPDATE JOB] Job ID:", id);
    console.log("[UPDATE JOB] User:", user);
    console.log("[UPDATE JOB] Request body:", JSON.stringify(req.body, null, 2));
    const job = await prisma$8.job.findUnique({
      where: { id },
      include: { company: true }
    });
    if (!job) {
      console.error("[UPDATE JOB] Job not found:", id);
      return res.status(404).json({ error: "Job not found" });
    }
    const employer = await prisma$8.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } }
    });
    const hasCompanyAccess = employer?.userCompanies?.some((uc) => uc.company.id === job.companyId);
    if (user.role !== "ADMIN" && !hasCompanyAccess) {
      console.error("[UPDATE JOB] Unauthorized - User does not have access to this company");
      return res.status(403).json({ error: "Not authorized to update this job" });
    }
    const updateSchema = z.object({
      title: z.string().min(3).optional().nullable(),
      description: z.string().optional().nullable(),
      location: z.string().optional().nullable(),
      type: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "REMOTE"]).optional().nullable(),
      experienceLevel: z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD", "EXECUTIVE"]).optional().nullable(),
      salaryMin: z.preprocess(
        (val) => {
          if (val === null || val === void 0 || val === "") return void 0;
          if (typeof val === "string") {
            const num = parseFloat(val);
            return isNaN(num) ? void 0 : num;
          }
          return val;
        },
        z.number().optional()
      ),
      salaryMax: z.preprocess(
        (val) => {
          if (val === null || val === void 0 || val === "") return void 0;
          if (typeof val === "string") {
            const num = parseFloat(val);
            return isNaN(num) ? void 0 : num;
          }
          return val;
        },
        z.number().optional()
      ),
      imageUrl: z.string().optional().nullable(),
      deadline: z.string().datetime().optional().nullable(),
      industryId: z.string().optional().nullable(),
      skills: z.array(z.string()).optional(),
      company: z.string().optional().nullable()
    });
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      console.error("[UPDATE JOB] Validation error:", parsed.error.flatten());
      console.error("[UPDATE JOB] Field errors:", JSON.stringify(parsed.error.flatten().fieldErrors, null, 2));
      console.error("[UPDATE JOB] Form errors:", JSON.stringify(parsed.error.flatten().formErrors, null, 2));
      return res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten()
      });
    }
    console.log("[UPDATE JOB] Validation passed!");
    const { skills, industryId, deadline, company: companyName, imageUrl, ...jobData } = parsed.data;
    console.log("[UPDATE JOB] Parsed data:", JSON.stringify(jobData, null, 2));
    const updateData = { ...jobData };
    if (industryId !== void 0) {
      updateData.industryId = industryId ?? null;
    }
    if (deadline !== void 0) {
      updateData.deadline = deadline ? new Date(deadline) : null;
    }
    if (imageUrl !== void 0) {
      updateData.imageUrl = imageUrl ?? null;
    }
    console.log("[UPDATE JOB] Final update data:", JSON.stringify(updateData, null, 2));
    const updatedJob = await prisma$8.job.update({
      where: { id },
      data: updateData
    });
    console.log("[UPDATE JOB] Job updated successfully:", updatedJob.id);
    if (skills && skills.length > 0) {
      await prisma$8.jobSkill.deleteMany({
        where: { jobId: id }
      });
      const skillConnections = skills.map((skillId) => ({
        skillId,
        jobId: id
      }));
      await prisma$8.jobSkill.createMany({
        data: skillConnections
      });
      console.log("[UPDATE JOB] Skills updated");
    }
    return res.json({
      message: "Job updated successfully",
      job: {
        id: updatedJob.id,
        title: updatedJob.title
      }
    });
  } catch (error) {
    console.error("[UPDATE JOB] Error:", error);
    console.error("[UPDATE JOB] Stack:", error.stack);
    console.error("[UPDATE JOB] Error details:", JSON.stringify(error, null, 2));
    return res.status(500).json({
      error: "Failed to update job",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
};
const deleteJob$1 = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    const job = await prisma$8.job.findUnique({
      where: { id },
      include: { company: true }
    });
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    const employer = await prisma$8.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } }
    });
    const hasCompanyAccess = employer?.userCompanies?.some((uc) => uc.company.id === job.companyId);
    if (user.role !== "ADMIN" && !hasCompanyAccess) {
      return res.status(403).json({ error: "Not authorized to delete this job" });
    }
    await prisma$8.jobSkill.deleteMany({
      where: { jobId: id }
    });
    await prisma$8.application.deleteMany({
      where: { jobId: id }
    });
    await prisma$8.job.delete({
      where: { id }
    });
    return res.json({ message: "Job deleted successfully" });
  } catch (error) {
    console.error("Error deleting job:", error);
    return res.status(500).json({ error: "Failed to delete job" });
  }
};
async function getSuggestedCandidates(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (user.role !== "EMPLOYER" && user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only employers can get candidate suggestions" });
    }
    const { id: jobId } = req.params;
    if (!jobId) {
      return res.status(400).json({ error: "Job ID is required" });
    }
    const job = await prisma$8.job.findUnique({
      where: { id: jobId },
      include: {
        skills: {
          include: {
            skill: true
          }
        },
        company: true
      }
    });
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    const userRecord = await prisma$8.user.findUnique({
      where: { id: userId },
      include: { userCompanies: true }
    });
    const companyIds = userRecord?.userCompanies?.map((uc) => uc.companyId) || [];
    if (!companyIds.includes(job.companyId)) {
      return res.status(403).json({ error: "Not authorized to access this job" });
    }
    const candidates = await prisma$8.user.findMany({
      where: {
        role: "CANDIDATE",
        isActive: true
      },
      include: {
        userSkills: {
          include: {
            skill: true
          }
        },
        _count: {
          select: {
            applications: true
          }
        }
      }
    });
    const candidatesWithScores = candidates.map((candidate) => {
      let skillMatchScore = 0;
      if (job.skills.length > 0) {
        const matchingSkills = job.skills.filter(
          (jobSkill) => candidate.userSkills.some((userSkill) => userSkill.skillId === jobSkill.skillId)
        );
        skillMatchScore = matchingSkills.length / job.skills.length * 100;
      }
      let experienceScore = 0;
      if (candidate.experience) {
        const experienceMatch = candidate.experience.match(/(\d+)/);
        if (experienceMatch) {
          const years = parseInt(experienceMatch[1]);
          experienceScore = Math.min(years / 5 * 100, 100);
        }
      }
      const matchScore = Math.round(skillMatchScore * 0.7 + experienceScore * 0.3);
      return {
        id: candidate.id,
        name: candidate.name,
        title: candidate.title || "Chưa cập nhật",
        location: candidate.address || "Chưa cập nhật",
        experience: candidate.experience || "Chưa cập nhật",
        education: candidate.education || "Chưa cập nhật",
        avatarUrl: candidate.avatarUrl,
        bio: candidate.bio || "",
        email: candidate.email,
        phone: candidate.phone,
        skills: candidate.userSkills.map((us) => us.skill.name),
        applicationsCount: candidate._count.applications,
        matchScore
      };
    });
    const sortedCandidates = candidatesWithScores.sort((a, b) => b.matchScore - a.matchScore).slice(0, 10);
    res.json({
      success: true,
      candidates: sortedCandidates
    });
  } catch (error) {
    console.error("Get suggested candidates error:", error);
    res.status(500).json({ error: "Failed to get candidate suggestions" });
  }
}
const prisma$7 = new PrismaClient();
const createSkillSchema = z.object({
  name: z.string().min(1, "Skill name is required"),
  category: z.string().optional().nullable(),
  description: z.string().optional().nullable()
});
const updateSkillSchema = z.object({
  name: z.string().min(1).optional(),
  category: z.string().optional().nullable(),
  description: z.string().optional().nullable()
});
async function getSkills$1(req, res) {
  try {
    const { category, search } = req.query;
    const where = {};
    if (category) {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } }
      ];
    }
    const skills = await prisma$7.skill.findMany({
      where,
      select: {
        id: true,
        name: true,
        category: true,
        description: true
      },
      orderBy: {
        name: "asc"
      }
    });
    res.json({ data: skills });
  } catch (error) {
    console.error("Get skills error:", error);
    res.status(500).json({ error: "Failed to fetch skills" });
  }
}
async function getSkillById(req, res) {
  try {
    const { id } = req.params;
    const skill = await prisma$7.skill.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        category: true,
        description: true
      }
    });
    if (!skill) {
      return res.status(404).json({ error: "Skill not found" });
    }
    res.json({ data: skill });
  } catch (error) {
    console.error("Get skill error:", error);
    res.status(500).json({ error: "Failed to fetch skill" });
  }
}
async function createSkill(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const body = createSkillSchema.parse(req.body);
    const allSkills = await prisma$7.skill.findMany({
      select: { id: true, name: true }
    });
    const existingSkill = allSkills.find(
      (s) => s.name.toLowerCase() === body.name.toLowerCase()
    );
    if (existingSkill) {
      return res.status(400).json({ error: "Skill already exists" });
    }
    const skill = await prisma$7.skill.create({
      data: {
        name: body.name,
        category: body.category || null,
        description: body.description || null
      },
      select: {
        id: true,
        name: true,
        category: true,
        description: true
      }
    });
    res.status(201).json({
      message: "Skill created successfully",
      data: skill
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.errors
      });
    }
    console.error("Create skill error:", error);
    res.status(500).json({ error: "Failed to create skill" });
  }
}
async function seedSkills(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const sampleSkills = [
      // Frontend
      { name: "HTML/CSS", category: "Frontend" },
      { name: "JavaScript", category: "Frontend" },
      { name: "TypeScript", category: "Frontend" },
      { name: "React", category: "Frontend" },
      { name: "Vue.js", category: "Frontend" },
      { name: "Angular", category: "Frontend" },
      { name: "Svelte", category: "Frontend" },
      { name: "Next.js", category: "Frontend" },
      { name: "Nuxt.js", category: "Frontend" },
      { name: "Redux", category: "Frontend" },
      { name: "MobX", category: "Frontend" },
      { name: "Tailwind CSS", category: "Frontend" },
      { name: "Bootstrap", category: "Frontend" },
      { name: "Sass/Less", category: "Frontend" },
      { name: "Webpack", category: "Frontend" },
      { name: "Vite", category: "Frontend" },
      { name: "Responsive Design", category: "Frontend" },
      { name: "UI/UX Design", category: "Frontend" },
      { name: "jQuery", category: "Frontend" },
      { name: "AJAX", category: "Frontend" },
      { name: "RESTful APIs", category: "Frontend" },
      { name: "GraphQL", category: "Frontend" },
      { name: "Progressive Web Apps (PWA)", category: "Frontend" },
      { name: "Web Accessibility", category: "Frontend" },
      { name: "Performance Optimization", category: "Frontend" },
      // Backend
      { name: "Node.js", category: "Backend" },
      { name: "Express", category: "Backend" },
      { name: "Python", category: "Backend" },
      { name: "Django", category: "Backend" },
      { name: "Flask", category: "Backend" },
      { name: "Java", category: "Backend" },
      { name: "Spring Boot", category: "Backend" },
      { name: "C#", category: "Backend" },
      { name: ".NET", category: "Backend" },
      { name: "PHP", category: "Backend" },
      { name: "Laravel", category: "Backend" },
      { name: "Ruby", category: "Backend" },
      { name: "Ruby on Rails", category: "Backend" },
      { name: "Go", category: "Backend" },
      { name: "Rust", category: "Backend" },
      { name: "Kotlin", category: "Backend" },
      { name: "Scala", category: "Backend" },
      { name: "Elixir", category: "Backend" },
      { name: "Phoenix", category: "Backend" },
      { name: "NestJS", category: "Backend" },
      { name: "FastAPI", category: "Backend" },
      { name: "RESTful APIs", category: "Backend" },
      { name: "GraphQL", category: "Backend" },
      { name: "Microservices", category: "Backend" },
      { name: "Serverless", category: "Backend" },
      // Database
      { name: "SQL", category: "Database" },
      { name: "PostgreSQL", category: "Database" },
      { name: "MySQL", category: "Database" },
      { name: "MongoDB", category: "Database" },
      { name: "Redis", category: "Database" },
      { name: "Firebase", category: "Database" },
      { name: "SQLite", category: "Database" },
      { name: "Oracle", category: "Database" },
      { name: "Microsoft SQL Server", category: "Database" },
      { name: "Cassandra", category: "Database" },
      { name: "Elasticsearch", category: "Database" },
      { name: "DynamoDB", category: "Database" },
      { name: "CouchDB", category: "Database" },
      { name: "MariaDB", category: "Database" },
      { name: "Neo4j", category: "Database" },
      // Cloud & DevOps
      { name: "AWS", category: "Cloud & DevOps" },
      { name: "Azure", category: "Cloud & DevOps" },
      { name: "Google Cloud", category: "Cloud & DevOps" },
      { name: "Docker", category: "Cloud & DevOps" },
      { name: "Kubernetes", category: "Cloud & DevOps" },
      { name: "CI/CD", category: "Cloud & DevOps" },
      { name: "Jenkins", category: "Cloud & DevOps" },
      { name: "Git", category: "Cloud & DevOps" },
      { name: "GitHub", category: "Cloud & DevOps" },
      { name: "GitLab", category: "Cloud & DevOps" },
      { name: "Linux", category: "Cloud & DevOps" },
      { name: "Bash", category: "Cloud & DevOps" },
      { name: "Terraform", category: "Cloud & DevOps" },
      { name: "Ansible", category: "Cloud & DevOps" },
      { name: "Chef", category: "Cloud & DevOps" },
      { name: "Puppet", category: "Cloud & DevOps" },
      { name: "Prometheus", category: "Cloud & DevOps" },
      { name: "Grafana", category: "Cloud & DevOps" },
      { name: "Nginx", category: "Cloud & DevOps" },
      { name: "Apache", category: "Cloud & DevOps" },
      // Mobile
      { name: "React Native", category: "Mobile" },
      { name: "Flutter", category: "Mobile" },
      { name: "iOS", category: "Mobile" },
      { name: "Android", category: "Mobile" },
      { name: "Swift", category: "Mobile" },
      { name: "Kotlin", category: "Mobile" },
      { name: "Xamarin", category: "Mobile" },
      { name: "Ionic", category: "Mobile" },
      { name: "Cordova", category: "Mobile" },
      { name: "NativeScript", category: "Mobile" },
      { name: "Mobile UI/UX", category: "Mobile" },
      { name: "Push Notifications", category: "Mobile" },
      // Testing
      { name: "Jest", category: "Testing" },
      { name: "Cypress", category: "Testing" },
      { name: "Selenium", category: "Testing" },
      { name: "Unit Testing", category: "Testing" },
      { name: "Integration Testing", category: "Testing" },
      { name: "End-to-End Testing", category: "Testing" },
      { name: "Test Automation", category: "Testing" },
      { name: "Performance Testing", category: "Testing" },
      { name: "Load Testing", category: "Testing" },
      { name: "Security Testing", category: "Testing" },
      { name: "Manual Testing", category: "Testing" },
      { name: "Test-Driven Development (TDD)", category: "Testing" },
      // Data Science & AI
      { name: "Python", category: "Data Science & AI" },
      { name: "R", category: "Data Science & AI" },
      { name: "Pandas", category: "Data Science & AI" },
      { name: "NumPy", category: "Data Science & AI" },
      { name: "Scikit-learn", category: "Data Science & AI" },
      { name: "TensorFlow", category: "Data Science & AI" },
      { name: "PyTorch", category: "Data Science & AI" },
      { name: "Keras", category: "Data Science & AI" },
      { name: "Machine Learning", category: "Data Science & AI" },
      { name: "Deep Learning", category: "Data Science & AI" },
      { name: "Natural Language Processing", category: "Data Science & AI" },
      { name: "Computer Vision", category: "Data Science & AI" },
      { name: "Data Visualization", category: "Data Science & AI" },
      { name: "Matplotlib", category: "Data Science & AI" },
      { name: "Seaborn", category: "Data Science & AI" },
      { name: "Tableau", category: "Data Science & AI" },
      { name: "Power BI", category: "Data Science & AI" },
      { name: "Big Data", category: "Data Science & AI" },
      { name: "Hadoop", category: "Data Science & AI" },
      { name: "Spark", category: "Data Science & AI" },
      // Security
      { name: "Cybersecurity", category: "Security" },
      { name: "Penetration Testing", category: "Security" },
      { name: "Ethical Hacking", category: "Security" },
      { name: "OWASP", category: "Security" },
      { name: "Cryptography", category: "Security" },
      { name: "Network Security", category: "Security" },
      { name: "Application Security", category: "Security" },
      { name: "Identity Management", category: "Security" },
      { name: "Risk Assessment", category: "Security" },
      { name: "Compliance", category: "Security" },
      { name: "Incident Response", category: "Security" },
      // Other
      { name: "Agile", category: "Other" },
      { name: "Scrum", category: "Other" },
      { name: "Project Management", category: "Other" },
      { name: "Product Management", category: "Other" },
      { name: "Business Analysis", category: "Other" },
      { name: "Technical Writing", category: "Other" },
      { name: "DevOps", category: "Other" },
      { name: "Version Control", category: "Other" },
      { name: "API Design", category: "Other" },
      { name: "System Design", category: "Other" },
      { name: "Software Architecture", category: "Other" },
      { name: "Design Patterns", category: "Other" },
      { name: "Clean Code", category: "Other" },
      { name: "Refactoring", category: "Other" },
      { name: "Code Review", category: "Other" }
    ];
    const createdSkills = [];
    for (const skillData of sampleSkills) {
      const allSkills = await prisma$7.skill.findMany({
        select: { id: true, name: true }
      });
      const existingSkill = allSkills.find(
        (s) => s.name.toLowerCase() === skillData.name.toLowerCase()
      );
      if (!existingSkill) {
        const skill = await prisma$7.skill.create({
          data: skillData
        });
        createdSkills.push(skill);
      }
    }
    res.status(201).json({
      message: `Created ${createdSkills.length} skills`,
      data: createdSkills
    });
  } catch (error) {
    console.error("Seed skills error:", error);
    res.status(500).json({ error: "Failed to seed skills" });
  }
}
async function updateSkill(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const body = updateSkillSchema.parse(req.body);
    const existingSkill = await prisma$7.skill.findUnique({
      where: { id }
    });
    if (!existingSkill) {
      return res.status(404).json({ error: "Skill not found" });
    }
    if (body.name && body.name.toLowerCase() !== existingSkill.name.toLowerCase()) {
      const allSkills = await prisma$7.skill.findMany({
        where: { NOT: { id } },
        select: { id: true, name: true }
      });
      const duplicateSkill = allSkills.find(
        (s) => s.name.toLowerCase() === body.name.toLowerCase()
      );
      if (duplicateSkill) {
        return res.status(400).json({ error: "Skill name already exists" });
      }
    }
    const updateData = {};
    if (body.name !== void 0) updateData.name = body.name;
    if (body.category !== void 0) updateData.category = body.category;
    if (body.description !== void 0) updateData.description = body.description;
    const skill = await prisma$7.skill.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        category: true,
        description: true
      }
    });
    res.json({
      message: "Skill updated successfully",
      data: skill
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.errors
      });
    }
    console.error("Update skill error:", error);
    res.status(500).json({ error: "Failed to update skill" });
  }
}
async function deleteSkill$1(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const existingSkill = await prisma$7.skill.findUnique({
      where: { id }
    });
    if (!existingSkill) {
      return res.status(404).json({ error: "Skill not found" });
    }
    const skillInUse = await prisma$7.userSkill.findFirst({
      where: { skillId: id }
    });
    if (skillInUse) {
      return res.status(400).json({
        error: "Cannot delete skill that is currently in use by users"
      });
    }
    await prisma$7.skill.delete({
      where: { id }
    });
    res.json({ message: "Skill deleted successfully" });
  } catch (error) {
    console.error("Delete skill error:", error);
    res.status(500).json({ error: "Failed to delete skill" });
  }
}
const prisma$6 = new PrismaClient();
const createCourseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().min(1, "Description is required"),
  level: z.string().min(1, "Level is required"),
  price: z.number().min(0, "Price must be positive"),
  duration: z.string().min(1, "Duration is required"),
  image: z.string().url("Invalid image URL"),
  instructor: z.string().min(1, "Instructor is required"),
  students: z.number().min(0, "Students must be positive or zero").optional(),
  rating: z.number().min(0, "Rating must be between 0 and 5").max(5, "Rating must be between 0 and 5").optional(),
  curriculum: z.array(z.object({
    section: z.string(),
    lectures: z.array(z.object({
      title: z.string(),
      duration: z.string()
    }))
  })).optional(),
  skills: z.array(z.string()).optional(),
  // Changed to array of strings
  featured: z.boolean().optional(),
  status: z.enum(["active", "inactive"]).optional()
});
async function getCourses(req, res) {
  try {
    const { level, search } = req.query;
    const where = {
      status: "active"
    };
    if (level) {
      where.level = level;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } }
      ];
    }
    const courses = await prisma$6.course.findMany({
      where,
      orderBy: {
        rating: "desc"
      }
    });
    res.json({ courses });
  } catch (error) {
    console.error("Get courses error:", error);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
}
async function getCourseById(req, res) {
  try {
    const { id } = req.params;
    const course = await prisma$6.course.findUnique({
      where: { id }
    });
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.json({ course });
  } catch (error) {
    console.error("Get course error:", error);
    res.status(500).json({ error: "Failed to fetch course" });
  }
}
async function getRecommendedCourses(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const userSkills = await prisma$6.userSkill.findMany({
      where: { userId },
      include: { skill: true }
    });
    const applications = await prisma$6.application.findMany({
      where: { userId },
      include: {
        job: {
          include: {
            skills: {
              include: {
                skill: true
              }
            }
          }
        }
      }
    });
    const requiredSkillIds = /* @__PURE__ */ new Set();
    applications.forEach((app2) => {
      app2.job.skills.forEach((js) => {
        requiredSkillIds.add(js.skillId);
      });
    });
    const userSkillIds = new Set(userSkills.map((us) => us.skillId));
    const missingSkillIds = Array.from(requiredSkillIds).filter(
      (id) => !userSkillIds.has(id)
    );
    const courses = await prisma$6.course.findMany({
      where: {
        status: "active"
      },
      orderBy: {
        rating: "desc"
      },
      take: 10
    });
    const filteredCourses = courses.filter((course) => {
      if (!course.skills || !Array.isArray(course.skills)) return false;
      return course.skills.some((skillId) => {
        const skillIdStr = typeof skillId === "string" ? skillId : JSON.stringify(skillId);
        return missingSkillIds.includes(skillIdStr);
      });
    });
    res.json({
      courses: filteredCourses,
      missingSkills: missingSkillIds.length
    });
  } catch (error) {
    console.error("Get recommended courses error:", error);
    res.status(500).json({ error: "Failed to fetch recommended courses" });
  }
}
async function createCourse(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const body = createCourseSchema.parse(req.body);
    const existingCourse = await prisma$6.course.findUnique({
      where: { slug: body.slug }
    });
    if (existingCourse) {
      return res.status(400).json({ error: "Course with this slug already exists" });
    }
    const course = await prisma$6.course.create({
      data: {
        title: body.title,
        slug: body.slug,
        description: body.description,
        level: body.level,
        price: body.price,
        duration: body.duration,
        image: body.image,
        instructor: body.instructor,
        students: body.students || 0,
        rating: body.rating || 0,
        curriculum: body.curriculum || [],
        skills: body.skills || [],
        featured: body.featured || false,
        status: body.status || "active"
      }
    });
    res.status(201).json({
      message: "Course created successfully",
      course
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.errors
      });
    }
    console.error("Create course error:", error);
    res.status(500).json({ error: "Failed to create course" });
  }
}
async function updateCourse(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const body = createCourseSchema.partial().parse(req.body);
    const course = await prisma$6.course.findUnique({
      where: { id }
    });
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    const updated = await prisma$6.course.update({
      where: { id },
      data: {
        title: body.title,
        slug: body.slug,
        description: body.description,
        level: body.level,
        price: body.price,
        duration: body.duration,
        image: body.image,
        instructor: body.instructor,
        students: body.students,
        rating: body.rating,
        curriculum: body.curriculum,
        skills: body.skills,
        featured: body.featured,
        status: body.status
      }
    });
    res.json({
      message: "Course updated successfully",
      course: updated
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.errors
      });
    }
    console.error("Update course error:", error);
    res.status(500).json({ error: "Failed to update course" });
  }
}
async function deleteCourse(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const course = await prisma$6.course.findUnique({
      where: { id }
    });
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    await prisma$6.course.delete({
      where: { id }
    });
    res.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("Delete course error:", error);
    res.status(500).json({ error: "Failed to delete course" });
  }
}
const prisma$5 = new PrismaClient();
const createApplicationSchema = z.object({
  jobId: z.string().min(1, "Job ID is required"),
  coverNote: z.string().optional(),
  cvId: z.string().optional()
});
async function getApplications(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { status, jobId, userId: queryUserId } = req.query;
    const where = {};
    if (user?.role === "CANDIDATE") {
      where.userId = userId;
    } else if (user?.role === "EMPLOYER") {
      const userRecord = await prisma$5.user.findUnique({
        where: { id: userId },
        include: { userCompanies: true }
      });
      console.log("User record:", userRecord);
      const companyIds = userRecord?.userCompanies?.map((uc) => uc.companyId) || [];
      console.log("Company IDs:", companyIds);
      if (companyIds.length > 0) {
        where.job = {
          companyId: { in: companyIds }
        };
      } else {
        return res.json({ applications: [] });
      }
    }
    if (queryUserId && user?.role !== "CANDIDATE") {
      where.userId = queryUserId;
    }
    if (jobId) {
      where.jobId = jobId;
    }
    if (status) {
      where.status = status;
    }
    const applications = await prisma$5.application.findMany({
      where,
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatarUrl: true,
            bio: true,
            title: true,
            address: true,
            website: true,
            linkedin: true,
            github: true,
            education: true,
            experience: true,
            expectedSalary: true,
            availableDate: true,
            userSkills: {
              include: {
                skill: true
              }
            }
          }
        },
        cv: {
          select: {
            id: true,
            fileName: true,
            filePath: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });
    console.log("Applications found:", applications.length);
    res.json({ applications });
  } catch (error) {
    console.error("Get applications error:", error);
    res.status(500).json({ error: "Failed to fetch applications" });
  }
}
async function getApplication(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { applicationId } = req.params;
    const application = await prisma$5.application.findUnique({
      where: { id: applicationId },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true
              }
            }
          }
        },
        cv: {
          select: {
            id: true,
            fileName: true,
            filePath: true
            // Thêm filePath để có thể tải CV
          }
        }
      }
    });
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    if (application.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    res.json({ data: application });
  } catch (error) {
    console.error("Get application error:", error);
    res.status(500).json({ error: "Failed to fetch application" });
  }
}
async function createApplication(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const body = createApplicationSchema.parse(req.body);
    const job = await prisma$5.job.findUnique({
      where: { id: body.jobId }
    });
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    const existingApplication = await prisma$5.application.findFirst({
      where: {
        userId,
        jobId: body.jobId
      }
    });
    if (existingApplication) {
      return res.status(400).json({ error: "You already applied for this job" });
    }
    if (body.cvId) {
      const cv = await prisma$5.cV.findUnique({
        where: { id: body.cvId }
      });
      if (!cv || cv.userId !== userId) {
        return res.status(404).json({ error: "CV not found" });
      }
    }
    const application = await prisma$5.application.create({
      data: {
        userId,
        jobId: body.jobId,
        coverNote: body.coverNote,
        cvId: body.cvId,
        status: "PENDING"
      },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true
              }
            }
          }
        },
        cv: {
          select: {
            id: true,
            fileName: true
          }
        }
      }
    });
    res.status(201).json({
      message: "Application submitted successfully",
      data: application
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.errors
      });
    }
    console.error("Create application error:", error);
    res.status(500).json({ error: "Failed to create application" });
  }
}
async function withdrawApplication(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { applicationId } = req.params;
    const application = await prisma$5.application.findUnique({
      where: { id: applicationId }
    });
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    if (application.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    if (application.status !== "PENDING") {
      return res.status(400).json({
        error: "Cannot withdraw application with status: " + application.status
      });
    }
    await prisma$5.application.delete({
      where: { id: applicationId }
    });
    res.json({ message: "Application withdrawn successfully" });
  } catch (error) {
    console.error("Withdraw application error:", error);
    res.status(500).json({ error: "Failed to withdraw application" });
  }
}
async function getRecommendedJobs(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    console.log("[getRecommendedJobs] Fetching recommendations for user:", userId);
    const userProfile = await prisma$5.user.findUnique({
      where: { id: userId },
      select: {
        address: true,
        userSkills: {
          include: {
            skill: true
          }
        }
      }
    });
    const userSkillIds = userProfile?.userSkills.map((us) => us.skillId) || [];
    const userLocation = userProfile?.address;
    console.log("[getRecommendedJobs] User profile:", {
      address: userLocation,
      skillsCount: userSkillIds.length,
      userSkillIds
    });
    const appliedJobs = await prisma$5.application.findMany({
      where: { userId },
      select: { jobId: true }
    });
    const appliedJobIds = appliedJobs.map((app2) => app2.jobId);
    console.log("[getRecommendedJobs] Applied job IDs to exclude:", appliedJobIds.length);
    let where = {
      NOT: {
        id: {
          in: appliedJobIds
        }
      },
      isActive: true
    };
    if (userSkillIds.length > 0) {
      where.skills = {
        some: {
          skillId: {
            in: userSkillIds
          }
        }
      };
      console.log("[getRecommendedJobs] Filtering by skills:", userSkillIds);
    } else {
      console.log("[getRecommendedJobs] No user skills found, returning all active jobs");
    }
    console.log("[getRecommendedJobs] Query where clause:", JSON.stringify(where, null, 2));
    const recommendedJobs = await prisma$5.job.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logoUrl: true
          }
        },
        skills: {
          include: {
            skill: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 15
      // Get more jobs initially for better filtering
    });
    console.log("[getRecommendedJobs] Found recommended jobs from DB:", recommendedJobs.length);
    if (recommendedJobs.length === 0) {
      if (userSkillIds.length > 0) {
        console.log("[getRecommendedJobs] No jobs match user skills. User skill IDs:", userSkillIds);
      } else {
        console.log("[getRecommendedJobs] User has no skills set, so no recommendations can be made");
      }
    }
    const jobsWithScore = recommendedJobs.map((job) => {
      let score = 0;
      const jobSkillIds = job.skills.map((js) => js.skillId);
      const matchingSkills = jobSkillIds.filter((id) => userSkillIds.includes(id)).length;
      const skillScore = userSkillIds.length > 0 ? matchingSkills / Math.max(jobSkillIds.length, 1) * 60 : 0;
      let locationScore = 0;
      if (userLocation && job.location) {
        const normalizedUserLocation = normalizeLocation(userLocation);
        const normalizedJobLocation = normalizeLocation(job.location);
        if (normalizedUserLocation === normalizedJobLocation) {
          locationScore = 40;
        } else if (normalizedJobLocation.includes(normalizedUserLocation) || normalizedUserLocation.includes(normalizedJobLocation)) {
          locationScore = 30;
        } else if (isSameCity(normalizedUserLocation, normalizedJobLocation)) {
          locationScore = 20;
        }
      }
      const totalScore = Math.round(skillScore + locationScore);
      return {
        ...job,
        matchScore: totalScore,
        skillMatch: matchingSkills,
        totalSkills: jobSkillIds.length
      };
    });
    console.log("[getRecommendedJobs] Jobs with scores calculated:", jobsWithScore.length);
    if (jobsWithScore.length > 0) {
      console.log("[getRecommendedJobs] Sample job match:", {
        title: jobsWithScore[0].title,
        matchScore: jobsWithScore[0].matchScore,
        skillMatch: jobsWithScore[0].skillMatch,
        totalSkills: jobsWithScore[0].totalSkills
      });
    }
    jobsWithScore.sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    res.json({ data: jobsWithScore.slice(0, 10) });
  } catch (error) {
    console.error("Get recommended jobs error:", error);
    res.status(500).json({ error: "Failed to fetch recommendations" });
  }
}
function normalizeLocation(location) {
  return location.toLowerCase().trim().replace(/\s+/g, " ");
}
function isSameCity(loc1, loc2) {
  const city1 = loc1.split(",")[0].trim();
  const city2 = loc2.split(",")[0].trim();
  const cityMap = {
    "hà nội": ["hanoi", "ha noi"],
    "hồ chí minh": ["hcmc", "saigon", "sai gon", "tan binh", "quan 1", "quan 3"],
    "đà nẵng": ["danang", "da nang"],
    "hải phòng": ["haiphong", "hai phong"],
    "cần thơ": ["cantho", "can tho"]
  };
  if (city1 === city2) return true;
  for (const [mainCity, variations] of Object.entries(cityMap)) {
    if ((city1 === mainCity || variations.includes(city1)) && (city2 === mainCity || variations.includes(city2))) {
      return true;
    }
  }
  return false;
}
async function respondToApplication(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (user.role !== "EMPLOYER" && user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only employers can respond to applications" });
    }
    const { id } = req.params;
    const { message, status, interviewDate } = req.body;
    if (!id) {
      return res.status(400).json({ error: "Application ID is required" });
    }
    console.log("Responding to application:", { id, message, status, interviewDate, userId });
    const application = await prisma$5.application.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    const employerJobs = await prisma$5.job.findMany({
      where: {
        companyId: {
          in: (await prisma$5.userCompany.findMany({
            where: { userId },
            select: { companyId: true }
          })).map((uc) => uc.companyId)
        }
      },
      select: { id: true }
    });
    const employerJobIds = employerJobs.map((job) => job.id);
    if (!employerJobIds.includes(application.jobId)) {
      return res.status(403).json({ error: "Not authorized to respond to this application" });
    }
    const updateData = {
      feedback: message
    };
    if (status) {
      const validStatuses = ["PENDING", "REVIEWING", "INTERVIEW", "OFFER", "REJECTED"];
      if (validStatuses.includes(status)) {
        updateData.status = status;
      }
    } else if (message && application.status === "PENDING") {
      updateData.status = "REVIEWING";
    }
    if (interviewDate) {
      updateData.interviewDate = new Date(interviewDate);
    }
    const updatedApplication = await prisma$5.application.update({
      where: { id },
      data: updateData,
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
    const statusChanged = status && status !== application.status;
    const feedbackUpdated = message !== void 0 && message !== null;
    const interviewScheduled = interviewDate !== void 0 && interviewDate !== null;
    console.log("[NOTIFICATION] Checking notification requirements:", {
      statusChanged,
      feedbackUpdated,
      interviewScheduled,
      candidateId: updatedApplication.userId,
      candidateEmail: updatedApplication.user.email
    });
    if (statusChanged || feedbackUpdated || interviewScheduled) {
      try {
        console.log("[NOTIFICATION] Sending update notification to candidate:", updatedApplication.user.email);
        const { sendApplicationStatusUpdateEmail: sendApplicationStatusUpdateEmail2 } = await Promise.resolve().then(() => emailService);
        const emailResult = await sendApplicationStatusUpdateEmail2(
          updatedApplication.user.email,
          updatedApplication.user.name,
          updatedApplication.job.title,
          updatedApplication.job.company.name,
          status || application.status,
          message,
          interviewDate
        );
        let messageContent = "";
        if (statusChanged && feedbackUpdated && interviewScheduled) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updatedApplication.job.title} tại ${updatedApplication.job.company.name} thành: ${status}. Phản hồi: ${message}. Lịch phỏng vấn: ${new Date(interviewDate).toLocaleString("vi-VN")}`;
        } else if (statusChanged && feedbackUpdated) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updatedApplication.job.title} tại ${updatedApplication.job.company.name} thành: ${status}. Phản hồi: ${message}`;
        } else if (statusChanged) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updatedApplication.job.title} tại ${updatedApplication.job.company.name} thành: ${status}`;
        } else if (feedbackUpdated) {
          messageContent = `Nhà tuyển dụng đã gửi phản hồi cho hồ sơ ứng tuyển vị trí ${updatedApplication.job.title} tại ${updatedApplication.job.company.name}: ${message}`;
        } else if (interviewScheduled) {
          messageContent = `Nhà tuyển dụng đã lên lịch phỏng vấn cho vị trí ${updatedApplication.job.title} tại ${updatedApplication.job.company.name}. Thời gian: ${new Date(interviewDate).toLocaleString("vi-VN")}`;
        }
        console.log("[NOTIFICATION] Creating message with content:", messageContent);
        console.log("[NOTIFICATION] For userId:", updatedApplication.userId);
        const createdMessage = await prisma$5.message.create({
          data: {
            content: messageContent,
            userId: updatedApplication.userId
          }
        });
        console.log("[NOTIFICATION] Message created successfully:", createdMessage.id);
        console.log("[NOTIFICATION] Message data:", {
          id: createdMessage.id,
          userId: createdMessage.userId,
          content: createdMessage.content.substring(0, 100) + "...",
          createdAt: createdMessage.createdAt
        });
        if (!emailResult.success) {
          console.warn("[NOTIFICATION] Email sending failed:", emailResult.error);
        } else {
          console.log("[NOTIFICATION] Email sent successfully:", emailResult.messageId);
        }
      } catch (notificationError) {
        console.error("[NOTIFICATION] Error sending notification:", notificationError);
      }
    } else {
      console.log("[NOTIFICATION] No notification needed - nothing changed");
    }
    res.json({
      success: true,
      message: "Response sent successfully",
      data: updatedApplication
    });
  } catch (error) {
    console.error("Respond to application error:", error);
    res.status(500).json({ error: "Failed to send response" });
  }
}
const prisma$4 = new PrismaClient();
const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  bio: z.string().optional(),
  // Extended candidate fields
  title: z.string().optional(),
  website: z.string().url().optional().or(z.literal("")),
  linkedin: z.string().optional(),
  github: z.string().optional(),
  education: z.string().optional(),
  experience: z.string().optional(),
  expectedSalary: z.string().optional(),
  availableDate: z.string().optional()
});
const addSkillSchema = z.object({
  skillId: z.string().min(1, "Skill ID is required"),
  proficiency: z.number().min(1).max(5).optional(),
  yearsOfExperience: z.number().min(0).optional()
});
function decodeVietnameseFilename(filename) {
  try {
    const decoded = Buffer.from(filename, "latin1").toString("utf8");
    const hasVietnamese = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđĐ]/i.test(decoded);
    return hasVietnamese ? decoded : filename;
  } catch (error) {
    console.error("Error decoding filename:", error);
    return filename;
  }
}
async function getCurrentUserProfile(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const userData = await prisma$4.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        bio: true,
        title: true,
        website: true,
        linkedin: true,
        github: true,
        education: true,
        experience: true,
        expectedSalary: true,
        availableDate: true,
        avatarUrl: true,
        role: true,
        userSkills: {
          select: {
            skill: {
              select: {
                id: true,
                name: true,
                category: true
              }
            },
            proficiency: true,
            yearsOfExperience: true
          }
        },
        _count: {
          select: {
            applications: true
          }
        }
      }
    });
    if (!userData) {
      return res.status(404).json({ error: "User not found" });
    }
    const transformedUser = {
      ...userData,
      skills: userData.userSkills.map((us) => ({
        ...us.skill,
        proficiency: us.proficiency,
        yearsOfExperience: us.yearsOfExperience
      })),
      applicationsCount: userData._count.applications
    };
    res.json({ data: transformedUser });
  } catch (error) {
    console.error("Get current user profile error:", error);
    res.status(500).json({ error: "Failed to fetch user profile" });
  }
}
async function getProfile(req, res) {
  try {
    const { id } = req.params;
    console.log("Fetching profile for user ID:", id);
    const user = await prisma$4.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        bio: true,
        title: true,
        website: true,
        linkedin: true,
        github: true,
        education: true,
        experience: true,
        expectedSalary: true,
        availableDate: true,
        avatarUrl: true,
        userSkills: {
          select: {
            skill: {
              select: {
                id: true,
                name: true,
                category: true
              }
            },
            proficiency: true,
            yearsOfExperience: true
          }
        },
        _count: {
          select: {
            applications: true
          }
        }
      }
    });
    console.log("User found:", user);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    const transformedUser = {
      ...user,
      skills: user.userSkills.map((us) => ({
        ...us.skill,
        proficiency: us.proficiency,
        yearsOfExperience: us.yearsOfExperience
      })),
      applicationsCount: user._count.applications
    };
    console.log("Transformed user:", transformedUser);
    res.json({ user: transformedUser });
  } catch (error) {
    console.error("Get user profile error:", error);
    res.status(500).json({ error: "Failed to fetch user profile" });
  }
}
async function updateProfile(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const body = updateProfileSchema.parse(req.body);
    const updateData = { ...body };
    if (req.file) {
      const uploadsDir = path.join(process.cwd(), "uploads", "avatars");
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      const userRecord = await prisma$4.user.findUnique({
        where: { id: userId }
      });
      if (userRecord?.avatarUrl) {
        const oldFilePath = path.join(process.cwd(), "public", userRecord.avatarUrl);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
      const decodedFilename = decodeVietnameseFilename(req.file.originalname);
      const filename = `${userId}-${Date.now()}-${decodedFilename}`;
      const filepath = path.join(uploadsDir, filename);
      fs.writeFileSync(filepath, req.file.buffer);
      updateData.avatarUrl = `/uploads/avatars/${filename}`;
    }
    const updatedUser = await prisma$4.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        address: true,
        bio: true,
        avatarUrl: true,
        role: true,
        // Extended candidate fields
        title: true,
        website: true,
        linkedin: true,
        github: true,
        education: true,
        experience: true,
        expectedSalary: true,
        availableDate: true,
        createdAt: true,
        updatedAt: true
      }
    });
    res.json({
      message: "Profile updated successfully",
      data: updatedUser
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.errors
      });
    }
    console.error("Update profile error:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
}
async function getSkills(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const userSkills = await prisma$4.userSkill.findMany({
      where: { userId },
      include: {
        skill: {
          select: {
            id: true,
            name: true,
            category: true
          }
        }
      }
    });
    res.json({ data: userSkills });
  } catch (error) {
    console.error("Get skills error:", error);
    res.status(500).json({ error: "Failed to fetch skills" });
  }
}
async function getAllCandidates(req, res) {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (user.role !== "EMPLOYER" && user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }
    const { page = "1", limit = "20", search = "" } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const where = {
      role: "CANDIDATE"
    };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { title: { contains: search, mode: "insensitive" } },
        { bio: { contains: search, mode: "insensitive" } }
      ];
    }
    const [candidates, total] = await Promise.all([
      prisma$4.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          title: true,
          address: true,
          experience: true,
          education: true,
          avatarUrl: true,
          bio: true,
          email: true,
          phone: true,
          userSkills: {
            select: {
              skill: {
                select: {
                  name: true
                }
              },
              proficiency: true,
              yearsOfExperience: true
            }
          },
          _count: {
            select: {
              applications: true
            }
          }
        },
        orderBy: {
          createdAt: "desc"
        },
        skip,
        take: limitNum
      }),
      prisma$4.user.count({ where })
    ]);
    const transformedCandidates = candidates.map((candidate) => ({
      id: candidate.id,
      name: candidate.name,
      title: candidate.title || "Chưa cập nhật",
      location: candidate.address || "Chưa cập nhật",
      experience: candidate.experience || "Chưa cập nhật",
      education: candidate.education || "Chưa cập nhật",
      avatarUrl: candidate.avatarUrl,
      bio: candidate.bio || "Chưa có thông tin giới thiệu",
      email: candidate.email,
      phone: candidate.phone,
      skills: candidate.userSkills.map((us) => us.skill.name),
      applicationsCount: candidate._count.applications
    }));
    res.json({
      candidates: transformedCandidates,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        itemsPerPage: limitNum
      }
    });
  } catch (error) {
    console.error("Get all candidates error:", error);
    res.status(500).json({ error: "Failed to fetch candidates" });
  }
}
async function addSkill(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const body = addSkillSchema.parse(req.body);
    const skill = await prisma$4.skill.findUnique({
      where: { id: body.skillId }
    });
    if (!skill) {
      return res.status(404).json({ error: "Skill not found" });
    }
    const existingSkill = await prisma$4.userSkill.findUnique({
      where: {
        userId_skillId: {
          userId,
          skillId: body.skillId
        }
      }
    });
    if (existingSkill) {
      return res.status(400).json({ error: "User already has this skill" });
    }
    const userSkill = await prisma$4.userSkill.create({
      data: {
        userId,
        skillId: body.skillId,
        proficiency: body.proficiency,
        yearsOfExperience: body.yearsOfExperience
      },
      include: {
        skill: {
          select: {
            id: true,
            name: true,
            category: true
          }
        }
      }
    });
    res.status(201).json({
      message: "Skill added successfully",
      data: userSkill
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.errors
      });
    }
    console.error("Add skill error:", error);
    res.status(500).json({ error: "Failed to add skill" });
  }
}
async function deleteSkill(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { skillId } = req.params;
    const userSkill = await prisma$4.userSkill.findUnique({
      where: {
        userId_skillId: {
          userId,
          skillId
        }
      }
    });
    if (!userSkill) {
      return res.status(404).json({ error: "User skill not found" });
    }
    await prisma$4.userSkill.delete({
      where: {
        userId_skillId: {
          userId,
          skillId
        }
      }
    });
    res.json({ message: "Skill deleted successfully" });
  } catch (error) {
    console.error("Delete skill error:", error);
    res.status(500).json({ error: "Failed to delete skill" });
  }
}
async function getAllSkills(req, res) {
  try {
    const skills = await prisma$4.skill.findMany({
      select: {
        id: true,
        name: true,
        category: true
      },
      orderBy: {
        name: "asc"
      }
    });
    res.json({ data: skills });
  } catch (error) {
    console.error("Get all skills error:", error);
    res.status(500).json({ error: "Failed to fetch skills" });
  }
}
async function getCVs(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const cvs = await prisma$4.cV.findMany({
      where: { userId },
      select: {
        id: true,
        fileName: true,
        filePath: true,
        fileSize: true,
        fileType: true,
        createdAt: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });
    res.json({ data: cvs });
  } catch (error) {
    console.error("Get CVs error:", error);
    res.status(500).json({ error: "Failed to fetch CVs" });
  }
}
async function uploadCV(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }
    const originalFilename = decodeVietnameseFilename(req.file.originalname);
    console.log("Original filename:", req.file.originalname);
    console.log("Decoded filename:", originalFilename);
    const uploadsDir = path.join(process.cwd(), "uploads", "cvs");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const timestamp = Date.now();
    const sanitizedFilename = `${userId}-${timestamp}-${originalFilename}`;
    const filepath = path.join(uploadsDir, sanitizedFilename);
    fs.writeFileSync(filepath, req.file.buffer);
    const cv = await prisma$4.cV.create({
      data: {
        userId,
        fileName: originalFilename,
        // Store decoded filename in database
        filePath: `/uploads/cvs/${sanitizedFilename}`,
        fileSize: req.file.size,
        fileType: req.file.mimetype
      },
      select: {
        id: true,
        fileName: true,
        filePath: true,
        fileSize: true,
        fileType: true,
        createdAt: true
      }
    });
    res.status(201).json({
      message: "CV uploaded successfully",
      data: cv
    });
  } catch (error) {
    console.error("Upload CV error:", error);
    res.status(500).json({ error: "Failed to upload CV" });
  }
}
async function deleteCV(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { cvId } = req.params;
    const cv = await prisma$4.cV.findUnique({
      where: { id: cvId }
    });
    if (!cv || cv.userId !== userId) {
      return res.status(404).json({ error: "CV not found" });
    }
    const filePath = path.join(process.cwd(), "uploads", "cvs", cv.filePath.split("/").pop());
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    await prisma$4.cV.delete({
      where: { id: cvId }
    });
    res.json({ message: "CV deleted successfully" });
  } catch (error) {
    console.error("Delete CV error:", error);
    res.status(500).json({ error: "Failed to delete CV" });
  }
}
async function getUserCompanies(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const userCompanies = await prisma$4.userCompany.findMany({
      where: { userId },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logoUrl: true
          }
        }
      }
    });
    const companies = userCompanies.map((uc) => uc.company);
    res.json({
      message: "User companies fetched successfully",
      companies
    });
  } catch (error) {
    console.error("Get user companies error:", error);
    res.status(500).json({ error: "Failed to fetch user companies" });
  }
}
async function getSavedJobs(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const savedJobs = await prisma$4.savedJob.findMany({
      where: { userId },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });
    const jobs = savedJobs.map((savedJob) => savedJob.job);
    res.json({ data: jobs });
  } catch (error) {
    console.error("Get saved jobs error:", error);
    res.status(500).json({ error: "Failed to fetch saved jobs" });
  }
}
async function saveJob(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { jobId } = req.body;
    if (!jobId) {
      return res.status(400).json({ error: "Job ID is required" });
    }
    const job = await prisma$4.job.findUnique({
      where: { id: jobId }
    });
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    const existingSavedJob = await prisma$4.savedJob.findUnique({
      where: {
        userId_jobId: {
          userId,
          jobId
        }
      }
    });
    if (existingSavedJob) {
      return res.status(400).json({ error: "Job already saved" });
    }
    const savedJob = await prisma$4.savedJob.create({
      data: {
        userId,
        jobId
      },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true
              }
            }
          }
        }
      }
    });
    res.status(201).json({
      message: "Job saved successfully",
      data: savedJob.job
    });
  } catch (error) {
    console.error("Save job error:", error);
    res.status(500).json({ error: "Failed to save job" });
  }
}
async function unsaveJob(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { jobId } = req.params;
    if (!jobId) {
      return res.status(400).json({ error: "Job ID is required" });
    }
    const savedJob = await prisma$4.savedJob.findUnique({
      where: {
        userId_jobId: {
          userId,
          jobId
        }
      }
    });
    if (!savedJob) {
      return res.status(404).json({ error: "Saved job not found" });
    }
    await prisma$4.savedJob.delete({
      where: {
        userId_jobId: {
          userId,
          jobId
        }
      }
    });
    res.json({ message: "Job unsaved successfully" });
  } catch (error) {
    console.error("Unsave job error:", error);
    res.status(500).json({ error: "Failed to unsave job" });
  }
}
async function getDashboardStats$1(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const totalApplications = await prisma$4.application.count({
      where: { userId }
    });
    const pendingApplications = await prisma$4.application.count({
      where: {
        userId,
        status: "PENDING"
      }
    });
    const viewCount = await prisma$4.profileView.count({
      where: { viewedId: userId }
    });
    const savedJobsCount = await prisma$4.savedJob.count({
      where: { userId }
    });
    res.json({
      data: {
        totalApplications,
        pendingApplications,
        viewCount,
        savedJobsCount
      }
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
}
const handleDemo = (req, res) => {
  const response = {
    message: "Hello from Express server"
  };
  res.status(200).json(response);
};
const prisma$3 = new PrismaClient();
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASSWORD || ""
  }
});
transporter.verify((error, success) => {
  if (error) {
    console.error("Email transporter configuration error:", error);
  } else {
    console.log("Email transporter is ready to send messages");
  }
});
async function sendVerificationEmail(email, name, verificationCode) {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
      console.error("SMTP configuration missing. Cannot send verification email.");
      return { success: false, error: "Email service not configured" };
    }
    const verificationLink = `${process.env.FRONTEND_URL || "http://localhost:5173"}/verify-email?code=${verificationCode}&email=${encodeURIComponent(email)}`;
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject: "Xác nhận địa chỉ email của bạn - Email Verification",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Chào mừng bạn đến với nền tảng của chúng tôi!</h2>
          <p>Xin chào <strong>${name}</strong>,</p>
          <p>Cảm ơn bạn đã đăng ký tài khoản. Vui lòng xác nhận địa chỉ email của bạn bằng cách nhấp vào nút bên dưới:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationLink}" 
               style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Xác nhận Email
            </a>
          </div>
          
          <p>Nếu nút trên không hoạt động, vui lòng sao chép và dán đường link sau vào trình duyệt:</p>
          <p style="word-break: break-all; background-color: #f3f4f6; padding: 10px; border-radius: 4px;">
            ${verificationLink}
          </p>
          
          <p>Mã xác nhận của bạn là: <strong>${verificationCode}</strong></p>
          
          <p>Lưu ý: Mã xác nhận này sẽ hết hạn sau 24 giờ.</p>
          
          <p>Nếu bạn không đăng ký tài khoản, vui lòng bỏ qua email này.</p>
          
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 14px;">
            Đây là email tự động, vui lòng không trả lời email này.<br>
            © ${(/* @__PURE__ */ new Date()).getFullYear()} Nền tảng của chúng tôi. Tất cả quyền được bảo lưu.
          </p>
        </div>
      `
    };
    const info = await transporter.sendMail(mailOptions);
    console.log("Verification email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending verification email:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
function generateVerificationCode() {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}
async function verifyEmailCode(email, code) {
  try {
    console.log("🔍 [VERIFY EMAIL CODE] Input email:", email);
    console.log("🔍 [VERIFY EMAIL CODE] Input code:", code);
    const user = await prisma$3.user.findUnique({
      where: { email }
    });
    console.log("🔍 [VERIFY EMAIL CODE] User found:", !!user);
    if (user) {
      console.log("🔍 [VERIFY EMAIL CODE] User email in DB:", user.email);
      console.log("🔍 [VERIFY EMAIL CODE] Stored verification code:", user.verificationCode);
      console.log("🔍 [VERIFY EMAIL CODE] Is verified:", user.isVerified);
    }
    if (!user) {
      return { success: false, message: "Người dùng không tồn tại" };
    }
    if (user.isVerified) {
      return { success: false, message: "Email đã được xác nhận trước đó" };
    }
    if (user.verificationCode?.toUpperCase() !== code.toUpperCase()) {
      return { success: false, message: "Mã xác nhận không chính xác" };
    }
    if (!user.verificationCodeExpires || user.verificationCodeExpires < /* @__PURE__ */ new Date()) {
      return { success: false, message: "Mã xác nhận đã hết hạn" };
    }
    await prisma$3.user.update({
      where: { email },
      data: {
        isVerified: true,
        verificationCode: null,
        verificationCodeExpires: null
      }
    });
    return { success: true, message: "Xác nhận email thành công", userId: user.id };
  } catch (error) {
    console.error("Error verifying email code:", error);
    return { success: false, message: "Lỗi xác nhận email" };
  }
}
async function sendApplicationStatusUpdateEmail(candidateEmail, candidateName, jobTitle, companyName, newStatus, feedback, interviewDate) {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
      console.error("SMTP configuration missing. Cannot send status update email.");
      return { success: false, error: "Email service not configured" };
    }
    const statusTranslations = {
      "PENDING": "Chờ xét duyệt",
      "REVIEWING": "Đang xem xét",
      "INTERVIEW": "Phỏng vấn",
      "OFFER": "Đã chấp nhận",
      "REJECTED": "Từ chối"
    };
    const statusText = statusTranslations[newStatus] || newStatus;
    const formattedInterviewDate = interviewDate ? new Date(interviewDate).toLocaleString("vi-VN") : null;
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: candidateEmail,
      subject: `Cập nhật trạng thái hồ sơ ứng tuyển - ${jobTitle} tại ${companyName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #3b82f6;">Cập nhật trạng thái hồ sơ ứng tuyển</h2>
          <p>Xin chào <strong>${candidateName}</strong>,</p>
          
          <p>Chúng tôi muốn thông báo với bạn về việc cập nhật trạng thái hồ sơ ứng tuyển cho vị trí:</p>
          
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">${jobTitle}</h3>
            <p style="color: #6b7280; margin-bottom: 0;"><strong>Công ty:</strong> ${companyName}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <p style="font-size: 14px; color: #6b7280; margin-bottom: 10px;">Trạng thái mới của bạn:</p>
            <div style="display: inline-block; background-color: #3b82f6; color: white; padding: 12px 30px; border-radius: 8px; font-weight: bold; font-size: 16px;">
              ${statusText}
            </div>
          </div>
          
          ${feedback ? `
            <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <h4 style="margin-top: 0; color: #92400e;">Phản hồi từ nhà tuyển dụng:</h4>
              <p style="color: #333; line-height: 1.6;">${feedback.replace(/\n/g, "<br>")}</p>
            </div>
          ` : ""}
          
          ${formattedInterviewDate ? `
            <div style="background-color: #dbeafe; border-left: 4px solid #3b82f6; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <h4 style="margin-top: 0; color: #1e40af;">📅 Lịch hẹn phỏng vấn:</h4>
              <p style="color: #333; font-size: 16px; font-weight: bold;">${formattedInterviewDate}</p>
              <p style="color: #6b7280; font-size: 14px; margin-top: 10px;">Vui lòng chuẩn bị đầy đủ và đến đúng giờ. Nếu có bất kỳ thay đổi nào, chúng tôi sẽ thông báo sớm.</p>
            </div>
          ` : ""}
          
          <div style="background-color: #dbeafe; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px;">
              <strong>💡 Gợi ý:</strong> Bạn có thể đăng nhập vào tài khoản của mình để xem chi tiết hồ sơ và các cập nhật mới nhất từ nhà tuyển dụng.
            </p>
          </div>
          
          <p style="color: #6b7280; font-size: 14px;">
            Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ với chúng tôi qua email này.
          </p>
          
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 14px;">
            Chúc bạn một ngày tốt lành!<br>
            <strong>Đội ngũ tuyển dụng ${companyName}</strong>
          </p>
        </div>
      `
    };
    const info = await transporter.sendMail(mailOptions);
    console.log("[EMAIL SENT] Application status update email sent:", info.messageId);
    console.log("[EMAIL DETAILS] To:", candidateEmail, "| Job:", jobTitle, "| Company:", companyName, "| Status:", newStatus, "| Interview:", formattedInterviewDate || "No");
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending application status update email:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
const emailService = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  generateVerificationCode,
  sendApplicationStatusUpdateEmail,
  sendVerificationEmail,
  verifyEmailCode
}, Symbol.toStringTag, { value: "Module" }));
const prisma$2 = new PrismaClient();
const JWT_SECRET$1 = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const registerSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  role: z.nativeEnum(Role).default("CANDIDATE"),
  phone: z.string().optional(),
  companyId: z.string().optional()
});
const loginSchema = z.object({
  email: z.string().email("Invalid email format").optional(),
  password: z.string().optional(),
  role: z.nativeEnum(Role).optional()
  // Optional: validate nếu frontend gửi
});
async function postRegister(req, res) {
  try {
    console.log("Register request body:", req.body);
    const body = registerSchema.parse(req.body);
    const existingUser = await prisma$2.user.findUnique({
      where: { email: body.email }
    });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }
    const passwordHash = await bcrypt.hash(body.password, 10);
    const verificationCode = generateVerificationCode();
    const verificationCodeExpires = new Date(Date.now() + 24 * 60 * 60 * 1e3);
    const user = await prisma$2.user.create({
      data: {
        email: body.email,
        name: body.name,
        passwordHash,
        role: body.role,
        phone: body.phone,
        isVerified: false,
        // Set to false initially
        verificationCode,
        verificationCodeExpires
        // companyId is handled through UserCompany relation now
        // We'll create the relation after user creation if needed
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        isVerified: true,
        // companyId is handled through UserCompany relation now
        createdAt: true
      }
    });
    try {
      const emailResult = await sendVerificationEmail(user.email, user.name, verificationCode);
      if (!emailResult.success) {
        console.warn("Failed to send verification email:", emailResult.error);
      }
    } catch (emailError) {
      console.error("Error sending verification email:", emailError);
    }
    res.status(201).json({
      message: "User registered successfully. Please check your email to verify your account.",
      user
      // Don't send token yet - user needs to verify email first
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.errors
      });
    }
    console.error("Register error:", error);
    res.status(500).json({ error: "Registration failed" });
  }
}
async function postLogin(req, res) {
  try {
    console.log("Login request body:", req.body);
    const body = loginSchema.parse(req.body);
    console.log("Body parsed successfully:", body);
    if (body.role === "GUEST") {
      return await handleGuestLogin(body, res);
    }
    const user = await prisma$2.user.findUnique({
      where: { email: body.email }
      // include user companies relation
    });
    if (!user) {
      console.log("User not found for email:", body.email);
      return res.status(401).json({ error: "Invalid email or password" });
    }
    console.log("Found user:", user);
    if (!user.passwordHash) {
      console.log("User is Google OAuth user, no password hash");
      return res.status(401).json({
        error: "This account uses Google login. Please sign in with Google."
      });
    }
    console.log("Comparing password for user:", user.email);
    const isValidPassword = await bcrypt.compare(body.password, user.passwordHash);
    console.log("Password valid:", isValidPassword);
    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    if (!user.isVerified) {
      return res.status(401).json({
        error: "Email chưa được xác nhận. Vui lòng kiểm tra email và xác nhận tài khoản trước khi đăng nhập.",
        needsVerification: true
      });
    }
    if (body.role && user.role !== body.role && user.role !== "ADMIN") {
      return res.status(403).json({
        error: `Tài khoản này là ${user.role === "CANDIDATE" ? "Ứng viên" : "Nhà tuyển dụng"}. Vui lòng chọn đúng vai trò.`,
        expectedRole: user.role,
        providedRole: body.role
      });
    }
    console.log("Generating JWT token for user:", user.id);
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role
      },
      JWT_SECRET$1,
      { expiresIn: "7d" }
    );
    console.log("Generated token for user:", user.id);
    const { passwordHash, ...userWithoutPassword } = user;
    res.json({
      message: "Login successful",
      user: userWithoutPassword,
      token
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.log("Zod validation error:", error.errors);
      return res.status(400).json({
        error: "Validation failed",
        details: error.errors
      });
    }
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
}
async function handleGuestLogin(body, res) {
  try {
    const timestamp = Date.now();
    const guestEmail = `guest_${timestamp}@guest.local`;
    const guestName = `Guest User ${timestamp.toString().slice(-6)}`;
    const guestUser = await prisma$2.user.create({
      data: {
        email: guestEmail,
        name: guestName,
        passwordHash: "",
        // No password for guests
        role: "GUEST",
        isVerified: true,
        // Auto-verify guest users
        isActive: true
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true
      }
    });
    const token = jwt.sign(
      {
        userId: guestUser.id,
        email: guestUser.email,
        role: guestUser.role
      },
      JWT_SECRET$1,
      { expiresIn: "24h" }
      // Guests have shorter session
    );
    console.log("Guest user created:", guestUser.id);
    res.json({
      message: "Guest login successful",
      user: guestUser,
      token
    });
  } catch (error) {
    console.error("Guest login error:", error);
    res.status(500).json({ error: "Guest login failed" });
  }
}
const uploadDir = path$1.join(process.cwd(), "uploads");
if (!fs$1.existsSync(uploadDir)) fs$1.mkdirSync(uploadDir, { recursive: true });
const upload$4 = multer({ dest: uploadDir });
const postUploadCV = [
  upload$4.single("file"),
  async (req, res) => {
    const user = req.user;
    if (!req.file) return res.status(400).json({ error: "Missing file" });
    const cv = await prisma$8.cV.create({
      data: { userId: user.userId, filePath: req.file.path }
    });
    return res.json({ id: cv.id, filePath: cv.filePath });
  }
];
const getMe = async (req, res) => {
  const user = req.user;
  const me = await prisma$8.user.findUnique({
    where: { id: user.userId },
    select: { id: true, name: true, email: true, role: true, avatarUrl: true }
  });
  return res.json({ user: me });
};
v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});
const companyLogoStorage = new CloudinaryStorage({
  cloudinary: v2,
  params: async (req, file) => {
    return {
      folder: "FYP TUYỂN DỤNG/logo cty",
      format: "png",
      public_id: "logo-" + Date.now() + "-" + Math.round(Math.random() * 1e9),
      transformation: [
        { width: 500, height: 500, crop: "limit" },
        { quality: "auto" },
        { fetch_format: "auto" }
      ]
    };
  }
});
const avatarStorage = new CloudinaryStorage({
  cloudinary: v2,
  params: async (req, file) => {
    return {
      folder: "FYP TUYỂN DỤNG/user-avatars",
      format: "png",
      public_id: "avatar-" + Date.now() + "-" + Math.round(Math.random() * 1e9),
      transformation: [
        { width: 300, height: 300, crop: "limit" },
        { quality: "auto" },
        { fetch_format: "auto" }
      ]
    };
  }
});
const courseImageStorage = new CloudinaryStorage({
  cloudinary: v2,
  params: async (req, file) => {
    return {
      folder: "FYP TUYỂN DỤNG/course-images",
      format: "jpg",
      public_id: "course-" + Date.now() + "-" + Math.round(Math.random() * 1e9),
      transformation: [
        { width: 800, crop: "limit" },
        { quality: "auto" },
        { fetch_format: "auto" }
      ]
    };
  }
});
const blogImageStorage = new CloudinaryStorage({
  cloudinary: v2,
  params: async (req, file) => {
    return {
      folder: "FYP TUYỂN DỤNG/blog-images",
      format: "jpg",
      public_id: "blog-" + Date.now() + "-" + Math.round(Math.random() * 1e9),
      transformation: [
        { width: 1200, crop: "limit" },
        { quality: "auto" },
        { fetch_format: "auto" }
      ]
    };
  }
});
const mediaStorage$1 = new CloudinaryStorage({
  cloudinary: v2,
  params: async (req, file) => {
    let format = "auto";
    if (file.mimetype.includes("png")) {
      format = "png";
    } else if (file.mimetype.includes("gif")) {
      format = "gif";
    } else if (file.mimetype.includes("webp")) {
      format = "webp";
    } else {
      format = "jpg";
    }
    return {
      folder: "FYP TUYỂN DỤNG/media",
      format,
      public_id: "media-" + Date.now() + "-" + Math.round(Math.random() * 1e9),
      transformation: [
        { quality: "auto:good" },
        { fetch_format: "auto" }
      ]
    };
  }
});
const cloudinary = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  avatarStorage,
  blogImageStorage,
  cloudinary: v2,
  companyLogoStorage,
  courseImageStorage,
  mediaStorage: mediaStorage$1
}, Symbol.toStringTag, { value: "Module" }));
const companySchema = z.object({
  name: z.string().min(2),
  website: z.string().url().optional().nullable(),
  description: z.string().optional().nullable(),
  logoUrl: z.string().url().optional().nullable(),
  size: z.string().optional().nullable(),
  founded: z.number().int().min(1800).max((/* @__PURE__ */ new Date()).getFullYear() + 5).optional().nullable(),
  location: z.string().optional().nullable(),
  industryId: z.string().optional().nullable()
});
const upload$3 = multer({
  storage: companyLogoStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  }
});
const uploadLogoMiddleware = upload$3;
const getCompanies = async (req, res) => {
  try {
    const {
      name,
      location,
      industryId,
      page = "1",
      limit = "10"
    } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;
    const where = {};
    if (name) where.name = { contains: name };
    if (location) where.location = { contains: location };
    if (industryId) where.industryId = industryId;
    const total = await prisma$8.company.count({ where });
    const companies = await prisma$8.company.findMany({
      where,
      include: {
        industry: true,
        jobs: {
          where: { isActive: true },
          select: { id: true }
        }
      },
      skip,
      take: limitNum,
      orderBy: { createdAt: "desc" }
    });
    res.json({
      success: true,
      companies: companies.map((company) => ({
        ...company,
        jobCount: company.jobs.length
      })),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error("Get companies error:", error);
    res.status(500).json({ error: "Failed to fetch companies" });
  }
};
const getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;
    const company = await prisma$8.company.findUnique({
      where: { id },
      include: {
        industry: true,
        jobs: {
          where: {
            isActive: true
          },
          include: {
            skills: {
              include: {
                skill: true
              }
            },
            applications: true
          }
        }
      }
    });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    res.json({
      success: true,
      company
    });
  } catch (error) {
    console.error("Get company by ID error:", error);
    res.status(500).json({ error: "Failed to fetch company" });
  }
};
const createCompany = async (req, res) => {
  try {
    const user = req.user;
    if (user.role !== "EMPLOYER" && user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only employers can create companies" });
    }
    const parsed = companySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const company = await prisma$8.company.create({
      data: {
        name: parsed.data.name,
        website: parsed.data.website,
        description: parsed.data.description,
        size: parsed.data.size,
        founded: parsed.data.founded,
        location: parsed.data.location,
        industryId: parsed.data.industryId || null,
        logoUrl: parsed.data.logoUrl
      }
    });
    await prisma$8.userCompany.create({
      data: {
        userId: user.userId,
        companyId: company.id,
        role: "OWNER"
      }
    });
    const fullCompany = await prisma$8.company.findUnique({
      where: { id: company.id },
      include: {
        industry: true
      }
    });
    return res.status(201).json({
      message: "Company created successfully",
      company: fullCompany
    });
  } catch (error) {
    console.error("Error creating company:", error);
    return res.status(500).json({ error: "Failed to create company" });
  }
};
const updateCompany$1 = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    console.log(`[DEBUG] Update company request for ID: ${id}`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    console.log(`[DEBUG] Request body:`, req.body);
    const company = await prisma$8.company.findUnique({
      where: { id }
    });
    if (!company) {
      console.log(`[ERROR] Company not found for ID: ${id}`);
      return res.status(404).json({ error: "Company not found" });
    }
    const userWithCompany = await prisma$8.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } }
    });
    const hasCompanyAccess = userWithCompany?.userCompanies?.some((uc) => uc.companyId === id);
    if (user.role !== "ADMIN" && !hasCompanyAccess) {
      console.log(`[ERROR] User ${user.userId} not authorized to update company ${id}`);
      return res.status(403).json({ error: "Not authorized to update this company" });
    }
    const parsed = companySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      console.log(`[ERROR] Validation failed for company update:`, parsed.error.flatten());
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    console.log(`[DEBUG] Parsed data:`, parsed.data);
    const updatedCompany = await prisma$8.company.update({
      where: { id },
      data: {
        ...parsed.data,
        // Xử lý các giá trị null
        website: parsed.data.website || null,
        description: parsed.data.description || null,
        logoUrl: parsed.data.logoUrl || null,
        size: parsed.data.size || null,
        founded: parsed.data.founded || null,
        location: parsed.data.location || null,
        industryId: parsed.data.industryId || null
      }
    });
    console.log(`[SUCCESS] Company updated successfully: ${id}`);
    return res.json({
      message: "Company updated successfully",
      company: updatedCompany
    });
  } catch (error) {
    console.error("[ERROR] Error updating company:", error);
    return res.status(500).json({ error: "Failed to update company" });
  }
};
const uploadCompanyLogo = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    console.log(`[DEBUG] Upload logo request for company ID: ${id}`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    if (!req.file) {
      console.log(`[ERROR] No file uploaded for company ID: ${id}`);
      return res.status(400).json({ error: "No file uploaded" });
    }
    const company = await prisma$8.company.findUnique({
      where: { id }
    });
    if (!company) {
      console.log(`[ERROR] Company not found for ID: ${id}`);
      return res.status(404).json({ error: "Company not found" });
    }
    const userWithCompany = await prisma$8.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } }
    });
    const hasCompanyAccess = userWithCompany?.userCompanies?.some((uc) => uc.companyId === id);
    if (user.role !== "ADMIN" && !hasCompanyAccess) {
      console.log(`[ERROR] User ${user.userId} not authorized to update company ${id}`);
      return res.status(403).json({ error: "Not authorized to update this company" });
    }
    const fileUrl = req.file.path;
    console.log(`[DEBUG] Generated Cloudinary URL: ${fileUrl}`);
    if (company.logoUrl) {
      try {
        let publicId = null;
        if (company.logoUrl.includes("cloudinary.com")) {
          try {
            const url = new URL(company.logoUrl);
            const pathParts = url.pathname.split("/");
            const uploadIndex = pathParts.indexOf("upload");
            if (uploadIndex !== -1 && uploadIndex + 1 < pathParts.length) {
              let extractedPublicId = pathParts[uploadIndex + 1];
              if (extractedPublicId && extractedPublicId.startsWith("v") && !isNaN(Number(extractedPublicId.substring(1)))) {
                if (uploadIndex + 2 < pathParts.length) {
                  extractedPublicId = pathParts[uploadIndex + 2];
                }
              }
              if (extractedPublicId) {
                publicId = extractedPublicId.split(".")[0];
              }
            }
          } catch (urlError) {
            console.error("Error parsing Cloudinary URL:", urlError);
            const parts = company.logoUrl.split("/");
            const lastPart = parts[parts.length - 1];
            publicId = lastPart.split(".")[0];
          }
        } else {
          console.log("Skipping Cloudinary deletion for non-Cloudinary URL:", company.logoUrl);
        }
        if (publicId) {
          await new Promise((resolve, reject) => {
            v2.uploader.destroy(publicId, (result, error) => {
              if (error) {
                console.error("Error deleting old image from Cloudinary:", error);
              } else {
                console.log("Successfully deleted old image from Cloudinary:", result);
              }
              resolve(result);
            });
          });
        }
      } catch (cloudinaryError) {
        console.error("Unexpected error during old image Cloudinary deletion:", cloudinaryError);
      }
    }
    const updatedCompany = await prisma$8.company.update({
      where: { id },
      data: {
        logoUrl: fileUrl
      }
    });
    console.log(`[SUCCESS] Logo uploaded successfully for company ${id}`);
    return res.json({
      message: "Company logo uploaded successfully",
      company: updatedCompany,
      fileUrl
    });
  } catch (error) {
    console.error("[ERROR] Error uploading company logo:", error);
    return res.status(500).json({ error: "Failed to upload company logo" });
  }
};
const deleteCompanyLogo = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    console.log(`[DEBUG] Delete logo request for company ID: ${id}`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    const company = await prisma$8.company.findUnique({
      where: { id }
    });
    if (!company) {
      console.log(`[ERROR] Company not found for ID: ${id}`);
      return res.status(404).json({ error: "Company not found" });
    }
    const userWithCompany = await prisma$8.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } }
    });
    const hasCompanyAccess = userWithCompany?.userCompanies?.some((uc) => uc.companyId === id);
    if (user.role !== "ADMIN" && !hasCompanyAccess) {
      console.log(`[ERROR] User ${user.userId} not authorized to update company ${id}`);
      return res.status(403).json({ error: "Not authorized to update this company" });
    }
    if (company.logoUrl) {
      try {
        let publicId = null;
        if (company.logoUrl.includes("cloudinary.com")) {
          try {
            const url = new URL(company.logoUrl);
            const pathParts = url.pathname.split("/");
            const uploadIndex = pathParts.indexOf("upload");
            if (uploadIndex !== -1 && uploadIndex + 1 < pathParts.length) {
              let extractedPublicId = pathParts[uploadIndex + 1];
              if (extractedPublicId && extractedPublicId.startsWith("v") && !isNaN(Number(extractedPublicId.substring(1)))) {
                if (uploadIndex + 2 < pathParts.length) {
                  extractedPublicId = pathParts[uploadIndex + 2];
                }
              }
              if (extractedPublicId) {
                publicId = extractedPublicId.split(".")[0];
              }
            }
          } catch (urlError) {
            console.error("Error parsing Cloudinary URL:", urlError);
            const parts = company.logoUrl.split("/");
            const lastPart = parts[parts.length - 1];
            publicId = lastPart.split(".")[0];
          }
        } else {
          console.log("Skipping Cloudinary deletion for non-Cloudinary URL:", company.logoUrl);
        }
        if (publicId) {
          await new Promise((resolve, reject) => {
            v2.uploader.destroy(publicId, (result, error) => {
              if (error) {
                console.error("Error deleting image from Cloudinary:", error);
              } else {
                console.log("Successfully deleted image from Cloudinary:", result);
              }
              resolve(result);
            });
          });
        }
      } catch (cloudinaryError) {
        console.error("Unexpected error during Cloudinary deletion:", cloudinaryError);
      }
    }
    const updatedCompany = await prisma$8.company.update({
      where: { id },
      data: {
        logoUrl: null
      }
    });
    console.log(`[SUCCESS] Logo deleted successfully for company ${id}`);
    return res.json({
      message: "Company logo deleted successfully",
      company: updatedCompany
    });
  } catch (error) {
    console.error("[ERROR] Error deleting company logo:", error);
    return res.status(500).json({ error: "Failed to delete company logo" });
  }
};
const deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    console.log(`[DEBUG] Delete company request for ID: ${id}`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    const company = await prisma$8.company.findUnique({
      where: { id }
    });
    if (!company) {
      console.log(`[ERROR] Company not found for ID: ${id}`);
      return res.status(404).json({ error: "Company not found" });
    }
    if (user.role !== "ADMIN") {
      const userWithCompany = await prisma$8.user.findUnique({
        where: { id: user.userId },
        include: { userCompanies: { include: { company: true } } }
      });
      const hasCompanyAccess = userWithCompany?.userCompanies?.some((uc) => uc.companyId === id);
      if (!hasCompanyAccess) {
        console.log(`[ERROR] User ${user.userId} not authorized to delete company ${id}`);
        return res.status(403).json({ error: "Not authorized to delete this company" });
      }
    }
    const companyWithJobs = await prisma$8.company.findUnique({
      where: { id },
      include: {
        jobs: {
          select: {
            id: true
          }
        }
      }
    });
    if (companyWithJobs && companyWithJobs.jobs.length > 0) {
      return res.status(400).json({
        error: "Cannot delete company with active jobs. Please delete all jobs first."
      });
    }
    if (company.logoUrl && company.logoUrl.includes("cloudinary.com")) {
      try {
        let publicId = null;
        const url = new URL(company.logoUrl);
        const pathParts = url.pathname.split("/");
        const uploadIndex = pathParts.indexOf("upload");
        if (uploadIndex !== -1 && uploadIndex + 1 < pathParts.length) {
          let extractedPublicId = pathParts[uploadIndex + 1];
          if (extractedPublicId && extractedPublicId.startsWith("v") && !isNaN(Number(extractedPublicId.substring(1)))) {
            if (uploadIndex + 2 < pathParts.length) {
              extractedPublicId = pathParts[uploadIndex + 2];
            }
          }
          if (extractedPublicId) {
            publicId = extractedPublicId.split(".")[0];
          }
        }
        if (publicId) {
          await new Promise((resolve, reject) => {
            v2.uploader.destroy(publicId, (result, error) => {
              if (error) {
                console.error("Error deleting company logo from Cloudinary:", error);
              } else {
                console.log("Successfully deleted company logo from Cloudinary:", result);
              }
              resolve(result);
            });
          });
        }
      } catch (cloudinaryError) {
        console.error("Unexpected error during Cloudinary logo deletion:", cloudinaryError);
      }
    }
    await prisma$8.company.delete({ where: { id } });
    console.log(`[SUCCESS] Company deleted successfully: ${id}`);
    return res.json({
      message: "Company deleted successfully"
    });
  } catch (error) {
    console.error("[ERROR] Error deleting company:", error);
    return res.status(500).json({ error: "Failed to delete company" });
  }
};
const uploadLogoTemp = async (req, res) => {
  try {
    const user = req.user;
    console.log(`[DEBUG] Upload temporary logo request`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    if (!req.file) {
      console.log(`[ERROR] No file uploaded`);
      return res.status(400).json({ error: "No file uploaded" });
    }
    const fileUrl = req.file.path;
    console.log(`[DEBUG] Generated Cloudinary URL: ${fileUrl}`);
    console.log(`[SUCCESS] Logo uploaded successfully to temp storage`);
    return res.json({
      message: "Company logo uploaded successfully",
      imageUrl: fileUrl
    });
  } catch (error) {
    console.error("[ERROR] Error uploading temporary company logo:", error);
    return res.status(500).json({ error: "Failed to upload company logo" });
  }
};
const prisma$1 = new PrismaClient();
z.object({
  jobId: z.string(),
  cvId: z.string().optional(),
  coverNote: z.string().optional()
});
const updateApplicationSchema = z.object({
  status: z.enum(["PENDING", "REVIEWING", "INTERVIEW", "OFFER", "REJECTED"]).optional(),
  feedback: z.string().optional(),
  interviewDate: z.string().datetime().optional()
});
async function updateApplication$1(req, res) {
  try {
    const user = req.user;
    const { id } = req.params;
    const body = updateApplicationSchema.parse(req.body);
    const application = await prisma$1.application.findUnique({
      where: { id },
      include: {
        job: {
          include: {
            company: true
          }
        }
      }
    });
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    if (user?.role === "EMPLOYER") {
      const userRecord = await prisma$1.user.findUnique({
        where: { id: user.userId },
        include: { userCompanies: true }
      });
      const hasCompanyAccess = userRecord?.userCompanies?.some((uc) => uc.companyId === application.job.companyId);
      if (!hasCompanyAccess) {
        return res.status(403).json({ error: "Access denied" });
      }
    }
    const updated = await prisma$1.application.update({
      where: { id },
      data: {
        status: body.status,
        feedback: body.feedback,
        interviewDate: body.interviewDate ? new Date(body.interviewDate) : void 0
      },
      include: {
        job: {
          include: {
            company: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        cv: true
      }
    });
    const statusChanged = body.status && body.status !== application.status;
    const feedbackUpdated = body.feedback !== void 0 && body.feedback !== null;
    if (statusChanged || feedbackUpdated) {
      try {
        console.log("[NOTIFICATION] Sending status update notification to candidate:", updated.user.email);
        console.log("[NOTIFICATION] Status changed:", statusChanged, "Feedback updated:", feedbackUpdated);
        const emailResult = await sendApplicationStatusUpdateEmail(
          updated.user.email,
          updated.user.name,
          updated.job.title,
          updated.job.company.name,
          body.status || application.status,
          body.feedback
        );
        let messageContent = "";
        if (statusChanged && feedbackUpdated) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updated.job.title} tại ${updated.job.company.name} thành: ${body.status}. Phản hồi: ${body.feedback}`;
        } else if (statusChanged) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updated.job.title} tại ${updated.job.company.name} thành: ${body.status}`;
        } else if (feedbackUpdated) {
          messageContent = `Nhà tuyển dụng đã gửi phản hồi cho hồ sơ ứng tuyển vị trí ${updated.job.title} tại ${updated.job.company.name}: ${body.feedback}`;
        }
        console.log("[NOTIFICATION] Creating system message with content:", messageContent);
        const message = await prisma$1.message.create({
          data: {
            content: messageContent,
            userId: updated.userId
          }
        });
        console.log("[NOTIFICATION] Message created successfully:", message.id);
        console.log("[NOTIFICATION] Email and message sent successfully");
      } catch (emailError) {
        console.error("[ERROR] Failed to send notification email:", emailError);
      }
    } else {
      console.log("[NOTIFICATION] No notification sent - no changes to status or feedback");
    }
    res.json({
      message: "Application updated successfully",
      application: updated
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.errors
      });
    }
    console.error("Update application error:", error);
    res.status(500).json({ error: "Failed to update application" });
  }
}
async function deleteApplication(req, res) {
  try {
    const user = req.user;
    const { id } = req.params;
    const application = await prisma$1.application.findUnique({
      where: { id }
    });
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    if (user?.role === "CANDIDATE" && application.userId !== user.userId) {
      return res.status(403).json({ error: "Access denied" });
    }
    await prisma$1.application.delete({
      where: { id }
    });
    res.json({ message: "Application deleted successfully" });
  } catch (error) {
    console.error("Delete application error:", error);
    res.status(500).json({ error: "Failed to delete application" });
  }
}
async function sendDirectMessage(req, res) {
  try {
    const user = req.user;
    if (user?.role !== "EMPLOYER" && user?.role !== "ADMIN") {
      return res.status(403).json({ error: "Only employers can send messages to candidates" });
    }
    const { applicationId, message } = req.body;
    if (!applicationId || !message) {
      return res.status(400).json({ error: "Application ID and message are required" });
    }
    const application = await prisma$1.application.findUnique({
      where: { id: applicationId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    const userRecord = await prisma$1.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: true }
    });
    const companyIds = userRecord?.userCompanies?.map((uc) => uc.companyId) || [];
    if (!companyIds.includes(application.job.companyId)) {
      return res.status(403).json({ error: "Not authorized to contact this candidate" });
    }
    res.json({
      success: true,
      message: "Message sent successfully",
      data: {
        applicationId,
        messageId: `msg_${Date.now()}`,
        sentAt: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("Send direct message error:", error);
    res.status(500).json({ error: "Failed to send message" });
  }
}
async function getVerifyEmail(req, res) {
  try {
    const { code, email } = req.query;
    if (!code || typeof code !== "string" || !email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Mã xác nhận và email là bắt buộc"
      });
    }
    console.log("🔍 [DEBUG] Raw email from query:", email);
    console.log("🔍 [DEBUG] Code from query:", code);
    const decodedEmail = decodeURIComponent(email);
    console.log("🔍 [DEBUG] Decoded email:", decodedEmail);
    const result = await verifyEmailCode(decodedEmail, code);
    if (result.success) {
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Xác nhận email thành công</title>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f0f9ff; }
            .container { max-width: 500px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            .success { color: #10b981; font-size: 48px; margin-bottom: 20px; }
            h1 { color: #0f172a; margin-bottom: 15px; }
            p { color: #64748b; margin-bottom: 25px; }
            .btn { background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="success">✓</div>
            <h1>Xác nhận email thành công!</h1>
            <p>Email của bạn đã được xác nhận. Bây giờ bạn có thể đăng nhập vào hệ thống.</p>
            <a href="/auth" class="btn">Đăng nhập ngay</a>
          </div>
        </body>
        </html>
      `);
    } else {
      res.status(400).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Xác nhận email thất bại</title>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #fef2f2; }
            .container { max-width: 500px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            .error { color: #ef4444; font-size: 48px; margin-bottom: 20px; }
            h1 { color: #0f172a; margin-bottom: 15px; }
            p { color: #64748b; margin-bottom: 25px; }
            .btn { background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="error">✗</div>
            <h1>Xác nhận email thất bại</h1>
            <p>${result.message}</p>
            <a href="/auth" class="btn">Quay lại đăng nhập</a>
            <a href="/" class="btn" style="background: #6b7280;">Về trang chủ</a>
          </div>
        </body>
        </html>
      `);
    }
  } catch (error) {
    console.error("Error in verify email:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi xác nhận email"
    });
  }
}
async function postVerifyEmail(req, res) {
  try {
    const { code, email } = req.body;
    if (!code || !email) {
      return res.status(400).json({
        success: false,
        message: "Mã xác nhận và email là bắt buộc"
      });
    }
    const decodedEmail = typeof email === "string" ? decodeURIComponent(email) : email;
    const result = await verifyEmailCode(decodedEmail, code);
    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    console.error("Error in verify email:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi xác nhận email"
    });
  }
}
async function postResendVerification(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email là bắt buộc"
      });
    }
    const decodedEmail = typeof email === "string" ? decodeURIComponent(email) : email;
    const { PrismaClient: PrismaClient2 } = await import("@prisma/client");
    const prisma2 = new PrismaClient2();
    const user = await prisma2.user.findUnique({
      where: { email: decodedEmail }
    });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Người dùng không tồn tại"
      });
    }
    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email đã được xác nhận trước đó"
      });
    }
    const { generateVerificationCode: generateVerificationCode2, sendVerificationEmail: sendVerificationEmail2 } = await Promise.resolve().then(() => emailService);
    const verificationCode = generateVerificationCode2();
    const verificationCodeExpires = new Date(Date.now() + 24 * 60 * 60 * 1e3);
    await prisma2.user.update({
      where: { email: decodedEmail },
      data: {
        verificationCode,
        verificationCodeExpires
      }
    });
    const emailResult = await sendVerificationEmail2(decodedEmail, user.name, verificationCode);
    if (emailResult.success) {
      res.status(200).json({
        success: true,
        message: "Email xác nhận đã được gửi lại"
      });
    } else {
      res.status(500).json({
        success: false,
        message: "Gửi email xác nhận thất bại"
      });
    }
  } catch (error) {
    console.error("Error in resend verification:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi gửi lại email xác nhận"
    });
  }
}
const upload$2 = multer({
  storage: mediaStorage$1,
  limits: { fileSize: 5 * 1024 * 1024 },
  // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  }
});
const uploadJobImageMiddleware = upload$2;
const uploadJobImage = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    console.log(`[DEBUG] Upload job image request for job ID: ${id}`);
    console.log(`[DEBUG] User ID: ${user.userId}, Role: ${user.role}`);
    if (!req.file) {
      console.log(`[ERROR] No file uploaded for job ID: ${id}`);
      return res.status(400).json({ error: "No file uploaded" });
    }
    const job = await prisma$8.job.findUnique({
      where: { id },
      include: { company: true }
    });
    if (!job) {
      console.log(`[ERROR] Job not found for ID: ${id}`);
      return res.status(404).json({ error: "Job not found" });
    }
    if (user.role !== "ADMIN") {
      const userWithCompanies = await prisma$8.user.findUnique({
        where: { id: user.userId },
        include: { userCompanies: true }
      });
      const hasCompanyAccess = userWithCompanies?.userCompanies?.some((uc) => uc.companyId === job.companyId);
      if (!hasCompanyAccess) {
        console.log(`[ERROR] User ${user.userId} not authorized to update job ${id}`);
        return res.status(403).json({ error: "Not authorized to update this job" });
      }
    }
    const fileUrl = req.file.path || req.file.secure_url;
    console.log(`[DEBUG] Generated Cloudinary URL: ${fileUrl}`);
    if (!fileUrl) {
      console.log(`[ERROR] No URL returned from Cloudinary for job ID: ${id}`);
      return res.status(500).json({ error: "Failed to upload job image - no URL returned" });
    }
    const updatedJob = await prisma$8.job.update({
      where: { id },
      data: {
        imageUrl: fileUrl
      }
    });
    console.log(`[SUCCESS] Job image uploaded successfully for job ${id}`);
    return res.json({
      message: "Job image uploaded successfully",
      job: updatedJob,
      fileUrl
    });
  } catch (error) {
    console.error("[ERROR] Error uploading job image:", error);
    return res.status(500).json({ error: "Failed to upload job image" });
  }
};
const uploadJobImageForNewJob = async (req, res) => {
  try {
    const user = req.user;
    console.log(`[DEBUG] Upload job image request for new job by user: ${user.userId}`);
    if (!req.file) {
      console.log(`[ERROR] No file uploaded for new job`);
      return res.status(400).json({ error: "No file uploaded" });
    }
    const fileUrl = req.file.path;
    console.log(`[DEBUG] Generated Cloudinary URL: ${fileUrl}`);
    return res.json({
      message: "Job image uploaded successfully, use this URL when creating the job",
      imageUrl: fileUrl
    });
  } catch (error) {
    console.error("[ERROR] Error uploading job image for new job:", error);
    return res.status(500).json({ error: "Failed to upload job image" });
  }
};
const uploadJobImageRoute = [
  uploadJobImageMiddleware.single("image"),
  uploadJobImage
];
const uploadJobImageForNewJobRoute = [
  uploadJobImageMiddleware.single("image"),
  uploadJobImageForNewJob
];
const router$5 = Router();
const storage$1 = multer.memoryStorage();
const upload$1 = multer({
  storage: storage$1,
  limits: {
    fileSize: 10 * 1024 * 1024
    // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (req.path.includes("profile") && req.method === "PUT") {
      if (file.mimetype.startsWith("image/")) {
        cb(null, true);
      } else {
        cb(new Error("Only image files allowed for avatar"));
      }
    } else if (req.path.includes("cvs") && req.method === "POST") {
      const allowedMimes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ];
      if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error("Only PDF and DOC files allowed for CV"));
      }
    } else {
      cb(null, true);
    }
  }
});
router$5.put("/profile", requireAuth, upload$1.single("avatar"), updateProfile);
router$5.get("/skills", requireAuth, getSkills);
router$5.post("/skills", requireAuth, addSkill);
router$5.delete("/skills/:skillId", requireAuth, deleteSkill);
router$5.get("/skills/public/list", getAllSkills);
router$5.get("/cvs", requireAuth, getCVs);
router$5.post("/cvs", requireAuth, upload$1.single("cv"), uploadCV);
router$5.delete("/cvs/:cvId", requireAuth, deleteCV);
router$5.get("/dashboard/stats", requireAuth, getDashboardStats$1);
router$5.get("/saved-jobs", requireAuth, getSavedJobs);
router$5.post("/saved-jobs", requireAuth, saveJob);
router$5.delete("/saved-jobs/:jobId", requireAuth, unsaveJob);
router$5.get("/applications", requireAuth, getApplications);
router$5.get("/applications/:applicationId", requireAuth, getApplication);
router$5.post("/applications", requireAuth, createApplication);
router$5.post("/applications/:applicationId/withdraw", requireAuth, withdrawApplication);
router$5.get("/recommendations", requireAuth, getRecommendedJobs);
router$5.get("/companies", requireAuth, getUserCompanies);
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "uploads/admin";
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  }
});
const uploadMiddleware = upload;
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalJobs,
      totalCompanies,
      totalApplications,
      recentUsers,
      recentJobs,
      activeJobs,
      pendingApplications
    ] = await Promise.all([
      prisma$8.user.count(),
      prisma$8.job.count(),
      prisma$8.company.count(),
      prisma$8.application.count(),
      prisma$8.user.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, email: true, role: true, createdAt: true }
      }),
      prisma$8.job.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { company: true }
      }),
      prisma$8.job.count({ where: { isActive: true } }),
      prisma$8.application.count({ where: { status: "PENDING" } })
    ]);
    res.json({
      success: true,
      stats: {
        totalUsers,
        totalJobs,
        totalCompanies,
        totalApplications,
        activeJobs,
        pendingApplications
      },
      recent: {
        users: recentUsers,
        jobs: recentJobs
      }
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
};
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};
    if (search && search !== "undefined" && search !== "null") {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } }
      ];
    }
    if (role && role !== "undefined" && role !== "null" && role !== "") {
      where.role = role;
    }
    const [users, total] = await Promise.all([
      prisma$8.user.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: "desc" },
        include: {
          userCompanies: { include: { company: true } },
          _count: {
            select: {
              applications: true,
              cvs: true
            }
          }
        }
      }),
      prisma$8.user.count({ where })
    ]);
    res.json({
      success: true,
      users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, phone, address, bio, isActive } = req.body;
    const user = await prisma$8.user.update({
      where: { id },
      data: {
        name,
        email,
        role,
        phone,
        address,
        bio
        // Add isActive field to schema if needed
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        address: true,
        bio: true,
        createdAt: true,
        updatedAt: true
      }
    });
    res.json({ success: true, user });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ error: "Failed to update user" });
  }
};
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma$8.user.findUnique({ where: { id } });
    if (user?.role === "ADMIN") {
      return res.status(403).json({ error: "Cannot delete admin user" });
    }
    await prisma$8.user.delete({ where: { id } });
    res.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ error: "Failed to delete user" });
  }
};
const getAllJobs = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } }
      ];
    }
    if (status) {
      where.isActive = status === "active";
    }
    const [jobs, total] = await Promise.all([
      prisma$8.job.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: "desc" },
        include: {
          company: true,
          industry: true,
          skills: { include: { skill: true } },
          _count: {
            select: {
              applications: true
            }
          }
        }
      }),
      prisma$8.job.count({ where })
    ]);
    res.json({
      success: true,
      jobs,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error("Get all jobs error:", error);
    res.status(500).json({ error: "Failed to fetch jobs" });
  }
};
const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, location, type, experienceLevel, salaryMin, salaryMax, isActive } = req.body;
    const job = await prisma$8.job.update({
      where: { id },
      data: {
        title,
        description,
        location,
        type,
        experienceLevel,
        salaryMin: salaryMin ? Number(salaryMin) : null,
        salaryMax: salaryMax ? Number(salaryMax) : null,
        isActive
      },
      include: {
        company: true,
        industry: true,
        skills: { include: { skill: true } }
      }
    });
    res.json({ success: true, job });
  } catch (error) {
    console.error("Update job error:", error);
    res.status(500).json({ error: "Failed to update job" });
  }
};
const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma$8.job.delete({ where: { id } });
    res.json({ success: true, message: "Job deleted successfully" });
  } catch (error) {
    console.error("Delete job error:", error);
    res.status(500).json({ error: "Failed to delete job" });
  }
};
const getAllCompanies = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};
    if (search) {
      where.name = { contains: search };
    }
    const [companies, total] = await Promise.all([
      prisma$8.company.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: "desc" },
        include: {
          industry: true,
          _count: {
            select: {
              jobs: true,
              userCompanies: true
            }
          }
        }
      }),
      prisma$8.company.count({ where })
    ]);
    res.json({
      success: true,
      companies,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error("Get all companies error:", error);
    res.status(500).json({ error: "Failed to fetch companies" });
  }
};
const updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, website, description, size, founded, location, industryId } = req.body;
    const company = await prisma$8.company.update({
      where: { id },
      data: {
        name,
        website,
        description,
        size,
        founded: founded ? Number(founded) : null,
        location,
        industryId
      },
      include: {
        industry: true
      }
    });
    res.json({ success: true, company });
  } catch (error) {
    console.error("Update company error:", error);
    res.status(500).json({ error: "Failed to update company" });
  }
};
const uploadMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    const fileUrl = `/uploads/admin/${req.file.filename}`;
    res.json({
      success: true,
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: fileUrl
      }
    });
  } catch (error) {
    console.error("Upload media error:", error);
    res.status(500).json({ error: "Failed to upload media" });
  }
};
const deleteMedia = async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join("uploads/admin", filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    res.json({ success: true, message: "File deleted successfully" });
  } catch (error) {
    console.error("Delete media error:", error);
    res.status(500).json({ error: "Failed to delete media" });
  }
};
const getAllApplications = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, jobId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};
    if (status && status !== "undefined" && status !== "null" && status !== "") {
      where.status = status;
    }
    if (jobId && jobId !== "undefined" && jobId !== "null" && jobId !== "") {
      where.jobId = jobId;
    }
    const [applications, total] = await Promise.all([
      prisma$8.application.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, name: true, email: true }
          },
          job: {
            select: { id: true, title: true, company: { select: { name: true } } }
          },
          cv: {
            select: { id: true, fileName: true }
          }
        }
      }),
      prisma$8.application.count({ where })
    ]);
    res.json({
      success: true,
      applications,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error("Get all applications error:", error);
    res.status(500).json({ error: "Failed to fetch applications" });
  }
};
const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, feedback, interviewDate } = req.body;
    const application = await prisma$8.application.findUnique({
      where: { id }
    });
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    const updated = await prisma$8.application.update({
      where: { id },
      data: {
        status,
        feedback,
        interviewDate: interviewDate ? new Date(interviewDate) : null
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        },
        job: {
          select: { id: true, title: true, company: { select: { name: true } } }
        }
      }
    });
    const statusChanged = status && status !== application.status;
    const feedbackUpdated = feedback !== void 0 && feedback !== null;
    if (statusChanged || feedbackUpdated) {
      try {
        console.log("[NOTIFICATION] Admin sending status update notification to candidate:", updated.user.email);
        await sendApplicationStatusUpdateEmail(
          updated.user.email,
          updated.user.name,
          updated.job.title,
          updated.job.company.name,
          status || application.status,
          feedback
        );
        let messageContent = "";
        if (statusChanged && feedbackUpdated) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updated.job.title} tại ${updated.job.company.name} thành: ${status}. Phản hồi: ${feedback}`;
        } else if (statusChanged) {
          messageContent = `Nhà tuyển dụng đã cập nhật trạng thái hồ sơ ứng tuyển của bạn cho vị trí ${updated.job.title} tại ${updated.job.company.name} thành: ${status}`;
        } else if (feedbackUpdated) {
          messageContent = `Nhà tuyển dụng đã gửi phản hồi cho hồ sơ ứng tuyển vị trí ${updated.job.title} tại ${updated.job.company.name}: ${feedback}`;
        }
        await prisma$8.message.create({
          data: {
            content: messageContent,
            userId: updated.userId
          }
        });
        console.log("[NOTIFICATION] Admin notification sent successfully");
      } catch (emailError) {
        console.error("[ERROR] Admin failed to send notification email:", emailError);
      }
    }
    res.json({ success: true, application: updated });
  } catch (error) {
    console.error("Update application error:", error);
    res.status(500).json({ error: "Failed to update application" });
  }
};
const requireAdminAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Admin access token required" });
    }
    const token = authHeader.substring(7);
    const secret = process.env.JWT_SECRET || "your-secret-key";
    const decoded = jwt.verify(token, secret);
    const admin = await prisma$8.user.findUnique({
      where: {
        id: decoded.userId,
        role: "ADMIN"
      },
      select: { id: true, email: true, role: true }
    });
    if (!admin) {
      return res.status(403).json({ error: "Admin access denied" });
    }
    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid admin token" });
  }
};
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }
    const admin = await prisma$8.user.findUnique({
      where: {
        email,
        role: "ADMIN"
      }
    });
    if (!admin) {
      return res.status(401).json({ error: "Invalid admin credentials" });
    }
    const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid admin credentials" });
    }
    const secret = process.env.JWT_SECRET || "your-secret-key";
    const token = jwt.sign(
      {
        userId: admin.id,
        email: admin.email,
        role: "ADMIN"
      },
      secret,
      { expiresIn: "24h" }
    );
    res.json({
      success: true,
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role
      }
    });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
const adminLogout = async (req, res) => {
  res.json({ success: true, message: "Admin logged out successfully" });
};
const getAdminProfile = async (req, res) => {
  try {
    const admin = await prisma$8.user.findUnique({
      where: { id: req.admin.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        createdAt: true
      }
    });
    res.json({ success: true, admin });
  } catch (error) {
    console.error("Get admin profile error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
const getAllBlogs = async (req, res) => {
  try {
    const { page = "1", limit = "10", category, search } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const where = {
      status: "published"
    };
    if (category) {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { content: { contains: search, mode: "insensitive" } },
        { excerpt: { contains: search, mode: "insensitive" } }
      ];
    }
    const [blogs, total] = await Promise.all([
      prisma$8.blog.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { publishedAt: "desc" },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatarUrl: true
            }
          }
        }
      }),
      prisma$8.blog.count({ where })
    ]);
    res.json({
      success: true,
      blogs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error("Get blogs error:", error);
    res.status(500).json({ error: "Failed to fetch blogs" });
  }
};
const getBlogBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const blog = await prisma$8.blog.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            bio: true
          }
        }
      }
    });
    if (!blog) {
      return res.status(404).json({ error: "Blog not found" });
    }
    if (blog.status !== "published") {
      return res.status(404).json({ error: "Blog not found" });
    }
    res.json({ success: true, blog });
  } catch (error) {
    console.error("Get blog error:", error);
    res.status(500).json({ error: "Failed to fetch blog" });
  }
};
const getAdminBlogs = async (req, res) => {
  try {
    const { page = "1", limit = "10", status, search } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const where = {};
    if (status && status !== "all") {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { content: { contains: search, mode: "insensitive" } }
      ];
    }
    const [blogs, total] = await Promise.all([
      prisma$8.blog.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
        include: {
          author: {
            select: {
              id: true,
              name: true
            }
          }
        }
      }),
      prisma$8.blog.count({ where })
    ]);
    res.json({
      success: true,
      blogs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error("Get admin blogs error:", error);
    res.status(500).json({ error: "Failed to fetch blogs" });
  }
};
const getAdminBlogById = async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await prisma$8.blog.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
    if (!blog) {
      return res.status(404).json({ error: "Blog not found" });
    }
    res.json({ success: true, blog });
  } catch (error) {
    console.error("Get admin blog error:", error);
    res.status(500).json({ error: "Failed to fetch blog" });
  }
};
const createBlog = async (req, res) => {
  try {
    const { title, content, excerpt, category, status, slug, imageUrl } = req.body;
    const adminId = req.admin.id;
    const blogSlug = slug || title.toLowerCase().replace(/[^a-zA-Z0-9]+/g, "-");
    const blog = await prisma$8.blog.create({
      data: {
        title,
        slug: blogSlug,
        content,
        excerpt,
        category,
        status,
        imageUrl,
        author: { connect: { id: adminId } },
        publishedAt: status === "published" ? /* @__PURE__ */ new Date() : null
      }
    });
    res.status(201).json({ success: true, blog });
  } catch (error) {
    console.error("Create blog error:", error);
    res.status(500).json({ error: "Failed to create blog" });
  }
};
const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, excerpt, category, status, slug, imageUrl } = req.body;
    const blogSlug = slug || title.toLowerCase().replace(/[^a-zA-Z0-9]+/g, "-");
    const blog = await prisma$8.blog.update({
      where: { id },
      data: {
        title,
        slug: blogSlug,
        content,
        excerpt,
        category,
        status,
        imageUrl,
        publishedAt: status === "published" && !req.body.publishedAt ? /* @__PURE__ */ new Date() : void 0
      }
    });
    res.json({ success: true, blog });
  } catch (error) {
    console.error("Update blog error:", error);
    res.status(500).json({ error: "Failed to update blog" });
  }
};
const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma$8.blog.delete({ where: { id } });
    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (error) {
    console.error("Delete blog error:", error);
    res.status(500).json({ error: "Failed to delete blog" });
  }
};
const router$4 = Router();
const mediaStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "uploads/media";
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "media-" + uniqueSuffix + path.extname(file.originalname));
  }
});
const mediaUpload = multer({
  storage: mediaStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  }
});
router$4.post("/login", adminLogin);
router$4.post("/logout", requireAdminAuth, adminLogout);
router$4.get("/profile", requireAdminAuth, getAdminProfile);
router$4.use(requireAdminAuth);
router$4.get("/chat/messages", async (req, res) => {
  try {
    const { prisma: prisma2 } = req.app.locals;
    const messages = await prisma2.message.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatarUrl: true
          }
        }
      }
    });
    res.json({
      success: true,
      messages
    });
  } catch (error) {
    console.error("Get chat messages error:", error);
    res.status(500).json({ error: "Failed to fetch chat messages" });
  }
});
router$4.delete("/chat/messages/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma: prisma2 } = req.app.locals;
    await prisma2.message.delete({ where: { id } });
    res.json({ success: true, message: "Message deleted successfully" });
  } catch (error) {
    console.error("Delete message error:", error);
    res.status(500).json({ error: "Failed to delete message" });
  }
});
router$4.patch("/chat/messages/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const { prisma: prisma2 } = req.app.locals;
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: "Message content is required" });
    }
    if (content.length > 500) {
      return res.status(400).json({ error: "Message too long (max 500 characters)" });
    }
    const message = await prisma2.message.update({
      where: { id },
      data: { content: content.trim() },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatarUrl: true
          }
        }
      }
    });
    res.json({
      success: true,
      message
    });
  } catch (error) {
    console.error("Edit message error:", error);
    res.status(500).json({ error: "Failed to edit message" });
  }
});
router$4.get("/dashboard/stats", getDashboardStats);
router$4.get("/dashboard", getDashboardStats);
router$4.get("/users", getAllUsers);
router$4.get("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma$8.user.findUnique({
      where: { id },
      include: {
        userCompanies: { include: { company: true } },
        _count: {
          select: {
            applications: true,
            cvs: true
          }
        }
      }
    });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ success: true, user });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});
router$4.patch("/users/:id", updateUser);
router$4.put("/users/:id", updateUser);
router$4.delete("/users/:id", deleteUser);
router$4.post("/users", async (req, res) => {
  try {
    const { name, email, role, phone, address, bio } = req.body;
    const defaultPassword = "Password123!";
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    const user = await prisma$8.user.create({
      data: {
        name,
        email,
        passwordHash: hashedPassword,
        role,
        phone,
        address,
        bio
      }
    });
    res.status(201).json({ success: true, user });
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({ error: "Failed to create user" });
  }
});
router$4.get("/jobs", getAllJobs);
router$4.get("/jobs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma: prisma2 } = req.app.locals;
    const job = await prisma2.job.findUnique({
      where: { id },
      include: {
        company: true,
        industry: true,
        skills: {
          include: {
            skill: true
          }
        },
        _count: {
          select: {
            applications: true
          }
        }
      }
    });
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    res.json({ success: true, job });
  } catch (error) {
    console.error("Get job error:", error);
    res.status(500).json({ error: "Failed to fetch job" });
  }
});
router$4.patch("/jobs/:id", updateJob);
router$4.put("/jobs/:id", updateJob);
router$4.delete("/jobs/:id", deleteJob);
router$4.post("/jobs", async (req, res) => {
  try {
    const { title, description, location, type, experienceLevel, salaryMin, salaryMax, companyId, isActive } = req.body;
    const job = await prisma$8.job.create({
      data: {
        title,
        description,
        location,
        type,
        experienceLevel,
        salaryMin: salaryMin ? Number(salaryMin) : null,
        salaryMax: salaryMax ? Number(salaryMax) : null,
        companyId,
        isActive: isActive !== void 0 ? Boolean(isActive) : true
      }
    });
    const fullJob = await prisma$8.job.findUnique({
      where: { id: job.id },
      include: {
        company: true,
        industry: true,
        skills: {
          include: {
            skill: true
          }
        }
      }
    });
    res.status(201).json({
      success: true,
      job: fullJob,
      message: "Job created successfully"
    });
  } catch (error) {
    console.error("Create job error:", error);
    res.status(500).json({ error: "Failed to create job" });
  }
});
router$4.get("/companies", getAllCompanies);
router$4.get("/companies/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma: prisma2 } = req.app.locals;
    const company = await prisma2.company.findUnique({
      where: { id },
      include: {
        industry: true,
        jobs: {
          where: {
            isActive: true
          },
          include: {
            skills: {
              include: {
                skill: true
              }
            },
            applications: true
          }
        },
        _count: {
          select: {
            jobs: true,
            owner: true
          }
        }
      }
    });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    res.json({ success: true, company });
  } catch (error) {
    console.error("Get company error:", error);
    res.status(500).json({ error: "Failed to fetch company" });
  }
});
router$4.post("/companies", async (req, res) => {
  try {
    const { name, description, website, industryId, logoUrl } = req.body;
    const company = await prisma$8.company.create({
      data: {
        name,
        description,
        website: website || null,
        industryId: industryId || null,
        logoUrl: logoUrl || null
      }
    });
    const fullCompany = await prisma$8.company.findUnique({
      where: { id: company.id },
      include: {
        industry: true
      }
    });
    res.status(201).json({
      success: true,
      company: fullCompany,
      message: "Company created successfully"
    });
  } catch (error) {
    console.error("Create company error:", error);
    res.status(500).json({ error: "Failed to create company" });
  }
});
router$4.patch("/companies/:id", updateCompany);
router$4.put("/companies/:id", updateCompany);
router$4.delete("/companies/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const company = await prisma$8.company.findUnique({
      where: { id },
      include: {
        _count: {
          select: { jobs: true }
        }
      }
    });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    if (company._count.jobs > 0) {
      return res.status(400).json({
        error: "Cannot delete company with active jobs"
      });
    }
    if (company && company.logoUrl && company.logoUrl.includes("cloudinary.com")) {
      try {
        const { cloudinary: cloudinary$1 } = await Promise.resolve().then(() => cloudinary);
        const url = new URL(company.logoUrl);
        const pathParts = url.pathname.split("/");
        const uploadIndex = pathParts.indexOf("upload");
        if (uploadIndex !== -1 && uploadIndex + 1 < pathParts.length) {
          let publicId = pathParts[uploadIndex + 1];
          if (publicId && publicId.startsWith("v") && !isNaN(Number(publicId.substring(1)))) {
            if (uploadIndex + 2 < pathParts.length) {
              publicId = pathParts[uploadIndex + 2];
            }
          }
          if (publicId) {
            const cleanPublicId = publicId.split(".")[0];
            await new Promise((resolve, reject) => {
              cloudinary$1.uploader.destroy(cleanPublicId, (result, error) => {
                if (error) {
                  console.error("Error deleting company logo from Cloudinary:", error);
                } else {
                  console.log("Successfully deleted company logo from Cloudinary:", result);
                }
                resolve(result);
              });
            });
          }
        }
      } catch (cloudinaryError) {
        console.error("Unexpected error during Cloudinary logo deletion:", cloudinaryError);
      }
    }
    await prisma$8.company.delete({ where: { id } });
    res.json({ success: true, message: "Company deleted successfully" });
  } catch (error) {
    console.error("Delete company error:", error);
    res.status(500).json({ error: "Failed to delete company" });
  }
});
router$4.get("/applications", getAllApplications);
router$4.get("/applications/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma: prisma2 } = req.app.locals;
    const application = await prisma2.application.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true }
        },
        job: {
          select: {
            id: true,
            title: true,
            company: {
              select: { name: true, logoUrl: true }
            }
          }
        },
        cv: {
          select: { id: true, fileName: true, filePath: true }
        }
      }
    });
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    res.json({ success: true, application });
  } catch (error) {
    console.error("Get application error:", error);
    res.status(500).json({ error: "Failed to fetch application" });
  }
});
router$4.patch("/applications/:id", updateApplication);
router$4.put("/applications/:id", updateApplication);
router$4.delete("/applications/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma: prisma2 } = req.app.locals;
    await prisma2.application.delete({ where: { id } });
    res.json({ success: true, message: "Application deleted successfully" });
  } catch (error) {
    console.error("Delete application error:", error);
    res.status(500).json({ error: "Failed to delete application" });
  }
});
router$4.get("/media", async (req, res) => {
  try {
    const uploadPath = "uploads/admin";
    if (!fs.existsSync(uploadPath)) {
      return res.json({ success: true, files: [] });
    }
    const files = fs.readdirSync(uploadPath).map((filename) => {
      const filePath = path.join(uploadPath, filename);
      const stats = fs.statSync(filePath);
      return {
        filename,
        url: `/uploads/admin/${filename}`,
        size: stats.size,
        createdAt: stats.birthtime
      };
    });
    res.json({ success: true, files });
  } catch (error) {
    console.error("Get media error:", error);
    res.status(500).json({ error: "Failed to fetch media files" });
  }
});
router$4.post(
  "/media/upload",
  uploadMiddleware.single("file"),
  uploadMedia
);
router$4.delete("/media/:filename", deleteMedia);
router$4.get("/analytics/users", async (req, res) => {
  try {
    const { period = "30d" } = req.query;
    const { prisma: prisma2 } = req.app.locals;
    const daysAgo = parseInt(period.toString()) || 30;
    const startDate = /* @__PURE__ */ new Date();
    startDate.setDate(startDate.getDate() - daysAgo);
    const [totalUsers, newUsers, usersByRole] = await Promise.all([
      prisma2.user.count(),
      prisma2.user.count({
        where: {
          createdAt: {
            gte: startDate
          }
        }
      }),
      prisma2.user.groupBy({
        by: ["role"],
        _count: true
      })
    ]);
    res.json({
      success: true,
      analytics: {
        totalUsers,
        newUsers,
        usersByRole
      }
    });
  } catch (error) {
    console.error("User analytics error:", error);
    res.status(500).json({ error: "Failed to fetch user analytics" });
  }
});
router$4.get("/analytics/jobs", async (req, res) => {
  try {
    const { prisma: prisma2 } = req.app.locals;
    const [totalJobs, activeJobs, jobsByType] = await Promise.all([
      prisma2.job.count(),
      prisma2.job.count({ where: { isActive: true } }),
      prisma2.job.groupBy({
        by: ["type"],
        _count: true
      })
    ]);
    res.json({
      success: true,
      analytics: {
        totalJobs,
        activeJobs,
        inactiveJobs: totalJobs - activeJobs,
        jobsByType
      }
    });
  } catch (error) {
    console.error("Job analytics error:", error);
    res.status(500).json({ error: "Failed to fetch job analytics" });
  }
});
router$4.get("/analytics/applications", async (req, res) => {
  try {
    const { prisma: prisma2 } = req.app.locals;
    const [totalApplications, applicationsByStatus] = await Promise.all([
      prisma2.application.count(),
      prisma2.application.groupBy({
        by: ["status"],
        _count: true
      })
    ]);
    res.json({
      success: true,
      analytics: {
        totalApplications,
        applicationsByStatus
      }
    });
  } catch (error) {
    console.error("Application analytics error:", error);
    res.status(500).json({ error: "Failed to fetch application analytics" });
  }
});
router$4.get("/blogs", requireAdminAuth, getAdminBlogs);
router$4.get("/blogs/:id", requireAdminAuth, getAdminBlogById);
router$4.post("/blogs", requireAdminAuth, createBlog);
router$4.put("/blogs/:id", requireAdminAuth, updateBlog);
router$4.delete("/blogs/:id", requireAdminAuth, deleteBlog);
router$4.post("/media/upload", mediaUpload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    const fileUrl = `/uploads/media/${req.file.filename}`;
    res.json({
      success: true,
      url: fileUrl,
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: fileUrl
      }
    });
  } catch (error) {
    console.error("Upload media error:", error);
    res.status(500).json({ error: "Failed to upload media" });
  }
});
router$4.delete("/media/:filename", async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join("uploads/media", filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    res.json({ success: true, message: "File deleted successfully" });
  } catch (error) {
    console.error("Delete media error:", error);
    res.status(500).json({ error: "Failed to delete media" });
  }
});
const router$3 = Router();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:8080";
router$3.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
    state: "CANDIDATE"
    // This will be sent to Google and returned in callback
  })
);
router$3.get(
  "/google/candidate",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
    state: "CANDIDATE"
  })
);
router$3.get(
  "/google/employer",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
    state: "EMPLOYER"
  })
);
router$3.get(
  "/google/callback",
  (req, res, next) => {
    console.log("=== Google Callback Route ===");
    console.log("Query params:", req.query);
    console.log("State param:", req.query.state);
    passport.authenticate("google", {
      session: false,
      failureRedirect: `${CLIENT_URL}/auth?error=google_auth_failed`
    })(req, res, next);
  },
  (req, res) => {
    try {
      const user = req.user;
      console.log("Authenticated user:", user);
      if (!user) {
        console.error("No user found after authentication");
        return res.redirect(`${CLIENT_URL}/auth?error=no_user`);
      }
      const token = jwt.sign(
        {
          userId: user.id,
          email: user.email,
          role: user.role
        },
        JWT_SECRET,
        { expiresIn: "7d" }
      );
      console.log("Token generated successfully, redirecting to callback page");
      res.redirect(`${CLIENT_URL}/auth/callback?token=${token}`);
    } catch (error) {
      console.error("Google OAuth callback error:", error);
      res.redirect(`${CLIENT_URL}/auth?error=callback_failed`);
    }
  }
);
const prisma = new PrismaClient();
async function createContactMessage(req, res) {
  try {
    const { name, email, subject, message } = req.body;
    const contactMessage = await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject,
        message,
        status: "unread"
      }
    });
    res.status(201).json({
      message: "Contact message created successfully",
      data: contactMessage
    });
  } catch (error) {
    console.error("Create contact message error:", error);
    res.status(500).json({ error: "Failed to create contact message" });
  }
}
async function getContactMessages(req, res) {
  try {
    const { status, search } = req.query;
    const where = {};
    if (status && status !== "all") {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { subject: { contains: search, mode: "insensitive" } }
      ];
    }
    const messages = await prisma.contactMessage.findMany({
      where,
      orderBy: {
        createdAt: "desc"
      }
    });
    res.json({ data: messages });
  } catch (error) {
    console.error("Get contact messages error:", error);
    res.status(500).json({ error: "Failed to fetch contact messages" });
  }
}
async function getContactMessageById(req, res) {
  try {
    const { id } = req.params;
    const message = await prisma.contactMessage.findUnique({
      where: { id }
    });
    if (!message) {
      return res.status(404).json({ error: "Contact message not found" });
    }
    if (message.status === "unread") {
      await prisma.contactMessage.update({
        where: { id },
        data: { status: "read" }
      });
    }
    res.json({ data: message });
  } catch (error) {
    console.error("Get contact message error:", error);
    res.status(500).json({ error: "Failed to fetch contact message" });
  }
}
async function getUserContactMessages(req, res) {
  try {
    const user = req.user;
    const userEmail = user?.email;
    if (!userEmail) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const messages = await prisma.contactMessage.findMany({
      where: {
        email: userEmail,
        status: "replied"
        // Only show replied messages
      },
      orderBy: {
        createdAt: "desc"
      }
    });
    res.json({ data: messages });
  } catch (error) {
    console.error("Get user contact messages error:", error);
    res.status(500).json({ error: "Failed to fetch contact messages" });
  }
}
async function updateContactMessageStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, response, respondedBy } = req.body;
    const message = await prisma.contactMessage.findUnique({
      where: { id }
    });
    if (!message) {
      return res.status(404).json({ error: "Contact message not found" });
    }
    const updateData = {
      status
    };
    if (response) {
      updateData.response = response;
      updateData.respondedAt = /* @__PURE__ */ new Date();
    }
    if (respondedBy) {
      updateData.respondedBy = respondedBy;
    }
    const updatedMessage = await prisma.contactMessage.update({
      where: { id },
      data: updateData
    });
    res.json({
      message: "Contact message updated successfully",
      data: updatedMessage
    });
  } catch (error) {
    console.error("Update contact message error:", error);
    res.status(500).json({ error: "Failed to update contact message" });
  }
}
async function deleteContactMessage(req, res) {
  try {
    const { id } = req.params;
    const message = await prisma.contactMessage.findUnique({
      where: { id }
    });
    if (!message) {
      return res.status(404).json({ error: "Contact message not found" });
    }
    await prisma.contactMessage.delete({
      where: { id }
    });
    res.json({ message: "Contact message deleted successfully" });
  } catch (error) {
    console.error("Delete contact message error:", error);
    res.status(500).json({ error: "Failed to delete contact message" });
  }
}
const router$2 = Router();
router$2.post("/", createContactMessage);
router$2.get("/user", requireAuth, getUserContactMessages);
router$2.get("/", requireAdminAuth, getContactMessages);
router$2.get("/:id", requireAdminAuth, getContactMessageById);
router$2.put("/:id/status", requireAdminAuth, updateContactMessageStatus);
router$2.delete("/:id", requireAdminAuth, deleteContactMessage);
const router$1 = Router();
router$1.get("/", getAllBlogs);
router$1.get("/:slug", getBlogBySlug);
router$1.get("/admin", requireAuth, getAdminBlogs);
router$1.get("/admin/:id", requireAuth, getAdminBlogById);
router$1.post("/", requireAuth, createBlog);
router$1.put("/:id", requireAuth, updateBlog);
router$1.delete("/:id", requireAuth, deleteBlog);
const getRecentMessages = async (req, res) => {
  try {
    const { limit = "50" } = req.query;
    const limitNum = parseInt(limit);
    const userId = req.user.userId;
    const messages = await prisma$8.message.findMany({
      where: {
        userId
        // Only return messages for this user
      },
      take: limitNum,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true
            // Add role to user data
          }
        }
      }
    });
    const sortedMessages = messages.reverse();
    res.json({
      success: true,
      messages: sortedMessages
    });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
};
const createMessage = async (req, res) => {
  try {
    const { content } = req.body;
    const userId = req.user.userId;
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: "Message content is required" });
    }
    if (content.length > 500) {
      return res.status(400).json({ error: "Message too long (max 500 characters)" });
    }
    const message = await prisma$8.message.create({
      data: {
        content: content.trim(),
        userId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true
            // Add role to user data
          }
        }
      }
    });
    res.status(201).json({
      success: true,
      message
    });
  } catch (error) {
    console.error("Create message error:", error);
    res.status(500).json({ error: "Failed to create message" });
  }
};
const router = Router();
router.get("/messages", requireAuth, getRecentMessages);
router.post("/messages", requireAuth, createMessage);
function createServer() {
  const app2 = express();
  configurePassport();
  app2.use(cors());
  app2.use(express.json());
  app2.use(express.urlencoded({ extended: true }));
  app2.use(passport.initialize());
  app2.use("/uploads", express.static(path__default.join(process.cwd(), "uploads")));
  app2.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });
  app2.get("/api/demo", handleDemo);
  app2.post("/api/auth/register", postRegister);
  app2.post("/api/auth/login", postLogin);
  app2.use("/api/auth", router$3);
  app2.get("/api/me", requireAuth, getMe);
  app2.post("/api/upload-cv", requireAuth, ...postUploadCV);
  app2.post("/api/applications", requireAuth, createApplication);
  app2.get("/api/applications", requireAuth, getApplications);
  app2.get("/api/applications/:id", requireAuth, getApplication);
  app2.put("/api/applications/:id", requireAuth, updateApplication$1);
  app2.delete("/api/applications/:id", requireAuth, deleteApplication);
  app2.post("/api/applications/message", requireAuth, sendDirectMessage);
  app2.post("/api/applications/:id/response", requireAuth, respondToApplication);
  app2.get("/api/candidates", requireAuth, getAllCandidates);
  app2.get("/api/users/:id", requireAuth, getProfile);
  app2.get("/api/user/profile", requireAuth, getCurrentUserProfile);
  app2.use("/api/user", router$5);
  app2.get("/api/skills", getSkills$1);
  app2.get("/api/skills/:id", getSkillById);
  app2.post("/api/skills", requireAuth, requireRole([Role.ADMIN]), createSkill);
  app2.put("/api/skills/:id", requireAuth, requireRole([Role.ADMIN]), updateSkill);
  app2.delete("/api/skills/:id", requireAuth, requireRole([Role.ADMIN]), deleteSkill$1);
  app2.post("/api/skills/seed", requireAuth, requireRole([Role.ADMIN]), seedSkills);
  app2.get("/api/courses", getCourses);
  app2.get("/api/courses/recommended", requireAuth, getRecommendedCourses);
  app2.get("/api/courses/:id", getCourseById);
  app2.post("/api/courses", requireAuth, createCourse);
  app2.put("/api/courses/:id", requireAuth, updateCourse);
  app2.delete("/api/courses/:id", requireAuth, deleteCourse);
  app2.get("/api/jobs", optionalAuth, getJobs);
  app2.get("/api/jobs/:id", getJobById);
  app2.post("/api/jobs", requireAuth, requireRole([Role.EMPLOYER, Role.ADMIN]), createJob);
  app2.put("/api/jobs/:id", requireAuth, updateJob$1);
  app2.delete("/api/jobs/:id", requireAuth, deleteJob$1);
  app2.get("/api/jobs/:id/candidates", requireAuth, requireRole([Role.EMPLOYER, Role.ADMIN]), getSuggestedCandidates);
  app2.get("/api/companies", getCompanies);
  app2.get("/api/companies/:id", getCompanyById);
  app2.post("/api/companies", requireAuth, requireRole([Role.EMPLOYER, Role.ADMIN]), createCompany);
  app2.put("/api/companies/:id", requireAuth, updateCompany$1);
  app2.delete("/api/companies/:id", requireAuth, deleteCompany);
  app2.post("/api/companies/:id/logo", requireAuth, uploadLogoMiddleware.single("logo"), uploadCompanyLogo);
  app2.delete("/api/companies/:id/logo", requireAuth, deleteCompanyLogo);
  app2.post("/api/companies/upload-logo-temp", requireAuth, uploadLogoMiddleware.single("image"), uploadLogoTemp);
  app2.use("/api/admin", router$4);
  app2.get("/api/admin/health", requireAuth, requireRole([Role.ADMIN]), (_req, res) => res.json({ ok: true }));
  app2.use("/api/blogs", router$1);
  app2.use("/api/contact", router$2);
  app2.use("/api/chat", router);
  app2.get("/api/verify-email", getVerifyEmail);
  app2.post("/api/verify-email", postVerifyEmail);
  app2.post("/api/resend-verification", postResendVerification);
  app2.post("/api/jobs/:id/image", requireAuth, ...uploadJobImageRoute);
  app2.post("/api/jobs/temp-image", requireAuth, ...uploadJobImageForNewJobRoute);
  return app2;
}
const app = createServer();
const port = process.env.PORT || 8080;
const __dirname$1 = import.meta.dirname;
const distPath = path__default.join(__dirname$1, "../spa");
app.use(express.static(distPath));
app.use((req, res, next) => {
  if (req.path.startsWith("/api/") || req.path.startsWith("/health")) {
    return next();
  }
  res.sendFile(path__default.join(distPath, "index.html"));
});
app.listen(port, () => {
  console.log(`🚀 Fusion Starter server running on port ${port}`);
  console.log(`📱 Frontend: http://localhost:${port}`);
  console.log(`🔧 API: http://localhost:${port}/api`);
});
process.on("SIGTERM", () => {
  console.log("🛑 Received SIGTERM, shutting down gracefully");
  process.exit(0);
});
process.on("SIGINT", () => {
  console.log("🛑 Received SIGINT, shutting down gracefully");
  process.exit(0);
});
//# sourceMappingURL=node-build.mjs.map
