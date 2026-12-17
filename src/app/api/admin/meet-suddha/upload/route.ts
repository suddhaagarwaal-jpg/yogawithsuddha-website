import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  MAX_SITE_IMAGE_BYTES,
  resolveImageExtension,
  saveUploadedSiteImage,
} from "@/lib/site-media";

async function handleImageSlot(
  entry: FormDataEntryValue | null,
  prefix: "meet-1" | "meet-2",
  label: string
): Promise<{ url?: string; errorResponse?: NextResponse }> {
  if (!(entry instanceof File) || entry.size === 0) {
    return {};
  }

  if (entry.size > MAX_SITE_IMAGE_BYTES) {
    const sizeMb = (entry.size / (1024 * 1024)).toFixed(1);
    return {
      errorResponse: NextResponse.json(
        {
          error: `${label} exceeds the 10 MB limit (${sizeMb} MB). Please upload a JPG, PNG, or WebP image under 10 MB.`,
        },
        { status: 413 }
      ),
    };
  }

  const ext = resolveImageExtension(entry);
  if (!ext) {
    return {
      errorResponse: NextResponse.json(
        { error: `${label} must be a JPG, PNG, or WebP image.` },
        { status: 400 }
      ),
    };
  }

  const url = await saveUploadedSiteImage(entry, prefix, ext);
  return { url };
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();

    const slot1 = await handleImageSlot(
      formData.get("image1"),
      "meet-1",
      "Meet Suddha Image 1"
    );
    if (slot1.errorResponse) return slot1.errorResponse;

    const slot2 = await handleImageSlot(
      formData.get("image2"),
      "meet-2",
      "Meet Suddha Image 2"
    );
    if (slot2.errorResponse) return slot2.errorResponse;

    if (!slot1.url && !slot2.url) {
      return NextResponse.json(
        { error: "No valid image file was provided." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      image1Url: slot1.url,
      image2Url: slot2.url,
    });
  } catch (error) {
    console.error("Meet Suddha image upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload Meet Suddha images." },
      { status: 500 }
    );
  }
}
