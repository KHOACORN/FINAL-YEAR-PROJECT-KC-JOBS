import { RequestHandler } from "express";
import { uploadJobImage, uploadJobImageForNewJob, uploadJobImageMiddleware } from "../controllers/jobsImageController";

// Upload image for an existing job
const uploadJobImageRoute: RequestHandler[] = [
  uploadJobImageMiddleware.single('image'),
  uploadJobImage
];

// Upload image for a new job (before creating the job)
const uploadJobImageForNewJobRoute: RequestHandler[] = [
  uploadJobImageMiddleware.single('image'),
  uploadJobImageForNewJob
];

export {
  uploadJobImageRoute,
  uploadJobImageForNewJobRoute
};