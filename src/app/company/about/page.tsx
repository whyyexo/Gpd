import { AboutClientsCount } from "@/components/company/AboutClientsCount";
import { AboutParallaxHero } from "@/components/company/AboutParallaxHero";
import { AboutRatingStars } from "@/components/company/AboutRatingStars";
import { AboutYearsCount } from "@/components/company/AboutYearsCount";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import { SiteFooter } from "@/components/SiteFooter";
import { LogoCloud } from "@/components/ui/logo-cloud-2";
import { getLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Passiondynamik — esthétique, protection et personnalisation automobile à Saint-Hyacinthe depuis 2014.",
};

export default async function AboutPage() {
  const locale = await getLocale();
  const en = locale === "en";

  return (
    <>
      <main className="flex-1 bg-[var(--surface-pale)] text-black">
        <AboutParallaxHero
          title={en ? "More than a shop." : "Plus qu’un atelier."}
          titleLine2={
            en
              ? "The reference in auto aesthetics."
              : "La référence de l’esthétique auto."
          }
          ctaLabel={en ? "Work with us" : "Travailler avec nous"}
          ctaHref="/company/careers"
          imageSrc="/company/hero-about.jpg"
          imageAlt="Passiondynamik"
          tone="soft"
        />

        <section className="relative z-10 -mt-10 rounded-t-[28px] bg-[var(--surface-pale)] px-5 pt-14 pb-6 sm:-mt-12 sm:rounded-t-[32px] sm:px-8 sm:pt-16 lg:px-10">
          <div className="mx-auto w-full max-w-[1400px]">
            <div data-reveal className="mx-auto max-w-3xl">
              <h2 className="mb-8 text-center text-[clamp(1.15rem,2.5vw,1.5rem)] font-medium tracking-tight text-black/45">
                {en ? (
                  <>
                    Brands we{" "}
                    <span className="font-semibold text-black">work with</span>{" "}
                    every day.
                  </>
                ) : (
                  <>
                    Les marques avec qui on{" "}
                    <span className="font-semibold text-black">travaille</span>{" "}
                    au quotidien.
                  </>
                )}
              </h2>
              <LogoCloud />
            </div>
          </div>
        </section>

        <AboutClientsCount
          value={10_000}
          label={
            en
              ? "clients served since day one"
              : "clients servis depuis le début"
          }
        />

        <AboutRatingStars
          label={en ? "5 stars verified rating" : "5 étoiles note vérifiée"}
          badgeLabel={en ? "Google Reviews" : "Avis Google"}
        />

        <AboutYearsCount
          value={12}
          label={en ? "years of experience" : "ans d’expérience"}
        />
      </main>
      <ContactCtaSection />
      <SiteFooter />
    </>
  );
}
