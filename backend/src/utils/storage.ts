import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

// Configuration for local storage using Multer
export const localStorageConfig = {
  destination: function (req: Express.Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) {
    let dir = 'uploads/';
    if (file.mimetype.startsWith('image')) {
      dir += 'images/';
    } else if (file.mimetype.startsWith('audio')) {
      dir += 'audio/';
    } else {
      dir += 'documents/';
    }
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req: Express.Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
};

// Function to get the URL for locally stored media
export const getMediaUrl = (filePath: string): string => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000'; // Fallback for development
  return `${baseUrl}/${filePath}`;
};

// Placeholder for S3 storage configuration (for future use)
export const s3StorageConfig = {
  // TODO: Implement S3 destination and filename logic here
  // For now, it can be an empty object or throw an error if used
};

// Placeholder for S3 media URL generation (for future use)
export const getS3MediaUrl = (key: string): string => {
  // TODO: Implement S3 URL generation here
  return `https://your-s3-bucket.s3.amazonaws.com/${key}`;
};

// Export the active storage configuration and URL generator
// This can be switched to s3StorageConfig and getS3MediaUrl when ready
export const activeStorageConfig = localStorageConfig;
export const activeGetMediaUrl = getMediaUrl;
