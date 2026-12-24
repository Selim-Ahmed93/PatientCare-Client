import { CtaSection } from "@/components/sections/cta-section";
import { DepartmentsSection } from "@/components/sections/departments-section";
import { FeaturedDoctorsSection } from "@/components/sections/featured-doctors-section";
import { HeroSection } from "@/components/sections/hero-section";
import { HowItWorksSection } from "@/components/sections/how-it-works-section";
import { TrustSection } from "@/components/sections/trust-section";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <DepartmentsSection />
      <FeaturedDoctorsSection />
      <HowItWorksSection />
      <TrustSection />
      <CtaSection />
    </>
  );
}
