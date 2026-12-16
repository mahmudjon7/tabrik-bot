"use client";

import { Check, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/providers/LanguageProvider";
import { MOOD_LABELS, MUSIC_TRACKS } from "@/lib/musicTracks";
import { playFallbackChime } from "@/lib/chime";
import { cn } from "@/lib/cn";
import type { MusicTrack } from "@/lib/types";

export function TrackSelector({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { lang, t } = useLang();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audioRef.current = audio;
    const handleEnded = () => setPlaying(false);
    audio.addEventListener("ended", handleEnded);
    return () => {
      audio.pause();
      audio.src = "";
      audio.removeEventListener("ended", handleEnded);
      audioRef.current = null;
    };
  }, []);

  const toggle = async (track: MusicTrack) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (previewId === track.id) {
      if (playing) {
        audio.pause();
        setPlaying(false);
      } else {
        if (audio.currentTime < 1 || (audio.duration && audio.currentTime >= audio.duration - 1)) {
          audio.currentTime = Math.min(track.startAt, Math.max(0, (audio.duration || 60) - 6));
        }
        try {
          await audio.play();
          setPlaying(true);
        } catch {
          playFallbackChime();
          setPlaying(false);
        }
      }
      return;
    }
    onChange(track.id);
    setPreviewId(track.id);
    audio.src = track.src;
    audio.load();
    const onMeta = () => {
      audio.removeEventListener("loadedmetadata", onMeta);
      try {
        audio.currentTime = Math.min(track.startAt, Math.max(0, audio.duration - 6));
      } catch {
        /* ignore */
      }
    };
    audio.addEventListener("loadedmetadata", onMeta);
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
      playFallbackChime();
    }
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-champagne/25 bg-champagne/8 px-3 py-2">
        <div className="min-w-0">
          <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-champagne-deep">Tanlangan trek</p>
          <p className="mt-0.5 truncate text-[11.5px] font-semibold text-burgundy-deep">
            {MUSIC_TRACKS.find((track) => track.id === value)?.title ?? "—"}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-white/70 px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-burgundy/50">
          {MUSIC_TRACKS.length} ta
        </span>
      </div>

      <div className="thin-scroll max-h-[280px] space-y-1.5 overflow-y-auto pr-1">
        {MUSIC_TRACKS.map((track) => {
          const selected = value === track.id;
          const isPreviewing = previewId === track.id && playing;
          return (
            <div
              key={track.id}
              role="button"
              tabIndex={0}
              onClick={() => onChange(track.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onChange(track.id);
                }
              }}
              className={cn(
                "group flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition",
                selected
                  ? "border-champagne/60 bg-champagne/12 shadow-sm"
                  : "border-burgundy/8 bg-white/45 hover:border-champagne/35 hover:bg-white/70",
              )}
            >
              <span
                className={cn(
                  "grid h-5 w-5 shrink-0 place-items-center rounded-full border transition",
                  selected ? "border-champagne bg-champagne text-[#2b2115]" : "border-burgundy/15 text-transparent",
                )}
              >
                <Check size={11} strokeWidth={3} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold text-burgundy-deep">{track.title}</p>
                <p className="truncate text-[8.5px] text-burgundy/45">
                  {track.artist} · <span className="text-champagne-deep">{MOOD_LABELS[track.mood][lang]}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  void toggle(track);
                }}
                aria-label={isPreviewing ? t("create.trackPause") : t("create.trackPreview")}
                className={cn(
                  "grid h-7 w-7 shrink-0 place-items-center rounded-full border transition",
                  isPreviewing
                    ? "border-champagne bg-champagne text-[#2b2115]"
                    : "border-burgundy/12 bg-white text-burgundy/55 hover:border-champagne hover:text-champagne-deep",
                )}
              >
                {isPreviewing ? <Pause size={11} fill="currentColor" /> : <Play size={11} fill="currentColor" className="ml-0.5" />}
              </button>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[8.5px] leading-relaxed text-burgundy/35">
        {t("create.section.musicHint")}
      </p>
    </div>
  );
}
