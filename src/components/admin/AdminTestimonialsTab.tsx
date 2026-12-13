"use client";

import {
  AlertCircle,
  Film,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { TestimonialItem } from "@/data/site-content";

const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

interface AdminTestimonialsTabProps {
  testimonials: TestimonialItem[];
  onRunAction: (payload: object, feedback: string) => Promise<void>;
}

/**
 * Extracts the first non-blank frame from a local video File as a JPEG File.
 */
async function extractFirstFrameFromVideoFile(
  file: File
): Promise<File | null> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = objectUrl;

    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(
        () => reject(new Error("Video metadata timeout")),
        8000
      );
      video.onloadeddata = () => {
        window.clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error("Unable to decode video frame"));
      };
    });

    const targetTime =
      video.duration && Number.isFinite(video.duration)
        ? Math.min(0.15, video.duration * 0.05)
        : 0;

    if (targetTime > 0) {
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 2500);
        video.onseeked = () => {
          window.clearTimeout(timer);
          resolve();
        };
        video.currentTime = targetTime;
      });
    }

    const vw = video.videoWidth || 720;
    const vh = video.videoHeight || 1280;
    const maxDim = 960;
    const scale = Math.min(1, maxDim / Math.max(vw, vh));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(vw * scale));
    canvas.height = Math.max(1, Math.round(vh * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/jpeg", 0.88)
    );
    if (!blob) return null;
    return new File([blob], "auto-thumbnail.jpg", { type: "image/jpeg" });
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function AdminTestimonialsTab({
  testimonials,
  onRunAction,
}: AdminTestimonialsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [location, setLocation] = useState("");
  const [programTaken, setProgramTaken] = useState("");
  const [quote, setQuote] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  // Media URLs saved on record + local pending File selections
  const [savedVideoUrl, setSavedVideoUrl] = useState<string | null>(null);
  const [savedThumbUrl, setSavedThumbUrl] = useState<string | null>(null);
  const [pendingVideoFile, setPendingVideoFile] = useState<File | null>(null);
  const [pendingThumbFile, setPendingThumbFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [thumbPreviewUrl, setThumbPreviewUrl] = useState<string | null>(null);
  const [thumbIsCustom, setThumbIsCustom] = useState(false);
  const [thumbAutoGenerating, setThumbAutoGenerating] = useState(false);

  const [mediaError, setMediaError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const thumbIsCustomRef = useRef(false);

  useEffect(() => {
    thumbIsCustomRef.current = thumbIsCustom;
  }, [thumbIsCustom]);

  useEffect(() => {
    return () => {
      if (videoPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(videoPreviewUrl);
      if (thumbPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(thumbPreviewUrl);
    };
  }, [videoPreviewUrl, thumbPreviewUrl]);

  const clearPendingVideoObjectUrl = () => {
    setVideoPreviewUrl((prev) => {
      if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
      return null;
    });
  };

  const clearPendingThumbObjectUrl = () => {
    setThumbPreviewUrl((prev) => {
      if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
      return null;
    });
  };

  const resetForm = () => {
    clearPendingVideoObjectUrl();
    clearPendingThumbObjectUrl();
    setEditingId(null);
    setClientName("");
    setLocation("");
    setProgramTaken("");
    setQuote("");
    setIsPublished(true);
    setSavedVideoUrl(null);
    setSavedThumbUrl(null);
    setPendingVideoFile(null);
    setPendingThumbFile(null);
    setThumbIsCustom(false);
    setMediaError(null);
    if (videoInputRef.current) videoInputRef.current.value = "";
    if (thumbInputRef.current) thumbInputRef.current.value = "";
  };

  const startEdit = (item: TestimonialItem) => {
    clearPendingVideoObjectUrl();
    clearPendingThumbObjectUrl();
    setEditingId(item.id);
    setClientName(item.clientName);
    setLocation(item.location);
    setProgramTaken(item.programTaken || "");
    setQuote(item.quote);
    setIsPublished(item.isPublished !== false);
    const hasVideo = item.mediaType === "video" && Boolean(item.mediaUrl);
    setSavedVideoUrl(hasVideo ? item.mediaUrl ?? null : null);
    setSavedThumbUrl(item.posterUrl ?? null);
    setPendingVideoFile(null);
    setPendingThumbFile(null);
    setVideoPreviewUrl(hasVideo ? item.mediaUrl ?? null : null);
    setThumbPreviewUrl(item.posterUrl ?? null);
    setThumbIsCustom(Boolean(item.posterUrl));
    setMediaError(null);
    if (videoInputRef.current) videoInputRef.current.value = "";
    if (thumbInputRef.current) thumbInputRef.current.value = "";
  };

  const handleVideoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setMediaError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const validType =
      file.type === "video/mp4" ||
      file.type === "video/webm" ||
      lowerName.endsWith(".mp4") ||
      lowerName.endsWith(".webm");

    if (!validType) {
      setMediaError("Please upload an MP4 or WebM video file.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_VIDEO_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setMediaError(
        `Video size is ${sizeMb} MB, which exceeds the 50 MB maximum limit. Please compress or trim the video to 50 MB or less.`
      );
      e.target.value = "";
      return;
    }

    clearPendingVideoObjectUrl();
    const localVideoUrl = URL.createObjectURL(file);
    setPendingVideoFile(file);
    setVideoPreviewUrl(localVideoUrl);

    // Auto-generate first-frame thumbnail unless a custom thumbnail was manually uploaded
    if (!thumbIsCustomRef.current && !savedThumbUrl) {
      setThumbAutoGenerating(true);
      const autoThumb = await extractFirstFrameFromVideoFile(file);
      setThumbAutoGenerating(false);
      if (autoThumb && !thumbIsCustomRef.current) {
        clearPendingThumbObjectUrl();
        setPendingThumbFile(autoThumb);
        setThumbPreviewUrl(URL.createObjectURL(autoThumb));
      }
    }
  };

  const handleThumbnailFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setMediaError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validImage =
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      file.type === "image/webp";

    if (!validImage) {
      setMediaError("Thumbnail must be a JPG, PNG, or WebP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMediaError("Thumbnail image must be 10 MB or smaller.");
      e.target.value = "";
      return;
    }

    clearPendingThumbObjectUrl();
    setPendingThumbFile(file);
    setThumbPreviewUrl(URL.createObjectURL(file));
    setThumbIsCustom(true);
  };

  const handleRemoveVideo = () => {
    clearPendingVideoObjectUrl();
    setPendingVideoFile(null);
    setSavedVideoUrl(null);
    if (videoInputRef.current) videoInputRef.current.value = "";

    // Also clear auto-generated thumbnail when video is removed
    if (!thumbIsCustom) {
      clearPendingThumbObjectUrl();
      setPendingThumbFile(null);
      setSavedThumbUrl(null);
      if (thumbInputRef.current) thumbInputRef.current.value = "";
    }
  };

  const handleRemoveThumbnail = () => {
    clearPendingThumbObjectUrl();
    setPendingThumbFile(null);
    setSavedThumbUrl(null);
    setThumbIsCustom(false);
    if (thumbInputRef.current) thumbInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMediaError(null);

    if (!clientName.trim() || !quote.trim()) {
      setMediaError("Client name and testimonial quote are required.");
      return;
    }

    setSubmitting(true);
    try {
      let finalVideoUrl = savedVideoUrl;
      let finalPosterUrl = savedThumbUrl;

      if (pendingVideoFile || pendingThumbFile) {
        const fd = new FormData();
        if (pendingVideoFile) fd.append("video", pendingVideoFile);
        if (pendingThumbFile) fd.append("thumbnail", pendingThumbFile);

        const uploadRes = await fetch("/api/admin/testimonials/upload", {
          method: "POST",
          body: fd,
        });
        const uploadData = (await uploadRes.json()) as {
          error?: string;
          videoUrl?: string;
          posterUrl?: string;
        };

        if (!uploadRes.ok) {
          setMediaError(
            uploadData.error || "Failed to upload video or thumbnail."
          );
          setSubmitting(false);
          return;
        }

        if (uploadData.videoUrl) finalVideoUrl = uploadData.videoUrl;
        if (uploadData.posterUrl) finalPosterUrl = uploadData.posterUrl;
      }

      await onRunAction(
        {
          action: "upsert_testimonial",
          ...(editingId ? { id: editingId } : {}),
          clientName: clientName.trim(),
          location: location.trim() || "International",
          programTaken: programTaken.trim() || "Wellness Coaching",
          quote: quote.trim(),
          mediaType: finalVideoUrl ? "video" : "text",
          mediaUrl: finalVideoUrl ?? null,
          posterUrl: finalPosterUrl ?? null,
          isPlaceholder: false,
          isPublished,
        },
        editingId
          ? `Updated testimonial for ${clientName.trim()}.`
          : `Published testimonial for ${clientName.trim()}.`
      );

      resetForm();
    } catch {
      setMediaError("Unexpected error saving testimonial.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
            {editingId ? "Edit Testimonial" : "Publish Verified Testimonial"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-full border border-[#82927A]/30 px-3 py-1 text-xs font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
            >
              <X className="h-3.5 w-3.5" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <input
          required
          placeholder="Client Name"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
        />
        <input
          placeholder="City / Country"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
        />
        <input
          placeholder="Program / Workshop"
          value={programTaken}
          onChange={(e) => setProgramTaken(e.target.value)}
          className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
        />
        <textarea
          required
          rows={4}
          placeholder="Client reflection"
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
        />

        {/* Testimonial Video Upload (Optional, MP4/WebM <= 50MB) */}
        <div className="space-y-2 rounded-2xl border border-[#82927A]/20 bg-[#F8F6F0] p-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="testimonial-video-upload"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#263B32]"
            >
              <Film className="h-3.5 w-3.5 text-[#5B6D56]" />
              <span>Testimonial Video (Optional)</span>
            </label>
            <span className="text-[11px] text-[#4A5750]">
              MP4 / WebM • Max 50 MB
            </span>
          </div>

          <input
            ref={videoInputRef}
            id="testimonial-video-upload"
            type="file"
            accept="video/mp4,video/webm,.mp4,.webm"
            onChange={handleVideoFileChange}
            className="block w-full text-xs text-[#4A5750] file:mr-3 file:cursor-pointer file:rounded-full file:border file:border-[#82927A]/30 file:bg-[#FFFEFA] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-[#263B32] hover:file:bg-[#EDE8DD]"
          />

          {videoPreviewUrl && (
            <div className="flex items-start gap-4 pt-2">
              <div className="aspect-[9/16] w-24 shrink-0 overflow-hidden rounded-xl border border-[#82927A]/25 bg-black">
                <video
                  src={videoPreviewUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-2 text-xs">
                <p className="font-medium text-[#1D2722]">
                  {pendingVideoFile
                    ? `${pendingVideoFile.name} (${(
                        pendingVideoFile.size /
                        (1024 * 1024)
                      ).toFixed(1)} MB)`
                    : "Attached video"}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-full border border-[#82927A]/35 bg-[#FFFEFA] px-3 py-1 font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveVideo}
                    className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-white px-3 py-1 font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Remove Video</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Video Thumbnail Upload (Optional, Auto-Generated from First Frame if Empty) */}
        <div className="space-y-2 rounded-2xl border border-[#82927A]/20 bg-[#F8F6F0] p-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="testimonial-thumb-upload"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#263B32]"
            >
              <ImageIcon className="h-3.5 w-3.5 text-[#5B6D56]" />
              <span>Video Thumbnail (Optional)</span>
            </label>
            <span className="text-[11px] text-[#4A5750]">
              Auto from 1st frame if blank
            </span>
          </div>

          <input
            ref={thumbInputRef}
            id="testimonial-thumb-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            onChange={handleThumbnailFileChange}
            className="block w-full text-xs text-[#4A5750] file:mr-3 file:cursor-pointer file:rounded-full file:border file:border-[#82927A]/30 file:bg-[#FFFEFA] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-[#263B32] hover:file:bg-[#EDE8DD]"
          />

          {thumbAutoGenerating && (
            <p className="flex items-center gap-1.5 text-xs text-[#5B6D56]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Generating thumbnail from video first frame...</span>
            </p>
          )}

          {thumbPreviewUrl && (
            <div className="flex items-start gap-4 pt-2">
              <div className="aspect-[9/16] w-20 shrink-0 overflow-hidden rounded-xl border border-[#82927A]/25 bg-[#EDE8DD]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbPreviewUrl}
                  alt="Thumbnail preview"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-2 text-xs">
                <p className="font-medium text-[#1D2722]">
                  {thumbIsCustom
                    ? "Custom uploaded thumbnail"
                    : "Auto-generated from video first frame"}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => thumbInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-full border border-[#82927A]/35 bg-[#FFFEFA] px-3 py-1 font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveThumbnail}
                    className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-white px-3 py-1 font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[#263B32]">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4 accent-[#263B32]"
          />
          <span>Publish immediately on website</span>
        </label>

        {mediaError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{mediaError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || thumbAutoGenerating}
          className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-6 py-2.5 text-xs font-semibold text-[#F8F6F0] hover:bg-[#1B2B24] disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>{editingId ? "Save Changes" : "Publish Testimonial"}</span>
        </button>
      </form>

      {/* Existing Testimonials List */}
      <div className="space-y-3 rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 lg:col-span-7">
        <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
          Testimonials ({testimonials.length})
        </h2>

        {testimonials.length === 0 ? (
          <p className="text-xs text-[#4A5750]">
            No testimonials added yet. Publish your first written or video story
            using the form.
          </p>
        ) : (
          testimonials.map((t) => {
            const hasVideo = t.mediaType === "video" && Boolean(t.mediaUrl);
            return (
              <div
                key={t.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-[#82927A]/15 bg-[#F8F6F0] p-4 text-xs"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  {hasVideo && t.posterUrl && (
                    <div className="aspect-[9/16] w-12 shrink-0 overflow-hidden rounded-lg border border-[#82927A]/25 bg-black">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={t.posterUrl}
                        alt={t.clientName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[#1D2722]">
                        {t.clientName} ({t.location})
                      </p>
                      {hasVideo && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#263B32]/10 px-2 py-0.5 text-[10px] font-semibold text-[#263B32]">
                          <Film className="h-2.5 w-2.5" />
                          <span>Video</span>
                        </span>
                      )}
                    </div>
                    {t.programTaken && (
                      <p className="text-[11px] text-[#5B6D56]">
                        {t.programTaken}
                      </p>
                    )}
                    <p className="mt-1 line-clamp-3 text-[#4A5750]">
                      {t.quote}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(t)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#82927A]/35 bg-[#FFFEFA] px-3 py-1 font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onRunAction(
                        {
                          action: "upsert_testimonial",
                          ...t,
                          mediaUrl: t.mediaUrl ?? null,
                          posterUrl: t.posterUrl ?? null,
                          isPublished: !(t.isPublished ?? true),
                        },
                        "Updated testimonial visibility."
                      )
                    }
                    className="rounded-full border border-[#82927A]/35 bg-[#FFFEFA] px-3 py-1 font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
                  >
                    {t.isPublished === false ? "Hidden" : "Visible"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onRunAction(
                        {
                          action: "delete_testimonial",
                          id: t.id,
                        },
                        `Removed testimonial from ${t.clientName}.`
                      )
                    }
                    aria-label={`Delete testimonial from ${t.clientName}`}
                    className="inline-flex items-center justify-center rounded-full border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
