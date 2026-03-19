import multer from 'multer';
import { 
  cloudinary, 
  companyLogoStorage, 
  avatarStorage, 
  courseImageStorage,
  blogImageStorage,
  mediaStorage 
} from '../config/cloudinary';

/**
 * Middleware for uploading company logos to Cloudinary
 * Usage: uploadCompanyLogo.single('logo')
 */
export const uploadCompanyLogo = multer({
  storage: companyLogoStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

/**
 * Middleware for uploading user avatars to Cloudinary
 * Usage: uploadAvatar.single('avatar')
 */
export const uploadAvatar = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

/**
 * Middleware for uploading course images to Cloudinary
 * Usage: uploadCourseImage.single('image')
 */
export const uploadCourseImage = multer({
  storage: courseImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

/**
 * Middleware for uploading blog images to Cloudinary
 * Usage: uploadBlogImage.single('image')
 */
export const uploadBlogImage = multer({
  storage: blogImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

/**
 * Middleware for uploading general media files to Cloudinary
 * Usage: uploadMedia.single('file') or uploadMedia.array('files', 5)
 */
export const uploadMedia = multer({
  storage: mediaStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

/**
 * Generic image upload middleware with custom configuration
 * @param folder - Folder name in Cloudinary
 * @param format - Image format (png, jpg, auto, etc.)
 * @param maxWidth - Maximum width for image transformation
 * @param maxHeight - Maximum height for image transformation
 * @param maxFileSize - Maximum file size in bytes (default: 5MB)
 * @returns Multer middleware instance
 */
export function createCustomUpload(
  folder: string,
  format: string = 'auto',
  maxWidth: number = 800,
  maxHeight: number = 800,
  maxFileSize: number = 5 * 1024 * 1024
) {
  const customStorage = new (require('multer-storage-cloudinary').CloudinaryStorage)({
    cloudinary: cloudinary,
    params: async (req, file) => ({
      folder,
      format,
      public_id: `custom-${Date.now()}-${Math.round(Math.random() * 1E9)}`,
      transformation: [
        { width: maxWidth, height: maxHeight, crop: 'limit' },
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    })
  });

  return multer({
    storage: customStorage,
    limits: { fileSize: maxFileSize },
    fileFilter: (req, file, cb) => {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only image files are allowed'));
      }
    }
  });
}

/**
 * Helper function to delete image from Cloudinary
 * @param imageUrl - The URL of the image to delete
 * @returns Promise resolving to deletion result
 */
export async function deleteFromCloudinary(imageUrl: string): Promise<any> {
  try {
    if (!imageUrl) {
      return { result: 'nothing_to_delete' };
    }

    // Extract public ID from Cloudinary URL
    // Example URL: https://res.cloudinary.com/demo/image/upload/v1234567890/folder/public_id.jpg
    const urlParts = imageUrl.split('/');
    const publicIdWithExt = urlParts[urlParts.length - 1];
    const publicId = publicIdWithExt.split('.')[0];
    
    // Find the version part (starts with 'v')
    const versionIndex = urlParts.findIndex(part => part.startsWith('v'));
    
    if (versionIndex === -1 || versionIndex >= urlParts.length - 1) {
      console.error('[Cloudinary Delete] Could not extract public ID from URL:', imageUrl);
      return { result: 'error', message: 'Invalid Cloudinary URL' };
    }

    // Reconstruct the public ID with folder path
    const folderPath = urlParts.slice(versionIndex + 1, -1).join('/');
    const fullPublicId = folderPath ? `${folderPath}/${publicId}` : publicId;

    console.log('[Cloudinary Delete] Deleting public ID:', fullPublicId);

    const result = await cloudinary.uploader.destroy(fullPublicId);
    console.log('[Cloudinary Delete] Result:', result);
    
    return result;
  } catch (error) {
    console.error('[Cloudinary Delete] Error:', error);
    throw new Error('Failed to delete image from Cloudinary');
  }
}

/**
 * Helper function to upload image from base64 or URL
 * @param fileData - Base64 string or URL of the image
 * @param folder - Folder name in Cloudinary
 * @param publicId - Optional custom public ID
 * @returns Promise resolving to upload result
 */
export async function uploadToCloudinary(
  fileData: string,
  folder: string,
  publicId?: string
): Promise<any> {
  try {
    const uploadOptions: any = {
      folder,
      transformation: [
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    };

    if (publicId) {
      uploadOptions.public_id = publicId;
    }

    const result = await cloudinary.uploader.upload(fileData, uploadOptions);
    console.log('[Cloudinary Upload] Success:', result.secure_url);
    
    return {
      imageUrl: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height
    };
  } catch (error) {
    console.error('[Cloudinary Upload] Error:', error);
    throw new Error('Failed to upload image to Cloudinary');
  }
}
