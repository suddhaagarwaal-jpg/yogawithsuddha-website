import { streamLocalMediaFile } from "@/lib/media-storage";
import { TESTIMONIAL_UPLOAD_DIR } from "@/lib/testimonial-media";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  return streamLocalMediaFile(request, TESTIMONIAL_UPLOAD_DIR, filename);
}
