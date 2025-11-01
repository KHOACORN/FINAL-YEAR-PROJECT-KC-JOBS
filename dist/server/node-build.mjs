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
import * as bcrypt from "bcrypt";
import multer from "multer";
import path$1 from "node:path";
import fs$1 from "node:fs";
import * as fs from "fs";
const prisma$7 = new PrismaClient();
process.env.JWT_SECRET || "your-secret-key-change-in-production";
function configurePassport() {
  passport.use(
    new Strategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || "http://localhost:8080/api/auth/google/callback"
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          console.log("Google OAuth profile:", profile);
          const email = profile.emails?.[0]?.value;
          const name = profile.displayName;
          const googleId = profile.id;
          const avatarUrl = profile.photos?.[0]?.value;
          if (!email) {
            return done(new Error("No email found in Google profile"));
          }
          let user = await prisma$7.user.findUnique({
            where: { email }
          });
          if (user) {
            if (!user.googleId) {
              user = await prisma$7.user.update({
                where: { id: user.id },
                data: {
                  googleId,
                  authProvider: "google",
                  avatarUrl: avatarUrl || user.avatarUrl
                }
              });
            }
          } else {
            user = await prisma$7.user.create({
              data: {
                email,
                name,
                googleId,
                authProvider: "google",
                avatarUrl,
                passwordHash: "",
                // Empty for Google OAuth users
                role: "CANDIDATE",
                isActive: true
              }
            });
          }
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
      const user = await prisma$7.user.findUnique({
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
const prisma$6 = globalThis.prisma || new PrismaClient({
  log: ["error"]
});
process.on("beforeExit", async () => {
  await prisma$6.$disconnect();
});
const jobSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  location: z.string().min(2),
  type: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "REMOTE"]),
  experienceLevel: z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD", "EXECUTIVE"]).default("MID"),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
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
    const total = await prisma$6.job.count({ where });
    const jobs = await prisma$6.job.findMany({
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
    const job = await prisma$6.job.findUnique({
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
    const userCompanies = await prisma$6.userCompany.findMany({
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
        let company = await prisma$6.company.findFirst({
          where: { name: req.body.company }
        });
        if (!company) {
          company = await prisma$6.company.create({
            data: {
              name: req.body.company
              // Add other default fields as needed
            }
          });
          console.log("🏢 [CREATE JOB] Created new company:", company.name);
        }
        const newUserCompany = await prisma$6.userCompany.create({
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
    const { skills, industryId, deadline, company: companyName, ...jobData } = parsed.data;
    console.log("💾 [CREATE JOB] Creating job with data:", {
      title: jobData.title,
      location: jobData.location,
      type: jobData.type,
      companyId
    });
    const job = await prisma$6.job.create({
      data: {
        title: jobData.title,
        description: jobData.description,
        location: jobData.location,
        type: jobData.type,
        experienceLevel: jobData.experienceLevel,
        salaryMin: jobData.salaryMin ?? null,
        salaryMax: jobData.salaryMax ?? null,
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
      await prisma$6.jobSkill.createMany({
        data: skillConnections
      });
    }
    console.log("✅ [CREATE JOB] Job created successfully:", job.id);
    const fullJob = await prisma$6.job.findUnique({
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
    const job = await prisma$6.job.findUnique({
      where: { id },
      include: { company: true }
    });
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    const employer = await prisma$6.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } }
    });
    const hasCompanyAccess = employer?.userCompanies?.some((uc) => uc.company.id === job.companyId);
    if (user.role !== "ADMIN" && !hasCompanyAccess) {
      return res.status(403).json({ error: "Not authorized to update this job" });
    }
    const updateSchema = jobSchema.partial().extend({
      company: z.string().optional()
    });
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const { skills, industryId, deadline, company: companyName, ...jobData } = parsed.data;
    const updateData = { ...jobData };
    if (industryId !== void 0) {
      updateData.industryId = industryId ?? null;
    }
    if (deadline !== void 0) {
      updateData.deadline = deadline ? new Date(deadline) : null;
    }
    const updatedJob = await prisma$6.job.update({
      where: { id },
      data: updateData
    });
    if (skills && skills.length > 0) {
      await prisma$6.jobSkill.deleteMany({
        where: { jobId: id }
      });
      const skillConnections = skills.map((skillId) => ({
        skillId,
        jobId: id
      }));
      await prisma$6.jobSkill.createMany({
        data: skillConnections
      });
    }
    return res.json({
      message: "Job updated successfully",
      job: {
        id: updatedJob.id,
        title: updatedJob.title
      }
    });
  } catch (error) {
    console.error("Error updating job:", error);
    return res.status(500).json({ error: "Failed to update job" });
  }
};
const deleteJob$1 = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    const job = await prisma$6.job.findUnique({
      where: { id },
      include: { company: true }
    });
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    const employer = await prisma$6.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } }
    });
    const hasCompanyAccess = employer?.userCompanies?.some((uc) => uc.company.id === job.companyId);
    if (user.role !== "ADMIN" && !hasCompanyAccess) {
      return res.status(403).json({ error: "Not authorized to delete this job" });
    }
    await prisma$6.jobSkill.deleteMany({
      where: { jobId: id }
    });
    await prisma$6.application.deleteMany({
      where: { jobId: id }
    });
    await prisma$6.job.delete({
      where: { id }
    });
    return res.json({ message: "Job deleted successfully" });
  } catch (error) {
    console.error("Error deleting job:", error);
    return res.status(500).json({ error: "Failed to delete job" });
  }
};
const prisma$5 = new PrismaClient();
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
    const skills = await prisma$5.skill.findMany({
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
    const skill = await prisma$5.skill.findUnique({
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
    const allSkills = await prisma$5.skill.findMany({
      select: { id: true, name: true }
    });
    const existingSkill = allSkills.find(
      (s) => s.name.toLowerCase() === body.name.toLowerCase()
    );
    if (existingSkill) {
      return res.status(400).json({ error: "Skill already exists" });
    }
    const skill = await prisma$5.skill.create({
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
async function updateSkill(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const body = updateSkillSchema.parse(req.body);
    const existingSkill = await prisma$5.skill.findUnique({
      where: { id }
    });
    if (!existingSkill) {
      return res.status(404).json({ error: "Skill not found" });
    }
    if (body.name && body.name.toLowerCase() !== existingSkill.name.toLowerCase()) {
      const allSkills = await prisma$5.skill.findMany({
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
    const skill = await prisma$5.skill.update({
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
    const existingSkill = await prisma$5.skill.findUnique({
      where: { id }
    });
    if (!existingSkill) {
      return res.status(404).json({ error: "Skill not found" });
    }
    const skillInUse = await prisma$5.userSkill.findFirst({
      where: { skillId: id }
    });
    if (skillInUse) {
      return res.status(400).json({
        error: "Cannot delete skill that is currently in use by users"
      });
    }
    await prisma$5.skill.delete({
      where: { id }
    });
    res.json({ message: "Skill deleted successfully" });
  } catch (error) {
    console.error("Delete skill error:", error);
    res.status(500).json({ error: "Failed to delete skill" });
  }
}
const prisma$4 = new PrismaClient();
const createCourseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().min(1, "Description is required"),
  level: z.string().min(1, "Level is required"),
  price: z.number().min(0, "Price must be positive"),
  duration: z.string().min(1, "Duration is required"),
  image: z.string().url("Invalid image URL"),
  instructor: z.string().min(1, "Instructor is required"),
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
    const courses = await prisma$4.course.findMany({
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
    const course = await prisma$4.course.findUnique({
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
    const userSkills = await prisma$4.userSkill.findMany({
      where: { userId },
      include: { skill: true }
    });
    const applications = await prisma$4.application.findMany({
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
    const courses = await prisma$4.course.findMany({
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
    const existingCourse = await prisma$4.course.findUnique({
      where: { slug: body.slug }
    });
    if (existingCourse) {
      return res.status(400).json({ error: "Course with this slug already exists" });
    }
    const course = await prisma$4.course.create({
      data: {
        title: body.title,
        slug: body.slug,
        description: body.description,
        level: body.level,
        price: body.price,
        duration: body.duration,
        image: body.image,
        instructor: body.instructor,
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
    const course = await prisma$4.course.findUnique({
      where: { id }
    });
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    const updated = await prisma$4.course.update({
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
    const course = await prisma$4.course.findUnique({
      where: { id }
    });
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    await prisma$4.course.delete({
      where: { id }
    });
    res.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("Delete course error:", error);
    res.status(500).json({ error: "Failed to delete course" });
  }
}
const prisma$3 = new PrismaClient();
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
    const { status, jobId } = req.query;
    const where = { userId };
    if (status) {
      where.status = status;
    }
    if (jobId) {
      where.jobId = jobId;
    }
    const applications = await prisma$3.application.findMany({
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
        cv: {
          select: {
            id: true,
            fileName: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });
    res.json({ data: applications });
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
    const application = await prisma$3.application.findUnique({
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
    const job = await prisma$3.job.findUnique({
      where: { id: body.jobId }
    });
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    const existingApplication = await prisma$3.application.findFirst({
      where: {
        userId,
        jobId: body.jobId
      }
    });
    if (existingApplication) {
      return res.status(400).json({ error: "You already applied for this job" });
    }
    if (body.cvId) {
      const cv = await prisma$3.cV.findUnique({
        where: { id: body.cvId }
      });
      if (!cv || cv.userId !== userId) {
        return res.status(404).json({ error: "CV not found" });
      }
    }
    const application = await prisma$3.application.create({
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
    const application = await prisma$3.application.findUnique({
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
    await prisma$3.application.delete({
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
    const userSkills = await prisma$3.userSkill.findMany({
      where: { userId },
      select: { skillId: true }
    });
    const userSkillIds = userSkills.map((us) => us.skillId);
    const appliedJobs = await prisma$3.application.findMany({
      where: { userId },
      select: { jobId: true }
    });
    const appliedJobIds = appliedJobs.map((app2) => app2.jobId);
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
    }
    const recommendedJobs = await prisma$3.job.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logoUrl: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 10
    });
    res.json({ data: recommendedJobs });
  } catch (error) {
    console.error("Get recommended jobs error:", error);
    res.status(500).json({ error: "Failed to fetch recommendations" });
  }
}
const handleDemo = (req, res) => {
  const response = {
    message: "Hello from Express server"
  };
  res.status(200).json(response);
};
const prisma$2 = new PrismaClient();
const JWT_SECRET$1 = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const registerSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  role: z.enum(["CANDIDATE", "EMPLOYER"]).default("CANDIDATE"),
  phone: z.string().optional(),
  companyId: z.string().optional()
});
const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["CANDIDATE", "EMPLOYER"]).optional()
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
    const user = await prisma$2.user.create({
      data: {
        email: body.email,
        name: body.name,
        passwordHash,
        role: body.role,
        phone: body.phone
        // companyId is handled through UserCompany relation now
        // We'll create the relation after user creation if needed
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        // companyId is handled through UserCompany relation now
        createdAt: true
      }
    });
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role
      },
      JWT_SECRET$1,
      { expiresIn: "7d" }
    );
    res.status(201).json({
      message: "User registered successfully",
      user,
      token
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
const uploadDir = path$1.join(process.cwd(), "uploads");
if (!fs$1.existsSync(uploadDir)) fs$1.mkdirSync(uploadDir, { recursive: true });
const upload$2 = multer({ dest: uploadDir });
const postUploadCV = [
  upload$2.single("file"),
  async (req, res) => {
    const user = req.user;
    if (!req.file) return res.status(400).json({ error: "Missing file" });
    const cv = await prisma$6.cV.create({
      data: { userId: user.userId, filePath: req.file.path }
    });
    return res.json({ id: cv.id, filePath: cv.filePath });
  }
];
const getMe = async (req, res) => {
  const user = req.user;
  const me = await prisma$6.user.findUnique({
    where: { id: user.userId },
    select: { id: true, name: true, email: true, role: true, avatarUrl: true }
  });
  return res.json({ user: me });
};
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
    const total = await prisma$6.company.count({ where });
    const companies = await prisma$6.company.findMany({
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
      orderBy: { name: "asc" }
    });
    const formattedCompanies = companies.map((company) => ({
      ...company,
      jobCount: company.jobs.length,
      jobs: void 0
    }));
    return res.json({
      companies: formattedCompanies,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error("Error fetching companies:", error);
    return res.status(500).json({ error: "Failed to fetch companies" });
  }
};
const getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;
    const company = await prisma$6.company.findUnique({
      where: { id },
      include: {
        industry: true,
        jobs: {
          where: { isActive: true },
          include: {
            skills: {
              include: {
                skill: true
              }
            }
          },
          orderBy: { createdAt: "desc" }
        }
      }
    });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    const formattedCompany = {
      ...company,
      jobs: company.jobs.map((job) => ({
        ...job,
        skills: job.skills.map((js) => js.skill)
      }))
    };
    return res.json(formattedCompany);
  } catch (error) {
    console.error("Error fetching company:", error);
    return res.status(500).json({ error: "Failed to fetch company" });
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
    const company = await prisma$6.company.create({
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
    await prisma$6.userCompany.create({
      data: {
        userId: user.userId,
        companyId: company.id,
        role: "OWNER"
      }
    });
    const fullCompany = await prisma$6.company.findUnique({
      where: { id: company.id },
      include: {
        industry: true
      }
    });
    return res.status(201).json({
      success: true,
      message: "Company created successfully! You can now post jobs for this company.",
      company: fullCompany,
      nextSteps: {
        action: "Create Job",
        message: "Create your first job posting for this company",
        link: `/post-job?companyId=${company.id}`
      }
    });
  } catch (error) {
    console.error("Error creating company:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to create company",
      message: "An error occurred while creating your company. Please try again."
    });
  }
};
const updateCompany$1 = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    const company = await prisma$6.company.findUnique({
      where: { id }
    });
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    const userWithCompany = await prisma$6.user.findUnique({
      where: { id: user.userId },
      include: { userCompanies: { include: { company: true } } }
    });
    const hasCompanyAccess = userWithCompany?.userCompanies?.some((uc) => uc.companyId === id);
    if (user.role !== "ADMIN" && !hasCompanyAccess) {
      return res.status(403).json({ error: "Not authorized to update this company" });
    }
    const parsed = companySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const updatedCompany = await prisma$6.company.update({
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
    return res.json({
      message: "Company updated successfully",
      company: {
        id: updatedCompany.id,
        name: updatedCompany.name
      }
    });
  } catch (error) {
    console.error("Error updating company:", error);
    return res.status(500).json({ error: "Failed to update company" });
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
const prisma = new PrismaClient();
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
async function getProfile(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const userRecord = await prisma.user.findUnique({
      where: { id: userId },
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
    if (!userRecord) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ data: userRecord });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ error: "Failed to fetch profile" });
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
      const userRecord = await prisma.user.findUnique({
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
    const updatedUser = await prisma.user.update({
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
    const userSkills = await prisma.userSkill.findMany({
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
async function addSkill(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const body = addSkillSchema.parse(req.body);
    const skill = await prisma.skill.findUnique({
      where: { id: body.skillId }
    });
    if (!skill) {
      return res.status(404).json({ error: "Skill not found" });
    }
    const existingSkill = await prisma.userSkill.findUnique({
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
    const userSkill = await prisma.userSkill.create({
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
    const userSkill = await prisma.userSkill.findUnique({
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
    await prisma.userSkill.delete({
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
    const skills = await prisma.skill.findMany({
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
    const cvs = await prisma.cV.findMany({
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
    const cv = await prisma.cV.create({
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
    const cv = await prisma.cV.findUnique({
      where: { id: cvId }
    });
    if (!cv || cv.userId !== userId) {
      return res.status(404).json({ error: "CV not found" });
    }
    const filePath = path.join(process.cwd(), "uploads", "cvs", cv.filePath.split("/").pop());
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    await prisma.cV.delete({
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
    const userCompanies = await prisma.userCompany.findMany({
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
    const savedJobs = await prisma.savedJob.findMany({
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
async function getDashboardStats$1(req, res) {
  try {
    const user = req.user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const totalApplications = await prisma.application.count({
      where: { userId }
    });
    const pendingApplications = await prisma.application.count({
      where: {
        userId,
        status: "PENDING"
      }
    });
    const viewCount = await prisma.profileView.count({
      where: { viewedId: userId }
    });
    const savedJobsCount = await prisma.savedJob.count({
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
const router$2 = Router();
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
router$2.get("/profile", requireAuth, getProfile);
router$2.put("/profile", requireAuth, upload$1.single("avatar"), updateProfile);
router$2.get("/skills", requireAuth, getSkills);
router$2.post("/skills", requireAuth, addSkill);
router$2.delete("/skills/:skillId", requireAuth, deleteSkill);
router$2.get("/skills/public/list", getAllSkills);
router$2.get("/cvs", requireAuth, getCVs);
router$2.post("/cvs", requireAuth, upload$1.single("cv"), uploadCV);
router$2.delete("/cvs/:cvId", requireAuth, deleteCV);
router$2.get("/dashboard/stats", requireAuth, getDashboardStats$1);
router$2.get("/saved-jobs", requireAuth, getSavedJobs);
router$2.get("/applications", requireAuth, getApplications);
router$2.get("/applications/:applicationId", requireAuth, getApplication);
router$2.post("/applications", requireAuth, createApplication);
router$2.post("/applications/:applicationId/withdraw", requireAuth, withdrawApplication);
router$2.get("/recommendations", requireAuth, getRecommendedJobs);
router$2.get("/companies", requireAuth, getUserCompanies);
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
      prisma$6.user.count(),
      prisma$6.job.count(),
      prisma$6.company.count(),
      prisma$6.application.count(),
      prisma$6.user.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, email: true, role: true, createdAt: true }
      }),
      prisma$6.job.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { company: true }
      }),
      prisma$6.job.count({ where: { isActive: true } }),
      prisma$6.application.count({ where: { status: "PENDING" } })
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
      prisma$6.user.findMany({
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
      prisma$6.user.count({ where })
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
    const user = await prisma$6.user.update({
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
    const user = await prisma$6.user.findUnique({ where: { id } });
    if (user?.role === "ADMIN") {
      return res.status(403).json({ error: "Cannot delete admin user" });
    }
    await prisma$6.user.delete({ where: { id } });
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
      prisma$6.job.findMany({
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
      prisma$6.job.count({ where })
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
    const job = await prisma$6.job.update({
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
    await prisma$6.job.delete({ where: { id } });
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
      prisma$6.company.findMany({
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
      prisma$6.company.count({ where })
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
    const company = await prisma$6.company.update({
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
      prisma$6.application.findMany({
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
      prisma$6.application.count({ where })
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
    const application = await prisma$6.application.update({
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
    res.json({ success: true, application });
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
    const admin = await prisma$6.user.findUnique({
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
    const admin = await prisma$6.user.findUnique({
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
    const admin = await prisma$6.user.findUnique({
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
const router$1 = Router();
router$1.post("/login", adminLogin);
router$1.post("/logout", requireAdminAuth, adminLogout);
router$1.get("/profile", requireAdminAuth, getAdminProfile);
router$1.use(requireAdminAuth);
router$1.get("/dashboard/stats", getDashboardStats);
router$1.get("/dashboard", getDashboardStats);
router$1.get("/users", getAllUsers);
router$1.get("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma$6.user.findUnique({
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
router$1.patch("/users/:id", updateUser);
router$1.put("/users/:id", updateUser);
router$1.delete("/users/:id", deleteUser);
router$1.get("/jobs", getAllJobs);
router$1.get("/jobs/:id", async (req, res) => {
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
router$1.patch("/jobs/:id", updateJob);
router$1.put("/jobs/:id", updateJob);
router$1.delete("/jobs/:id", deleteJob);
router$1.get("/companies", getAllCompanies);
router$1.get("/companies/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma: prisma2 } = req.app.locals;
    const company = await prisma2.company.findUnique({
      where: { id },
      include: {
        industry: true,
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
router$1.patch("/companies/:id", updateCompany);
router$1.put("/companies/:id", updateCompany);
router$1.delete("/companies/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { prisma: prisma2 } = req.app.locals;
    const company = await prisma2.company.findUnique({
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
    await prisma2.company.delete({ where: { id } });
    res.json({ success: true, message: "Company deleted successfully" });
  } catch (error) {
    console.error("Delete company error:", error);
    res.status(500).json({ error: "Failed to delete company" });
  }
});
router$1.get("/applications", getAllApplications);
router$1.get("/applications/:id", async (req, res) => {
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
router$1.patch("/applications/:id", updateApplication);
router$1.put("/applications/:id", updateApplication);
router$1.delete("/applications/:id", async (req, res) => {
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
router$1.get("/media", async (req, res) => {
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
router$1.post(
  "/media/upload",
  uploadMiddleware.single("file"),
  uploadMedia
);
router$1.delete("/media/:filename", deleteMedia);
router$1.get("/analytics/users", async (req, res) => {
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
router$1.get("/analytics/jobs", async (req, res) => {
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
router$1.get("/analytics/applications", async (req, res) => {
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
const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:8080";
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false
  })
);
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/auth?error=google_auth_failed"
  }),
  (req, res) => {
    try {
      const user = req.user;
      if (!user) {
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
      res.redirect(`${CLIENT_URL}/auth/callback?token=${token}`);
    } catch (error) {
      console.error("Google OAuth callback error:", error);
      res.redirect(`${CLIENT_URL}/auth?error=callback_failed`);
    }
  }
);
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
  app2.use("/api/auth", router);
  app2.get("/api/me", requireAuth, getMe);
  app2.post("/api/upload-cv", requireAuth, ...postUploadCV);
  app2.post("/api/applications", requireAuth, createApplication);
  app2.get("/api/applications", requireAuth, getApplications);
  app2.get("/api/applications/:id", requireAuth, getApplication);
  app2.put("/api/applications/:id", requireAuth, updateApplication$1);
  app2.delete("/api/applications/:id", requireAuth, deleteApplication);
  app2.use("/api/user", router$2);
  app2.get("/api/skills", getSkills$1);
  app2.get("/api/skills/:id", getSkillById);
  app2.post("/api/skills", requireAuth, requireRole([Role.ADMIN]), createSkill);
  app2.put("/api/skills/:id", requireAuth, requireRole([Role.ADMIN]), updateSkill);
  app2.delete("/api/skills/:id", requireAuth, requireRole([Role.ADMIN]), deleteSkill$1);
  app2.get("/api/courses", getCourses);
  app2.get("/api/courses/recommended", requireAuth, getRecommendedCourses);
  app2.get("/api/courses/:id", getCourseById);
  app2.post("/api/courses", requireAuth, createCourse);
  app2.put("/api/courses/:id", requireAuth, updateCourse);
  app2.delete("/api/courses/:id", requireAuth, deleteCourse);
  app2.get("/api/jobs", getJobs);
  app2.get("/api/jobs/:id", getJobById);
  app2.post("/api/jobs", requireAuth, requireRole([Role.EMPLOYER, Role.ADMIN]), createJob);
  app2.put("/api/jobs/:id", requireAuth, updateJob$1);
  app2.delete("/api/jobs/:id", requireAuth, deleteJob$1);
  app2.get("/api/companies", getCompanies);
  app2.get("/api/companies/:id", getCompanyById);
  app2.post("/api/companies", requireAuth, requireRole([Role.EMPLOYER, Role.ADMIN]), createCompany);
  app2.put("/api/companies/:id", requireAuth, updateCompany$1);
  app2.use("/api/admin", router$1);
  app2.get("/api/admin/health", requireAuth, requireRole([Role.ADMIN]), (_req, res) => res.json({ ok: true }));
  return app2;
}
const app = createServer();
const port = process.env.PORT || 8080;
const __dirname = import.meta.dirname;
const distPath = path__default.join(__dirname, "../spa");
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
