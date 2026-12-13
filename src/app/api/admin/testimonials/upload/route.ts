import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  MAX_TESTIMONIAL_THUMB_BYTES,
  MAX_TESTIMONIAL_VIDEO_BYTES,
  resolveImageExtension,
  resolveVideoExtension,
  saveUploadedTestimonialFile,
} from "@/lib/testimonial-media";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const videoFile = formData.get("video");
    const thumbnailFile = formData.get("thumbnail");

    let videoUrl: string | undefined;
    let posterUrl: string | undefined;

    if (videoFile instanceof File && videoFile.size > 0) {
      if (videoFile.size > MAX_TESTIMONIAL_VIDEO_BYTES) {
        const sizeMb = (videoFile.size / (1024 * 1024)).toFixed(1);
        return NextResponse.json(
          {
            error: `Testimonial video exceeds the 50 MB limit (${sizeMb} MB). Please upload a smaller MP4 or WebM video.`,
          },
          { status: 413 }
        );
      }

      const ext = resolveVideoExtension(videoFile);
      if (!ext) {
        return NextResponse.json(
          { error: "Only MP4 and WebM video files are supported." },
          { status: 400 }
        );
      }

      videoUrl = await saveUploadedTestimonialFile(videoFile, "vid", ext);
    }

    if (thumbnailFile instanceof File && thumbnailFile.size > 0) {
      if (thumbnailFile.size > MAX_TESTIMONIAL_THUMB_BYTES) {
        return NextResponse.json(
          { error: "Video thumbnail image must be 10 MB or smaller." },
          { status: 413 }
        );
      }

      const ext = resolveImageExtension(thumbnailFile);
      if (!ext) {
        return NextResponse.json(
          { error: "Thumbnail must be a JPG, PNG, or WebP image." },
          { status: 400 }
        );
      }

      posterUrl = await saveUploadedTestimonialFile(thumbnailFile, "thumb", ext);
    }

    if (!videoUrl && !posterUrl) {
      return NextResponse.json(
        { error: "No valid video or thumbnail file was provided." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, videoUrl, posterUrl });
  } catch (error) {
    console.error("Testimonial media upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload testimonial media." },
      { status: 500 }
    );
  }
}
