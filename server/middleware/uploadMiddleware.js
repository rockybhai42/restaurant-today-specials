import multer from 'multer';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.join(__dirname, '..', env.uploads.dir);

// Extensions/media types are looked up from the validated mimetype, never
// derived from the client-supplied original filename — building a path
// from an untrusted filename risks path traversal or extension spoofing.
const ALLOWED_MIME_TYPES = {
  'image/jpeg': { extension: 'jpg', mediaType: 'image' },
  'image/png': { extension: 'png', mediaType: 'image' },
  'image/webp': { extension: 'webp', mediaType: 'image' },
  'video/mp4': { extension: 'mp4', mediaType: 'video' },
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const { extension } = ALLOWED_MIME_TYPES[file.mimetype];
    cb(null, `${randomUUID()}.${extension}`);
  },
});

function fileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES[file.mimetype]) {
    return cb(new AppError('Invalid file type. Allowed formats: jpg, jpeg, png, webp, mp4.', 400));
  }
  cb(null, true);
}

/**
 * Middleware for the "media" field on special create/update routes.
 * Populates req.file when a file is present; leaves it undefined when
 * the request has no file, since media is optional on a special.
 */
export const uploadSpecialMedia = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.uploads.maxSizeMb * 1024 * 1024, files: 1 },
}).single('media');

/**
 * Maps a validated mimetype to the app's media_type enum value
 * ('image' | 'video'), for use after a successful upload.
 */
export function getMediaType(mimetype) {
  return ALLOWED_MIME_TYPES[mimetype]?.mediaType ?? null;
}
