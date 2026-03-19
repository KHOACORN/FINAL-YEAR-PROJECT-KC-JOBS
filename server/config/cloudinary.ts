import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Create storage engine for company logos
const companyLogoStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    return {
      folder: 'FYP TUYỂN DỤNG/logo cty',
      format: 'png',
      public_id: 'logo-' + Date.now() + '-' + Math.round(Math.random() * 1E9),
      transformation: [
        { width: 500, height: 500, crop: 'limit' },
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    };
  }
});

// Create storage engine for user avatars
const avatarStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    return {
      folder: 'FYP TUYỂN DỤNG/user-avatars',
      format: 'png',
      public_id: 'avatar-' + Date.now() + '-' + Math.round(Math.random() * 1E9),
      transformation: [
        { width: 300, height: 300, crop: 'limit' },
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    };
  }
});

// Create storage engine for course images
const courseImageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    return {
      folder: 'FYP TUYỂN DỤNG/course-images',
      format: 'jpg',
      public_id: 'course-' + Date.now() + '-' + Math.round(Math.random() * 1E9),
      transformation: [
        { width: 800, crop: 'limit' },
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    };
  }
});

// Create storage engine for blog images
const blogImageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    return {
      folder: 'FYP TUYỂN DỤNG/blog-images',
      format: 'jpg',
      public_id: 'blog-' + Date.now() + '-' + Math.round(Math.random() * 1E9),
      transformation: [
        { width: 1200, crop: 'limit' },
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    };
  }
});

// Create storage engine for general media
const mediaStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    // Determine format based on file type
    let format = 'auto';
    if (file.mimetype.includes('png')) {
      format = 'png';
    } else if (file.mimetype.includes('gif')) {
      format = 'gif';
    } else if (file.mimetype.includes('webp')) {
      format = 'webp';
    } else {
      format = 'jpg'; // Default to jpg
    }
    
    return {
      folder: 'FYP TUYỂN DỤNG/media',
      format: format,
      public_id: 'media-' + Date.now() + '-' + Math.round(Math.random() * 1E9),
      transformation: [
        { quality: 'auto:good' },
        { fetch_format: 'auto' }
      ]
    };
  }
});

export { 
  cloudinary, 
  companyLogoStorage, 
  avatarStorage, 
  courseImageStorage,
  blogImageStorage,
  mediaStorage
};