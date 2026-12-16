import type { Metadata } from "next";
import { Suspense } from "react";
import { GuestInviteShell } from "@/components/invite/GuestInviteShell";
import { Logo } from "@/components/ui/Logo";

export const metadata: Metadata = {
  title: "Taklifnoma",
  description:
    "Sizga yuborilgan raqamli taklifnoma. Musiqa, xarita, countdown va RSVP bilan — BlissDay.",
  robots: { index: false, follow: false },
};

export function InviteLoading() {
  return (
    <div className="relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#15100e] text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(197,160,89,0.16) 0%, transparent 60%)" }}
      />
      <div className="relative z-10 flex flex-col items-center gap-5">
        <Logo dark />
        <span className="relative grid h-12 w-12 place-items-center">
          <span className="absolute inset-0 animate-spin rounded-full border border-champagne/20 border-t-champagne/80" />
          <span className="h-1.5 w-1.5 rounded-full bg-champagne/80" />
        </span>
        <p className="text-[8.5px] font-semibold uppercase tracking-[0.3em] text-ivory/40">
          Yuklanmoqda… · Загрузка…
        </p>
      </div>
    </div>
  );
}

export default function InvitePage() {
  return (
    <Suspense fallback={<InviteLoading />}>
      <GuestInviteShell />
    </Suspense>
  );
}
