"use client";

import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Link2,
  Loader2,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useRef, useState } from "react";
import { useLang } from "@/components/providers/LanguageProvider";
import { authHeaders } from "@/lib/server";
import { sanitizePhoto } from "@/lib/share";
import { cn } from "@/lib/cn";

const MAX_PHOTOS = 12;
const MAX_BYTES = 6 * 1024 * 1024;
const ACCEPTED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export function PhotoManager({
  photos,
  coverPhoto,
  templateCover,
  onPhotos,
  onCover,
}: {
  photos: string[];
  coverPhoto?: string;
  templateCover?: string;
  onPhotos: (photos: string[]) => void;
  onCover: (cover?: string) => void;
}) {
  const { t } = useLang();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState("");

  const cover = coverPhoto ?? templateCover;
  const remaining = MAX_PHOTOS - photos.length;

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (remaining <= 0) {
      setError(t("create.photos.full"));
      return;
    }

    const chosen = Array.from(files).slice(0, remaining);
    const accepted: File[] = [];
    for (const file of chosen) {
      if (!ACCEPTED.has(file.type)) {
        setError(t("create.photos.invalid"));
        continue;
      }
      if (file.size > MAX_BYTES) {
        setError(t("create.photos.tooLarge"));
        continue;
      }
      accepted.push(file);
    }
    if (accepted.length === 0) return;

    setUploading(true);
    setError(null);
    const uploaded: string[] = [];
    for (const file of accepted) {
      try {
        const body = new FormData();
        body.append("file", file);
        const response = await fetch("/api/upload", { method: "POST", headers: authHeaders(), body });
        const json = (await response.json()) as { url?: string };
        if (!response.ok || !json.url) throw new Error("upload failed");
        uploaded.push(json.url);
      } catch {
        setError(t("create.photos.error"));
      }
    }
    setUploading(false);

    if (uploaded.length > 0) {
      const next = [...photos, ...uploaded].slice(0, MAX_PHOTOS);
      onPhotos(next);
      if (!coverPhoto) onCover(uploaded[0]);
    }
  };

  const addUrl = () => {
    const value = urlInput.trim();
    const safe = sanitizePhoto(value);
    if (!safe) {
      setError(t("create.photos.badUrl"));
      return;
    }
    if (remaining <= 0) {
      setError(t("create.photos.full"));
      return;
    }
    setError(null);
    const next = [...photos, safe];
    onPhotos(next);
    if (!coverPhoto) onCover(safe);
    setUrlInput("");
  };

  const remove = (index: number) => {
    const removed = photos[index];
    const next = photos.filter((_, position) => position !== index);
    onPhotos(next);
    if (removed && removed === coverPhoto) {
      onCover(next[0]);
    }
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    [next[index], next[target]] = [next[target], next[index]];
    onPhotos(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading || remaining <= 0}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border border-champagne/45 bg-champagne/10 px-3 py-2 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-champagne-deep transition hover:bg-champagne/16",
            (uploading || remaining <= 0) && "cursor-not-allowed opacity-55",
          )}
        >
          {uploading ? <Loader2 size={13} className="animate-spin" /> : <UploadCloud size={13} />}
          {uploading ? t("create.photos.uploading") : t("create.photos.upload")}
        </button>

        <span className="inline-flex items-center gap-1 text-[8.5px] text-burgundy/35">
          <ImagePlus size={11} />
          {photos.length} / {MAX_PHOTOS}
        </span>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="hidden"
          onChange={(event) => {
            void upload(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      <div className="flex items-center gap-1.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-champagne/30 bg-white/60 text-champagne-deep">
          <Link2 size={12} />
        </span>
        <input
          className="field flex-1 px-2.5 py-1.5 text-[10.5px]"
          value={urlInput}
          onChange={(event) => setUrlInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addUrl();
            }
          }}
          placeholder="https://... / /images/..."
          aria-label={t("create.photos.url")}
          maxLength={1200}
        />
        <button
          type="button"
          onClick={addUrl}
          className="shrink-0 rounded-lg border border-burgundy/12 bg-white/70 px-2.5 py-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-burgundy/60 transition hover:bg-white"
        >
          {t("create.photos.add")}
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-[#C0392B]/25 bg-[#C0392B]/8 px-2.5 py-1.5 text-[9px] text-[#C0392B]/80">
          {error}
        </p>
      )}

      {photos.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-champagne/45 bg-white/40 px-4 py-5 text-center">
          <ImagePlus size={18} className="text-champagne-deep/60" />
          <p className="text-[9.5px] text-burgundy/45">{t("create.photos.empty")}</p>
          <p className="text-[8px] text-burgundy/30">{t("create.photos.hint")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {photos.map((src, index) => {
            const isCover = cover === src;
            return (
              <div
                key={`${src}-${index}`}
                className={cn(
                  "group relative aspect-[4/5] overflow-hidden rounded-xl border bg-burgundy/5",
                  isCover ? "border-champagne ring-2 ring-champagne/30" : "border-burgundy/10",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />

                {isCover && (
                  <span className="absolute left-1 top-1 inline-flex items-center gap-0.5 rounded-full bg-burgundy/80 px-1.5 py-0.5 text-[6.5px] font-bold uppercase tracking-[0.08em] text-champagne-light backdrop-blur-md">
                    <Star size={7} fill="currentColor" />
                    {t("create.photos.coverBadge")}
                  </span>
                )}

                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-0.5 bg-gradient-to-t from-black/70 to-transparent px-1 pb-1 pt-3">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label="Move earlier"
                    className="grid h-5 w-5 place-items-center rounded-full bg-white/20 text-white backdrop-blur-sm transition hover:bg-white/35 disabled:opacity-25"
                  >
                    <ArrowLeft size={10} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onCover(isCover ? undefined : src)}
                    aria-label={t("create.photos.cover")}
                    className={cn(
                      "grid h-5 w-5 place-items-center rounded-full backdrop-blur-sm transition",
                      isCover ? "bg-champagne text-burgundy-deep" : "bg-white/20 text-white hover:bg-white/35",
                    )}
                  >
                    <Star size={10} fill={isCover ? "currentColor" : "none"} />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === photos.length - 1}
                    aria-label="Move later"
                    className="grid h-5 w-5 place-items-center rounded-full bg-white/20 text-white backdrop-blur-sm transition hover:bg-white/35 disabled:opacity-25"
                  >
                    <ArrowRight size={10} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={t("create.photos.remove")}
                  className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-[#C0392B]"
                >
                  <Trash2 size={10} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-[8px] leading-relaxed text-burgundy/35">
        {photos.length > 0 ? t("create.photos.coverHint") : t("create.photos.hint")}
      </p>
    </div>
  );
}
