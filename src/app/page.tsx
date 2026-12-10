import { BrandsSection } from "@/components/home/BrandsSection";
import { FormationsBanner } from "@/components/home/FormationsBanner";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import { EventsSection } from "@/components/home/EventsSection";
import { HeroSection } from "@/components/home/HeroSection";
import { PartnersSection } from "@/components/home/PartnersSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { WorksSection } from "@/components/home/WorksSection";
import { SiteFooter } from "@/components/SiteFooter";

export default function Home() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <FormationsBanner />
      <PartnersSection />
      <div className="relative z-10 -mt-10 rounded-t-[28px] bg-[var(--surface-pale)] text-black sm:-mt-12 sm:rounded-t-[32px]">
        <BrandsSection />
        <WorksSection />
        <EventsSection />
      </div>
      <ContactCtaSection />
      <SiteFooter />
    </>
  );
}
