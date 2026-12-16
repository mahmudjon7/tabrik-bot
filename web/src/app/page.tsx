import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/landing/Hero";
import { Catalog } from "@/components/landing/Catalog";
import { FeatureStrip, Features, FinalCta, FreeBanner, HowItWorks } from "@/components/landing/Sections";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Navbar />
      <main>
        <Hero />
        <FeatureStrip />
        <FreeBanner />
        <div className="mt-20">
          <Catalog />
        </div>
        <HowItWorks />
        <Features />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
