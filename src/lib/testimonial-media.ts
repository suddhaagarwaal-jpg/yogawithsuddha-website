import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export const MAX_TESTIMONIAL_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_TESTIMONIAL_THUMB_BYTES = 10 * 1024 * 1024; // 10 MB

export const TESTIMONIAL_UPLOAD_DIR = path.join(
  process.cwd(),
  "uploads",
  "testimonials"
);

export const TESTIMONIAL_MEDIA_URL_PREFIX = "/api/media/testimonials/";

const VIDEO_EXT_BY_MIME: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

const IMAGE_EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const CONTENT_TYPE_BY_EXT: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export function resolveVideoExtension(file: File): string | null {
  const mime = file.type.toLowerCase().trim();
  if (mime && VIDEO_EXT_BY_MIME[mime]) return VIDEO_EXT_BY_MIME[mime];
  const ext = path.extname(file.name).toLowerCase();
  if (ext === ".mp4" || ext === ".webm") return ext;
  return null;
}

export function resolveImageExtension(file: File): string | null {
  const mime = file.type.toLowerCase().trim();
  if (mime && IMAGE_EXT_BY_MIME[mime]) return IMAGE_EXT_BY_MIME[mime];
  const ext = path.extname(file.name).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg" || ext === ".png" || ext === ".webp") {
    return ext === ".jpeg" ? ".jpg" : ext;
  }
  return null;
}

export function sanitizeMediaFilename(filename: string): string | null {
  const base = path.basename(filename);
  if (!/^[a-zA-Z0-9._-]+$/.test(base)) return null;
  const ext = path.extname(base).toLowerCase();
  if (!CONTENT_TYPE_BY_EXT[ext]) return null;
  return base;
}

export function getContentTypeForFilename(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  return CONTENT_TYPE_BY_EXT[ext] || "application/octet-stream";
}

export async function ensureUploadDir(): Promise<void> {
  await fs.mkdir(TESTIMONIAL_UPLOAD_DIR, { recursive: true });
}

export async function saveUploadedTestimonialFile(
  file: File,
  prefix: "vid" | "thumb",
  ext: string
): Promise<string> {
  await ensureUploadDir();
  const filename = `${prefix}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const fullPath = path.join(TESTIMONIAL_UPLOAD_DIR, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer);
  return `${TESTIMONIAL_MEDIA_URL_PREFIX}${filename}`;
}

export async function deleteUploadedMediaIfManaged(
  url: string | null | undefined
): Promise<void> {
  if (!url || !url.startsWith(TESTIMONIAL_MEDIA_URL_PREFIX)) return;
  const rawName = url.slice(TESTIMONIAL_MEDIA_URL_PREFIX.length);
  const safeName = sanitizeMediaFilename(rawName);
  if (!safeName) return;
  const fullPath = path.join(TESTIMONIAL_UPLOAD_DIR, safeName);
  await fs.unlink(fullPath).catch(() => {});
}
