import path from "path";
import {
  deleteManagedFile,
  getContentTypeForFilename,
  resolveImageExtension,
  resolveVideoExtension,
  sanitizeMediaFilename,
  saveUploadedFile,
} from "@/lib/media-storage";

export const MAX_TESTIMONIAL_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_TESTIMONIAL_THUMB_BYTES = 10 * 1024 * 1024; // 10 MB

export const TESTIMONIAL_UPLOAD_DIR = path.join(
  process.cwd(),
  "uploads",
  "testimonials"
);

export const TESTIMONIAL_MEDIA_URL_PREFIX = "/api/media/testimonials/";

export {
  getContentTypeForFilename,
  resolveImageExtension,
  resolveVideoExtension,
  sanitizeMediaFilename,
};

export async function saveUploadedTestimonialFile(
  file: File,
  prefix: "vid" | "thumb",
  ext: string
): Promise<string> {
  return saveUploadedFile(
    TESTIMONIAL_UPLOAD_DIR,
    TESTIMONIAL_MEDIA_URL_PREFIX,
    prefix,
    ext,
    file
  );
}

export async function deleteUploadedMediaIfManaged(
  url: string | null | undefined
): Promise<void> {
  return deleteManagedFile(
    TESTIMONIAL_UPLOAD_DIR,
    TESTIMONIAL_MEDIA_URL_PREFIX,
    url
  );
}
