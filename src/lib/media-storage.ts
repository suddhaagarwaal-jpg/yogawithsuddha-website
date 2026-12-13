import crypto from "crypto";
import fs from "fs";
import fsp from "fs/promises";
import path from "path";
import { Readable } from "stream";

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

/** Resolves a safe file extension for an uploaded MP4 or WebM video. */
export function resolveVideoExtension(file: File): string | null {
  const mime = file.type.toLowerCase().trim();
  if (mime && VIDEO_EXT_BY_MIME[mime]) return VIDEO_EXT_BY_MIME[mime];
  const ext = path.extname(file.name).toLowerCase();
  if (ext === ".mp4" || ext === ".webm") return ext;
  return null;
}

/** Resolves a safe file extension for an uploaded JPG, PNG, or WebP image. */
export function resolveImageExtension(file: File): string | null {
  const mime = file.type.toLowerCase().trim();
  if (mime && IMAGE_EXT_BY_MIME[mime]) return IMAGE_EXT_BY_MIME[mime];
  const ext = path.extname(file.name).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg" || ext === ".png" || ext === ".webp") {
    return ext === ".jpeg" ? ".jpg" : ext;
  }
  return null;
}

/** Sanitizes a local media filename to block directory traversal or unsupported types. */
export function sanitizeMediaFilename(filename: string): string | null {
  const base = path.basename(filename);
  if (!/^[a-zA-Z0-9._-]+$/.test(base)) return null;
  const ext = path.extname(base).toLowerCase();
  if (!CONTENT_TYPE_BY_EXT[ext]) return null;
  return base;
}

/** Looks up the MIME content-type for a validated media filename. */
export function getContentTypeForFilename(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  return CONTENT_TYPE_BY_EXT[ext] || "application/octet-stream";
}

/** Saves a validated uploaded File into the target directory and returns its public API path. */
export async function saveUploadedFile(
  uploadDir: string,
  urlPrefix: string,
  prefix: string,
  ext: string,
  file: File
): Promise<string> {
  await fs.promises.mkdir(uploadDir, { recursive: true });
  const filename = `${prefix}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const fullPath = path.join(uploadDir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.promises.writeFile(fullPath, buffer);
  return `${urlPrefix}${filename}`;
}

/** Deletes an uploaded file if its URL belongs to the managed API prefix. */
export async function deleteManagedFile(
  uploadDir: string,
  urlPrefix: string,
  url: string | null | undefined
): Promise<void> {
  if (!url || !url.startsWith(urlPrefix)) return;
  const rawName = url.slice(urlPrefix.length);
  const safeName = sanitizeMediaFilename(rawName);
  if (!safeName) return;
  const fullPath = path.join(uploadDir, safeName);
  await fs.promises.unlink(fullPath).catch(() => {});
}

/** Streams a local file from uploadDir with optional HTTP 206 byte-range support. */
export async function streamLocalMediaFile(
  request: Request,
  uploadDir: string,
  filename: string
): Promise<Response> {
  const safeName = sanitizeMediaFilename(filename);
  if (!safeName) {
    return new Response("Invalid filename", { status: 400 });
  }

  const filePath = path.join(uploadDir, safeName);
  let stat: fs.Stats;
  try {
    stat = await fsp.stat(filePath);
    if (!stat.isFile()) {
      return new Response("Not found", { status: 404 });
    }
  } catch {
    return new Response("Not found", { status: 404 });
  }

  const totalSize = stat.size;
  const contentType = getContentTypeForFilename(safeName);
  const rangeHeader = request.headers.get("range");

  if (rangeHeader) {
    const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
    if (!match) {
      return new Response("Invalid range", {
        status: 416,
        headers: { "Content-Range": `bytes */${totalSize}` },
      });
    }

    const start = Number(match[1]);
    const requestedEnd = match[2] ? Number(match[2]) : totalSize - 1;
    const end = Math.min(requestedEnd, totalSize - 1);

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      start > end ||
      start >= totalSize
    ) {
      return new Response("Range not satisfiable", {
        status: 416,
        headers: { "Content-Range": `bytes */${totalSize}` },
      });
    }

    const chunkSize = end - start + 1;
    const nodeStream = fs.createReadStream(filePath, { start, end });
    const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;

    return new Response(webStream, {
      status: 206,
      headers: {
        "Content-Type": contentType,
        "Content-Range": `bytes ${start}-${end}/${totalSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": String(chunkSize),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  const nodeStream = fs.createReadStream(filePath);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;

  return new Response(webStream, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Accept-Ranges": "bytes",
      "Content-Length": String(totalSize),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
