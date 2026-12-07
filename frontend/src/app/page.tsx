import { Features } from "@/components/landing/Features";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { SiteFooter } from "@/components/landing/SiteFooter";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Features />
      <HowItWorks />
      <SiteFooter />
    </main>
  );
}
