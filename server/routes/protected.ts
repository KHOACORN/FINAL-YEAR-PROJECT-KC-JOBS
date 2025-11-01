import type { RequestHandler } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { prisma } from "../lib/prisma";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir });

export const postUploadCV: RequestHandler[] = [
  upload.single("file"),
  async (req, res) => {
    const user = (req as any).user as { userId: string };
    if (!req.file) return res.status(400).json({ error: "Missing file" });
    const cv = await prisma.cV.create({
      data: { userId: user.userId, filePath: req.file.path },
    });
    return res.json({ id: cv.id, filePath: cv.filePath });
  },
];

export const getMe: RequestHandler = async (req, res) => {
  const user = (req as any).user as { userId: string };
  const me = await prisma.user.findUnique({
    where: { id: user.userId },
    select: { id: true, name: true, email: true, role: true, avatarUrl: true },
  });
  return res.json({ user: me });
};

export const postApply: RequestHandler = async (req, res) => {
  try {
    const user = (req as any).user as { userId: string };
    const { jobId, cvId, coverNote } = req.body as {
      jobId: string;
      cvId?: string;
      coverNote?: string;
    };

    // Validate
    if (!jobId) {
      return res.status(400).json({ error: "jobId required" });
    }

    // Kiểm tra job có tồn tại không
    const job = await prisma.job.findUnique({
      where: { id: jobId }
    });

    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }

    // Kiểm tra đã ứng tuyển chưa
    const existingApp = await prisma.application.findFirst({
      where: {
        userId: user.userId,
        jobId: jobId
      }
    });

    if (existingApp) {
      return res.status(400).json({ 
        error: "Bạn đã ứng tuyển công việc này rồi" 
      });
    }

    // Nếu có cvId, kiểm tra CV có thuộc về user không
    if (cvId) {
      const cv = await prisma.cV.findFirst({
        where: {
          id: cvId,
          userId: user.userId
        }
      });

      if (!cv) {
        return res.status(400).json({ 
          error: "CV không tồn tại hoặc không thuộc về bạn" 
        });
      }
    }

    // Tạo application
    const app = await prisma.application.create({
      data: { 
        jobId, 
        userId: user.userId,
        cvId: cvId,
        coverNote: coverNote,
        status: 'PENDING'
      },
      include: {
        job: {
          include: {
            company: true
          }
        },
        cv: true
      }
    });

    return res.status(201).json({ 
      id: app.id, 
      status: app.status,
      message: "Ứng tuyển thành công!"
    });
  } catch (error) {
    console.error('Error creating application:', error);
    return res.status(500).json({ 
      error: "Không thể tạo đơn ứng tuyển. Vui lòng thử lại!" 
    });
  }
};