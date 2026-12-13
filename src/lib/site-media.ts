import path from "path";
import {
  deleteManagedFile,
  resolveImageExtension,
  saveUploadedFile,
} from "@/lib/media-storage";

export const MAX_SITE_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export const SITE_MEDIA_UPLOAD_DIR = path.join(
  process.cwd(),
  "uploads",
  "site"
);

export const SITE_MEDIA_URL_PREFIX = "/api/media/site/";

export { resolveImageExtension };

export async function saveUploadedSiteImage(
  file: File,
  prefix: "meet-1" | "meet-2",
  ext: string
): Promise<string> {
  return saveUploadedFile(
    SITE_MEDIA_UPLOAD_DIR,
    SITE_MEDIA_URL_PREFIX,
    prefix,
    ext,
    file
  );
}

export async function deleteUploadedSiteImageIfManaged(
  url: string | null | undefined
): Promise<void> {
  return deleteManagedFile(SITE_MEDIA_UPLOAD_DIR, SITE_MEDIA_URL_PREFIX, url);
}
