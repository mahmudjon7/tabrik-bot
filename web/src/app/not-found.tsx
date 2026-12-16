import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { AmbientOrbs } from "@/components/ui/AmbientOrbs";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      <AmbientOrbs tone="warm" opacity={0.5} />
      <div className="relative z-10 flex flex-col items-center">
        <Logo />
        <p className="mt-8 font-script text-4xl text-champagne-deep">Sahifa topilmadi</p>
        <h1 className="serif-display mt-3 text-[4rem] font-medium leading-none text-burgundy-deep">404</h1>
        <p className="mt-4 max-w-sm text-sm text-burgundy/55">
          Kechirasiz, bu sahifa mavjud emas yoki ko&apos;chirilgan. Katalogga qaytib, o&apos;zingizga mos shablonni tanlang.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ivory transition hover:bg-burgundy-light"
        >
          <ArrowLeft size={14} />
          Bosh sahifa
        </Link>
        <span className="mt-6 inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.2em] text-burgundy/35">
          <Sparkles size={10} className="text-champagne" /> BlissDay · BaxtKuni
        </span>
      </div>
    </div>
  );
}
