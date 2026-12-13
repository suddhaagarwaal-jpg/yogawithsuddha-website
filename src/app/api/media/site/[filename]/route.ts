import { streamLocalMediaFile } from "@/lib/media-storage";
import { SITE_MEDIA_UPLOAD_DIR } from "@/lib/site-media";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  return streamLocalMediaFile(request, SITE_MEDIA_UPLOAD_DIR, filename);
}
