import { FormationCard } from "@/components/formations/FormationBoard";
import { FormationGallery } from "@/components/formations/FormationGallery";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import { SiteFooter } from "@/components/SiteFooter";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { FORMATION_HERO } from "@/data/formation-gallery";
import { getClientId } from "@/lib/accounts/session";
import { todayInToronto } from "@/lib/events/format";
import { listPublishedFormations, toPublicFormation } from "@/lib/formations/store";
import { getLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";
import Image from "next/image";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Formations",
  description:
    "Apprenez comme nulle part ailleurs. Des ateliers en petit groupe, sur de vraies voitures, pour les amateurs comme pour les professionnels.",
};

export default async function FormationsPage({
  searchParams,
}: {
  searchParams: Promise<{ reserve?: string }>;
}) {
  const params = await searchParams;
  const locale = await getLocale();
  const en = locale === "en";
  const accountId = await getClientId();
  const today = todayInToronto();
  const formations = (await listPublishedFormations())
    .filter((formation) => formation.endDate >= today)
    .map((formation) => toPublicFormation(formation, accountId));
  const heroAlt = en ? FORMATION_HERO.altEn : FORMATION_HERO.alt;

  return (
    <>
      <main className="flex-1 bg-[var(--surface-pale)] text-black">
        {/* Full-bleed under the fixed header; next section overlaps the bottom. */}
        <section className="relative isolate -mt-14 h-[100svh] w-full overflow-hidden bg-black text-white sm:-mt-16">
          <Image
            src={FORMATION_HERO.src}
            alt={heroAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div aria-hidden className="absolute inset-0 bg-black/40" />
          <div
            data-reveal-stagger
            className="relative z-10 flex h-full flex-col items-center justify-center px-5 pb-16 pt-14 text-center sm:px-8 sm:pb-20 sm:pt-16"
          >
            <h1
              data-reveal-item
              className="max-w-[11em] text-[clamp(2.15rem,6.4vw,4.6rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance"
            >
              {en ? "Learn like nowhere else." : "Apprenez comme nulle part ailleurs."}
            </h1>
            <p data-reveal-item className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/80 sm:text-[18px]">
              {en
                ? "Small-group workshops, on real cars. Enthusiasts and professionals learn the craft with tools in hand."
                : "Des ateliers en petit groupe, sur de vraies voitures. Amateurs et professionnels apprennent le métier, outil en main."}
            </p>
            <div data-reveal-item className="mt-8">
              <BubbleButton href="#calendrier" variant="inverse">
                {en ? "See the dates" : "Voir les dates"}
              </BubbleButton>
            </div>
          </div>
        </section>

        <section
          id="calendrier"
          className="relative z-10 -mt-10 scroll-mt-24 rounded-t-[28px] bg-[var(--surface-pale)] px-5 pb-14 pt-12 sm:-mt-12 sm:rounded-t-[32px] sm:px-8 sm:pb-20 sm:pt-14 lg:px-10"
        >
          <div className="mx-auto w-full max-w-[1400px]">
          <div data-reveal className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[2rem] font-semibold tracking-[-0.04em] sm:text-[2.6rem]">
              {en ? "Upcoming training" : "Les formations à venir"}
            </h2>
            <BubbleButton href="/company/contact?topic=formations" variant="primary">
              {en ? "A question? Contact us" : "Une question ? Contactez-nous"}
            </BubbleButton>
          </div>

          {formations.length === 0 ? (
            <p className="mt-10 text-[16px] text-black/55">
              {en ? "No training is open right now." : "Aucune formation n'est ouverte pour le moment."}
            </p>
          ) : (
            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {formations.map((formation) => (
                <FormationCard
                  key={formation.id}
                  formation={formation}
                  locale={locale}
                  loggedIn={Boolean(accountId)}
                  startOpen={params.reserve === formation.id}
                />
              ))}
            </div>
          )}
          </div>
        </section>

        <FormationGallery locale={locale} />
      </main>
      <ContactCtaSection />
      <SiteFooter />
    </>
  );
}
