"use client";

import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { playFallbackChime } from "@/lib/chime";
import { getMusicVolume } from "@/lib/sfx";
import { cn } from "@/lib/cn";
import { useLang } from "@/components/providers/LanguageProvider";
import type { MusicTrack } from "@/lib/types";

function startOffset(track: MusicTrack) {
  return Number.isFinite(track.startAt) && track.startAt > 0 ? track.startAt : 0;
}

export function AudioPlayer({
  track,
  autoPlay = true,
  dark = false,
  accent = "#C5A059",
  className,
  compact = false,
}: {
  track: MusicTrack;
  autoPlay?: boolean;
  dark?: boolean;
  accent?: string;
  className?: string;
  compact?: boolean;
}) {
  const { t } = useLang();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intentRef = useRef(false);
  const fallbackTimer = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [progress, setProgress] = useState(0);

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimer.current) {
      window.clearTimeout(fallbackTimer.current);
      fallbackTimer.current = null;
    }
  }, []);

  const startFallback = useCallback(() => {
    playFallbackChime();
    setFallback(true);
    setPlaying(true);
    clearFallbackTimer();
    fallbackTimer.current = window.setTimeout(() => {
      setPlaying(false);
      setFallback(false);
    }, 3600);
  }, [clearFallbackTimer]);

  /** Jump to the emotional core (chorus / main melody) of the song. */
  const seekToCore = useCallback(
    (force = false) => {
      const audio = audioRef.current;
      if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
      const start = Math.min(startOffset(track), Math.max(0, audio.duration - 6));
      const nearStart = audio.currentTime < 1.2;
      const nearEnd = audio.duration > 0 && audio.currentTime >= audio.duration - 1;
      if (force || nearStart || nearEnd) {
        try {
          audio.currentTime = start;
        } catch {
          // Metadata not ready yet; onCanPlay will retry.
        }
      }
    },
    [track],
  );

  useEffect(() => {
    setProgress(0);
    setFailed(false);
    setFallback(false);
    const audio = audioRef.current;
    if (!audio) return;
    seekToCore(true);
    if (!intentRef.current) return;
    const timer = window.setTimeout(() => {
      audio.play().then(() => setPlaying(true)).catch(() => undefined);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [track.src, seekToCore]);

  useEffect(() => {
    if (!autoPlay) return;
    const audio = audioRef.current;
    if (!audio) return;
    let disposed = false;

    const attempt = () => {
      if (disposed || intentRef.current) return;
      seekToCore(true);
      audio
        .play()
        .then(() => {
          if (disposed) return;
          intentRef.current = true;
          setPlaying(true);
          cleanup();
        })
        .catch(() => undefined);
    };

    const gesture = () => {
      if (disposed) return;
      attempt();
    };

    const cleanup = () => {
      window.removeEventListener("pointerdown", gesture);
      window.removeEventListener("touchstart", gesture);
      window.removeEventListener("keydown", gesture);
    };

    const timer = window.setTimeout(attempt, 420);
    window.addEventListener("pointerdown", gesture, { passive: true });
    window.addEventListener("touchstart", gesture, { passive: true });
    window.addEventListener("keydown", gesture);

    return () => {
      disposed = true;
      window.clearTimeout(timer);
      cleanup();
    };
  }, [autoPlay, track.src, seekToCore]);

  useEffect(() => {
    return () => {
      clearFallbackTimer();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.src = "";
      }
    };
  }, [clearFallbackTimer]);

  // Gul pianinosi yoki mushak ovozi eshitilishi uchun qo'shiq bir oz pasayadi.
  useEffect(() => {
    let timer = 0;
    const duck = (event: Event) => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.volume = 0.16;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { audio.volume = getMusicVolume(); }, (event as CustomEvent<number>).detail);
    };
    // Balandlik sakramasdan, ohista o'zgaradi
    let ramp = 0;
    const follow = () => {
      window.clearInterval(ramp);
      ramp = window.setInterval(() => {
        const audio = audioRef.current;
        const gap = audio ? getMusicVolume() - audio.volume : 0;
        if (!audio || Math.abs(gap) < 0.02) { if (audio) audio.volume = getMusicVolume(); window.clearInterval(ramp); return; }
        audio.volume = Math.min(1, Math.max(0, audio.volume + gap * 0.12));
      }, 60);
    };
    if (audioRef.current) audioRef.current.volume = getMusicVolume();
    window.addEventListener("bliss:volume", follow);
    window.addEventListener("bliss:duck", duck);
    return () => {
      window.removeEventListener("bliss:duck", duck);
      window.removeEventListener("bliss:volume", follow);
      window.clearInterval(ramp);
      window.clearTimeout(timer);
    };
  }, []);

  const toggle = useCallback(async () => {
    clearFallbackTimer();
    const audio = audioRef.current;
    if (playing) {
      intentRef.current = false;
      audio?.pause();
      setPlaying(false);
      setFallback(false);
      return;
    }
    intentRef.current = true;
    if (failed || !audio) {
      startFallback();
      return;
    }
    seekToCore();
    try {
      await audio.play();
      setPlaying(true);
      setFallback(false);
    } catch {
      startFallback();
    }
  }, [clearFallbackTimer, failed, playing, seekToCore, startFallback]);

  const progressLength = 2 * Math.PI * 46;
  const stroke = progress > 0 ? progressLength * progress : 0;

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-full border px-2 py-2 shadow-glass backdrop-blur-2xl",
        dark ? "bg-black/35 text-ivory" : "bg-white/72 text-burgundy-deep",
        compact ? "pr-2.5" : "pr-4",
        className,
      )}
      style={{ borderColor: `${accent}55` }}
    >
      <div className={cn("relative shrink-0", compact ? "h-10 w-10" : "h-12 w-12")}>
        <svg viewBox="0 0 100 100" className="absolute -inset-0.5 h-[calc(100%+4px)] w-[calc(100%+4px)] -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill="none" stroke={dark ? "rgba(255,255,255,0.14)" : "rgba(74,28,36,0.12)"} strokeWidth="2" />
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray={`${stroke} ${progressLength}`}
            className="transition-[stroke-dasharray] duration-300"
          />
        </svg>
        <div className={cn("vinyl absolute inset-[3px] rounded-full", playing && !fallback && "vinyl-spinning")}>
          <span className="vinyl-label absolute inset-[36%] rounded-full opacity-90" />
          <span className="absolute inset-[47%] rounded-full bg-[#120d0a]/80" />
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t("common.musicOff") : t("common.musicOn")}
          className="absolute inset-0 grid place-items-center rounded-full text-white/95 transition hover:scale-[1.04] active:scale-95"
        >
          <span
            className="grid h-6 w-6 place-items-center rounded-full border border-white/30 bg-black/45 backdrop-blur-sm"
            style={{ boxShadow: `0 0 18px ${accent}55` }}
          >
            {playing ? <Pause size={11} fill="currentColor" /> : <Play size={11} fill="currentColor" className="ml-0.5" />}
          </span>
        </button>
      </div>

      <div className="min-w-0 flex-1">
        <p className={cn("text-[8px] font-semibold uppercase tracking-[0.3em]", dark ? "text-ivory/45" : "text-burgundy/40")}>
          {fallback ? "Web Audio" : t("invite.music")}
        </p>
        <p className={cn("truncate text-[0.72rem] font-semibold leading-tight", compact && "max-w-[118px]")}>
          {track.title}
        </p>
        {!compact && (
          <p className={cn("truncate text-[0.6rem] leading-tight", dark ? "text-ivory/50" : "text-burgundy/50")}>
            {failed ? t("common.musicOn") : track.artist}
          </p>
        )}
      </div>

      <audio
        ref={audioRef}
        src={track.src}
        preload="metadata"
        playsInline
        onLoadedMetadata={(event) => {
          const audio = event.currentTarget;
          const start = Math.min(startOffset(track), Math.max(0, audio.duration - 6));
          if (Number.isFinite(start) && audio.currentTime < 1.2) {
            try {
              audio.currentTime = start;
            } catch {
              // ignore
            }
          }
        }}
        onCanPlay={() => seekToCore()}
        onTimeUpdate={(event) => {
          const audio = event.currentTarget;
          if (audio.duration && Number.isFinite(audio.duration)) {
            const start = startOffset(track);
            const span = Math.max(1, audio.duration - start);
            setProgress(Math.min(1, Math.max(0, (audio.currentTime - start) / span)));
          }
        }}
        onEnded={() => {
          const audio = audioRef.current;
          if (!audio) return;
          try {
            audio.currentTime = startOffset(track);
          } catch {
            // ignore
          }
          void audio.play().catch(() => undefined);
        }}
        onPlay={() => setPlaying(true)}
        onError={() => {
          setFailed(true);
          setPlaying(false);
        }}
        className="hidden"
      />
    </div>
  );
}
