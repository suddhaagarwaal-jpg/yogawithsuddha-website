"use client";

import {
  AlertCircle,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MeetSuddhaCollage } from "@/components/sections/MeetSuddhaCollage";
import {
  DEFAULT_MEET_SUDDHA_IMAGES,
  type MeetSuddhaImagesConfig,
} from "@/data/site-content";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

interface AdminMeetSuddhaTabProps {
  images: MeetSuddhaImagesConfig;
  onRunAction: (payload: object, feedback: string) => Promise<void>;
}

export function AdminMeetSuddhaTab({
  images,
  onRunAction,
}: AdminMeetSuddhaTabProps) {
  const [pendingFile1, setPendingFile1] = useState<File | null>(null);
  const [pendingFile2, setPendingFile2] = useState<File | null>(null);
  const [draftUrl1, setDraftUrl1] = useState<string | undefined>(undefined);
  const [draftUrl2, setDraftUrl2] = useState<string | null | undefined>(
    undefined
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const input1Ref = useRef<HTMLInputElement | null>(null);
  const input2Ref = useRef<HTMLInputElement | null>(null);
  const blobUrl1Ref = useRef<string | null>(null);
  const blobUrl2Ref = useRef<string | null>(null);

  const activeUrl1 =
    draftUrl1 !== undefined ? draftUrl1 : images.image1Url;
  const activeUrl2 =
    draftUrl2 !== undefined ? draftUrl2 : images.image2Url;

  const clearBlob1 = () => {
    if (blobUrl1Ref.current) {
      URL.revokeObjectURL(blobUrl1Ref.current);
      blobUrl1Ref.current = null;
    }
  };

  const clearBlob2 = () => {
    if (blobUrl2Ref.current) {
      URL.revokeObjectURL(blobUrl2Ref.current);
      blobUrl2Ref.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearBlob1();
      clearBlob2();
    };
  }, []);

  const validateImageFile = (file: File, label: string): string | null => {
    const validMime =
      file.type === "image/jpeg" ||
      file.type === "image/jpg" ||
      file.type === "image/png" ||
      file.type === "image/webp" ||
      /\.(jpe?g|png|webp)$/i.test(file.name);

    if (!validMime) {
      return `${label} must be a JPG, PNG, or WebP image.`;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      return `${label} is ${sizeMb} MB, which exceeds the 10 MB limit.`;
    }
    return null;
  };

  const handleFile1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const msg = validateImageFile(file, "Meet Suddha Image 1");
    if (msg) {
      setError(msg);
      e.target.value = "";
      return;
    }
    clearBlob1();
    const url = URL.createObjectURL(file);
    blobUrl1Ref.current = url;
    setPendingFile1(file);
    setDraftUrl1(url);
  };

  const handleFile2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const msg = validateImageFile(file, "Meet Suddha Image 2");
    if (msg) {
      setError(msg);
      e.target.value = "";
      return;
    }
    clearBlob2();
    const url = URL.createObjectURL(file);
    blobUrl2Ref.current = url;
    setPendingFile2(file);
    setDraftUrl2(url);
  };

  const handleRemoveImage2 = () => {
    clearBlob2();
    setPendingFile2(null);
    setDraftUrl2(null);
    if (input2Ref.current) input2Ref.current.value = "";
  };

  const handleRestoreDefault1 = () => {
    clearBlob1();
    setPendingFile1(null);
    setDraftUrl1(DEFAULT_MEET_SUDDHA_IMAGES.image1Url);
    if (input1Ref.current) input1Ref.current.value = "";
  };

  const handleRestoreDefault2 = () => {
    clearBlob2();
    setPendingFile2(null);
    setDraftUrl2(DEFAULT_MEET_SUDDHA_IMAGES.image2Url);
    if (input2Ref.current) input2Ref.current.value = "";
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      let nextUrl1 =
        pendingFile1 !== null
          ? images.image1Url
          : activeUrl1 || DEFAULT_MEET_SUDDHA_IMAGES.image1Url;
      let nextUrl2 = pendingFile2 !== null ? images.image2Url : activeUrl2;

      if (pendingFile1 || pendingFile2) {
        const fd = new FormData();
        if (pendingFile1) fd.append("image1", pendingFile1);
        if (pendingFile2) fd.append("image2", pendingFile2);

        const uploadRes = await fetch("/api/admin/meet-suddha/upload", {
          method: "POST",
          body: fd,
        });
        const uploadData = (await uploadRes.json()) as {
          error?: string;
          image1Url?: string;
          image2Url?: string;
        };

        if (!uploadRes.ok) {
          setError(uploadData.error || "Failed to upload Meet Suddha images.");
          setSaving(false);
          return;
        }

        if (uploadData.image1Url) nextUrl1 = uploadData.image1Url;
        if (uploadData.image2Url) nextUrl2 = uploadData.image2Url;
      }

      clearBlob1();
      clearBlob2();
      setPendingFile1(null);
      setPendingFile2(null);
      setDraftUrl1(undefined);
      setDraftUrl2(undefined);
      if (input1Ref.current) input1Ref.current.value = "";
      if (input2Ref.current) input2Ref.current.value = "";

      await onRunAction(
        {
          action: "update_meet_suddha_images",
          image1Url: nextUrl1,
          image2Url: nextUrl2,
        },
        "Saved Meet Suddha homepage images."
      );
    } catch {
      setError("Network error while saving images. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 lg:col-span-6"
      >
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
            Homepage &ldquo;Meet Suddha&rdquo; Photos
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#4A5750]">
            Upload two vertical (4:5) portraits for the overlapping collage. If
            Image 2 is removed, Image 1 displays automatically at full size.
          </p>
        </div>

        {/* Meet Suddha Image 1 */}
        <div className="space-y-3 rounded-2xl border border-[#82927A]/20 bg-[#F8F6F0] p-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="meet-suddha-image-1"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#263B32]"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Meet Suddha Image 1</span>
            </label>
            <span className="text-[11px] text-[#4A5750]">
              Main 4:5 • Max 10 MB
            </span>
          </div>

          <input
            ref={input1Ref}
            id="meet-suddha-image-1"
            name="meetSuddhaImage1"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile1Change}
            className="block w-full text-xs text-[#4A5750] file:mr-3 file:cursor-pointer file:rounded-full file:border file:border-[#82927A]/35 file:bg-[#FFFEFA] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-[#263B32] hover:file:bg-[#EDE8DD]"
          />

          <div className="flex items-start gap-4 pt-1">
            <div className="aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl border border-[#82927A]/25 bg-[#EDE8DD]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeUrl1}
                alt="Meet Suddha Image 1 preview"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-2 text-xs">
              <p className="font-medium text-[#1D2722]">
                {pendingFile1
                  ? `Ready to save: ${pendingFile1.name}`
                  : activeUrl1 === DEFAULT_MEET_SUDDHA_IMAGES.image1Url
                    ? "Default studio portrait active"
                    : "Custom portrait active"}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => input1Ref.current?.click()}
                  className="inline-flex items-center gap-1 rounded-full border border-[#82927A]/35 bg-[#FFFEFA] px-3 py-1 font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
                >
                  <Upload className="h-3 w-3" />
                  <span>Replace</span>
                </button>
                {(pendingFile1 ||
                  activeUrl1 !== DEFAULT_MEET_SUDDHA_IMAGES.image1Url) && (
                  <button
                    type="button"
                    onClick={handleRestoreDefault1}
                    className="inline-flex items-center gap-1 rounded-full border border-[#82927A]/35 bg-white px-3 py-1 font-semibold text-[#4A5750] hover:bg-[#EDE8DD]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Restore Default</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Meet Suddha Image 2 */}
        <div className="space-y-3 rounded-2xl border border-[#82927A]/20 bg-[#F8F6F0] p-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="meet-suddha-image-2"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#263B32]"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Meet Suddha Image 2</span>
            </label>
            <span className="text-[11px] text-[#4A5750]">
              Optional Overlay • Max 10 MB
            </span>
          </div>

          <input
            ref={input2Ref}
            id="meet-suddha-image-2"
            name="meetSuddhaImage2"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile2Change}
            className="block w-full text-xs text-[#4A5750] file:mr-3 file:cursor-pointer file:rounded-full file:border file:border-[#82927A]/35 file:bg-[#FFFEFA] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-[#263B32] hover:file:bg-[#EDE8DD]"
          />

          {activeUrl2 ? (
            <div className="flex items-start gap-4 pt-1">
              <div className="aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl border border-[#82927A]/25 bg-[#EDE8DD]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeUrl2}
                  alt="Meet Suddha Image 2 preview"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-2 text-xs">
                <p className="font-medium text-[#1D2722]">
                  {pendingFile2
                    ? `Ready to save: ${pendingFile2.name}`
                    : activeUrl2 === DEFAULT_MEET_SUDDHA_IMAGES.image2Url
                      ? "Default online session portrait active"
                      : "Custom overlay portrait active"}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => input2Ref.current?.click()}
                    className="inline-flex items-center gap-1 rounded-full border border-[#82927A]/35 bg-[#FFFEFA] px-3 py-1 font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage2}
                    className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-white px-3 py-1 font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Remove Image 2</span>
                  </button>
                  {(pendingFile2 ||
                    activeUrl2 !== DEFAULT_MEET_SUDDHA_IMAGES.image2Url) && (
                    <button
                      type="button"
                      onClick={handleRestoreDefault2}
                      className="inline-flex items-center gap-1 rounded-full border border-[#82927A]/35 bg-white px-3 py-1 font-semibold text-[#4A5750] hover:bg-[#EDE8DD]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Restore Default</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#4A5750]">
              <span>
                Image 2 is empty — homepage will show Image 1 at full size.
              </span>
              <button
                type="button"
                onClick={handleRestoreDefault2}
                className="inline-flex items-center gap-1 rounded-full border border-[#82927A]/35 bg-white px-3 py-1 font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Restore Default</span>
              </button>
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-6 py-2.5 text-xs font-semibold text-[#F8F6F0] hover:bg-[#1B2B24] disabled:opacity-60"
        >
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Save Meet Suddha Images</span>
        </button>
      </form>

      {/* Live Homepage Collage Preview */}
      <div className="space-y-4 rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 lg:col-span-6">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
            Live Homepage Preview
          </h2>
          <p className="mt-1 text-xs text-[#4A5750]">
            {activeUrl2
              ? "Two-image overlapping portrait collage (click Save Meet Suddha Images to publish)."
              : "Single full-size Image 1 layout (click Save Meet Suddha Images to publish)."}
          </p>
        </div>

        <div className="mx-auto max-w-[380px] rounded-3xl bg-[#F8F6F0] p-6">
          <MeetSuddhaCollage image1Url={activeUrl1} image2Url={activeUrl2} />
        </div>
      </div>
    </div>
  );
}
