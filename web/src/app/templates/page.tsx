import type { Metadata } from "next";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Catalog } from "@/components/landing/Catalog";
import { FreeBanner } from "@/components/landing/Sections";

export const metadata: Metadata = {
  title: "Barcha shablonlar — 30 ta bepul taklifnoma",
  description:
    "BlissDay katalogi: to'y, nikoh, sevishganlar, tug'ilgan kun va bayramlar uchun 30 ta nafis raqamli taklifnoma. Barchasi mutlaqo bepul.",
};

export default function TemplatesPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Navbar />
      <main className="pb-4 pt-8">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col gap-3">
            <span className="text-[8.5px] font-bold uppercase tracking-[0.3em] text-champagne-deep">BlissDay · Catalog</span>
            <h1 className="serif-display max-w-3xl text-[2.7rem] font-medium leading-[0.98] text-burgundy-deep sm:text-[4rem]">
              30 ta shablon.
              <br />
              <span className="script-accent gold-text text-[0.78em]">Barchasi bepul.</span>
            </h1>
            <p className="max-w-xl text-[12.5px] leading-relaxed text-burgundy/55">
              Har bir dizayn alohida kayfiyat uchun. Ism va sanani kiriting — barcha kartalar jonlanadi.
              Sevimli shablonni tanlab, bir necha daqiqada taklifnomangizni tayyorlang.
            </p>
          </div>
        </div>
        <div className="mt-8">
          <Catalog compactHeader />
        </div>
        <FreeBanner />
      </main>
      <Footer />
    </div>
  );
}
