# Cloudinary Upload Middleware Guide

## Overview
This middleware provides reusable components for uploading images to Cloudinary with automatic optimization and transformation.

## Available Middlewares

### 1. Company Logo Upload
```typescript
import { uploadCompanyLogo } from './middleware/upload';

app.post('/api/companies/:id/logo', 
  requireAuth, 
  uploadCompanyLogo.single('logo'), 
  uploadCompanyLogoHandler
);
```

### 2. User Avatar Upload
```typescript
import { uploadAvatar } from './middleware/upload';

app.post('/api/users/avatar', 
  requireAuth, 
  uploadAvatar.single('avatar'), 
  uploadAvatarHandler
);
```

### 3. Course Image Upload
```typescript
import { uploadCourseImage } from './middleware/upload';

app.post('/api/courses/image', 
  requireAuth, 
  uploadCourseImage.single('image'), 
  uploadCourseImageHandler
);
```

### 4. Blog Image Upload
```typescript
import { uploadBlogImage } from './middleware/upload';

app.post('/api/blogs/image', 
  requireAuth, 
  uploadBlogImage.single('image'), 
  uploadBlogImageHandler
);
```

### 5. General Media Upload
```typescript
import { uploadMedia } from './middleware/upload';

// Single file
app.post('/api/upload/media', 
  requireAuth, 
  uploadMedia.single('file'), 
  uploadMediaHandler
);

// Multiple files (up to 5)
app.post('/api/upload/media-multiple', 
  requireAuth, 
  uploadMedia.array('files', 5), 
  uploadMultipleMediaHandler
);
```

### 6. Custom Upload Configuration
```typescript
import { createCustomUpload } from './middleware/upload';

// Create custom uploader with specific settings
const customUploader = createCustomUpload(
  'job-portal/products', // folder
  'jpg',                 // format
  1200,                  // max width
  1200,                  // max height
  8 * 1024 * 1024       // max file size (8MB)
);

app.post('/api/products/image', 
  requireAuth, 
  customUploader.single('image'), 
  productImageHandler
);
```

## Helper Functions

### Delete Image from Cloudinary
```typescript
import { deleteFromCloudinary } from './middleware/upload';

// Delete by URL
await deleteFromCloudinary('https://res.cloudinary.com/your-cloud/image/upload/v1234/folder/image.jpg');
```

### Upload from Base64 or URL
```typescript
import { uploadToCloudinary } from './middleware/upload';

// Upload from base64
const result = await uploadToCloudinary(
  'data:image/png;base64,iVBORw0KG...',
  'job-portal/images'
);

// Upload from URL with custom public ID
const resultWithId = await uploadToCloudinary(
  'https://example.com/image.jpg',
  'job-portal/images',
  'custom-image-id'
);

console.log(result.imageUrl); // The uploaded image URL
```

## Handler Example

```typescript
import type { Request, Response } from 'express';
import { uploadCompanyLogo } from './middleware/upload';
import { prisma } from '../lib/prisma';

export const uploadCompanyLogoHandler = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as { userId: string, role: string };
    const { id } = req.params;

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Get Cloudinary URL from uploaded file
    const imageUrl = (req.file as any).path || (req.file as any).secure_url;

    // Update company logo in database
    const updatedCompany = await prisma.company.update({
      where: { id },
      data: { logoUrl: imageUrl }
    });

    return res.json({
      message: 'Logo uploaded successfully',
      company: updatedCompany,
      imageUrl
    });
  } catch (error) {
    console.error('Error uploading logo:', error);
    return res.status(500).json({ error: 'Failed to upload logo' });
  }
};
```

## File Size Limits

- Company Logos: 5MB
- User Avatars: 5MB
- Course Images: 5MB
- Blog Images: 5MB
- General Media: 10MB
- Custom Uploads: Configurable (default 5MB)

## Supported Formats

All middlewares support all image formats (PNG, JPG, JPEG, GIF, WEBP, etc.)

## Transformations

Images are automatically optimized with:
- Automatic quality adjustment
- Automatic format selection based on browser support
- Size limiting for better performance
- Crop and resize transformations

## Error Handling

The middleware includes built-in error handling for:
- Non-image files
- Files exceeding size limits
- Network errors
- Cloudinary API errors

Example error response:
```json
{
  "error": "Only image files are allowed"
}
```

## Best Practices

1. **Always validate file type**: The middleware already does this, but you can add additional validation
2. **Use appropriate file size limits**: Don't allow unnecessarily large files
3. **Delete old images**: When replacing images, delete the old ones from Cloudinary
4. **Use descriptive folder names**: Organize your Cloudinary storage logically
5. **Handle errors gracefully**: Always wrap upload operations in try-catch blocks

## Migration from Old Code

If you're using the old `jobsImageController.ts` approach, you can now use the centralized middleware:

**Old way:**
```typescript
import { uploadJobImageMiddleware } from '../controllers/jobsImageController';

app.post('/api/jobs/:id/image', 
  requireAuth, 
  uploadJobImageMiddleware.single('image'), 
  uploadJobImage
);
```

**New way:**
```typescript
import { uploadMedia } from './middleware/upload';

app.post('/api/jobs/:id/image', 
  requireAuth, 
  uploadMedia.single('image'), 
  uploadJobImageHandler
);
```

Both approaches work, but the new middleware is more centralized and reusable.
