import { Benefits } from "@/components/features/landing/Benefits";
import { FinalCta } from "@/components/features/landing/FinalCta";
import { Footer } from "@/components/features/landing/Footer";
import { Header } from "@/components/features/landing/Header";
import { Hero } from "@/components/features/landing/Hero";
import { HowItWorks } from "@/components/features/landing/HowItWorks";

export default function LandingPage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <HowItWorks />
        <Benefits />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
