/**
 * File validation for uploads.
 */

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

const ALLOWED_VIDEO_EXTENSIONS = [".mp4", ".mov", ".webm", ".avi"];
const ALLOWED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
const ALLOWED_EXTENSIONS = [...ALLOWED_VIDEO_EXTENSIONS, ...ALLOWED_IMAGE_EXTENSIONS];

const ALLOWED_VIDEO_MIMES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/x-msvideo",
  "video/avi",
];
const ALLOWED_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];
const ALLOWED_MIMES = [...ALLOWED_VIDEO_MIMES, ...ALLOWED_IMAGE_MIMES];

const MAX_VIDEO_DURATION_SECONDS = 180; // 3 minutes for Shorts/Reels/TikTok

interface ValidationResult {
  valid: boolean;
  error?: string;
  contentType?: "VIDEO" | "IMAGE";
}

export function validateFile(file: File): ValidationResult {
  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    const sizeMB = Math.round(file.size / 1024 / 1024);
    return {
      valid: false,
      error: `File too large (${sizeMB}MB). Maximum allowed size is 500MB.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: "File is empty.",
    };
  }

  // Check file extension
  const ext = getExtension(file.name);
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Unsupported file format "${ext}". Allowed: ${ALLOWED_EXTENSIONS.join(", ")}`,
    };
  }

  // Check MIME type (if available)
  if (file.type && !ALLOWED_MIMES.includes(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type "${file.type}". Allowed video: mp4, mov, webm, avi. Allowed image: jpg, png, webp.`,
    };
  }

  // Determine content type
  const isVideo = ALLOWED_VIDEO_EXTENSIONS.includes(ext) || ALLOWED_VIDEO_MIMES.includes(file.type);
  const contentType: "VIDEO" | "IMAGE" = isVideo ? "VIDEO" : "IMAGE";

  return { valid: true, contentType };
}

/**
 * Validate video duration. This must be done server-side using ffprobe or similar.
 * For now, we just validate the metadata if provided.
 */
export function validateVideoDuration(durationSeconds: number): ValidationResult {
  if (durationSeconds > MAX_VIDEO_DURATION_SECONDS) {
    const minutes = Math.floor(durationSeconds / 60);
    const seconds = Math.round(durationSeconds % 60);
    return {
      valid: false,
      error: `Video is ${minutes}m${seconds}s long. Maximum duration is 3 minutes for Shorts/Reels/TikTok.`,
    };
  }
  return { valid: true };
}

function getExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  if (lastDot === -1) return "";
  return filename.slice(lastDot).toLowerCase();
}

export {
  MAX_FILE_SIZE,
  ALLOWED_EXTENSIONS,
  ALLOWED_VIDEO_EXTENSIONS,
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_VIDEO_MIMES,
  ALLOWED_IMAGE_MIMES,
  ALLOWED_MIMES,
  MAX_VIDEO_DURATION_SECONDS,
};
