import { cn } from "@/lib/cn";

export function Logo({
  compact = false,
  dark = false,
  className,
}: {
  compact?: boolean;
  dark?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative grid h-10 w-10 shrink-0 place-items-center rounded-full border",
          dark ? "border-champagne/45 bg-white/10" : "border-champagne/50 bg-white/70",
        )}
      >
        <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
          <circle cx="20" cy="20" r="18.2" fill="none" stroke="rgba(197,160,89,.55)" strokeWidth="0.7" />
          <circle cx="20" cy="20" r="15" fill="none" stroke="rgba(197,160,89,.28)" strokeWidth="0.5" strokeDasharray="1 3" />
          <text
            x="20"
            y="27.2"
            textAnchor="middle"
            fontFamily="'Cormorant Garamond', Georgia, serif"
            fontSize="20"
            fontWeight="500"
            fill={dark ? "#E9D6A9" : "#4A1C24"}
            letterSpacing="0.5"
          >
            B
          </text>
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-champagne shadow-gold" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "serif-display text-[1.35rem] font-semibold tracking-[0.02em]",
              dark ? "text-ivory" : "text-burgundy-deep",
            )}
          >
            BlissDay
          </span>
          <span
            className={cn(
              "mt-1 hidden text-[8.5px] font-medium uppercase tracking-[0.24em] sm:block",
              dark ? "text-ivory/50" : "text-burgundy/45",
            )}
          >
            BaxtKuni
          </span>
        </span>
      )}
    </span>
  );
}
