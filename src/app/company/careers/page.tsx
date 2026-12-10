import { AboutParallaxHero } from "@/components/company/AboutParallaxHero";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import { SiteFooter } from "@/components/SiteFooter";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { ensureTintJobSeed, listPublishedCareerJobs } from "@/lib/careers/store";
import { getLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Carrières",
  description:
    "Rejoins Passiondynamik à Saint-Hyacinthe — atelier d’esthétique automobile, formations et événements.",
};

export default async function CareersPage() {
  const locale = await getLocale();
  const en = locale === "en";
  await ensureTintJobSeed();
  const openings = await listPublishedCareerJobs();

  return (
    <>
      <main className="flex-1 bg-[var(--surface-pale)] text-black">
        <AboutParallaxHero
          title={en ? "Turn your passion" : "Transforme ta passion"}
          titleLine2={en ? "into craft." : "en savoir-faire."}
          ctaLabel={en ? "See openings" : "Voir les postes"}
          ctaHref="#postes"
          imageSrc="/company/hero-careers.jpg"
          imageAlt={en ? "Passiondynamik shop" : "Atelier Passiondynamik"}
        />

        <section className="relative z-10 -mt-10 rounded-t-[28px] bg-[var(--surface-pale)] px-5 pt-14 pb-6 sm:-mt-12 sm:rounded-t-[32px] sm:px-8 sm:pt-16 lg:px-10">
          <div className="mx-auto w-full max-w-[1400px]">
            <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-2 lg:gap-14">
              <div data-reveal className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-black/5 sm:aspect-[3/4]">
                <Image
                  src="/company/careers-team.jpg"
                  alt={en ? "Passiondynamik team" : "Équipe Passiondynamik"}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 520px"
                />
              </div>
              <div>
                <div data-reveal>
                  <h2 className="text-[clamp(1.75rem,4vw,2.6rem)] font-semibold tracking-[-0.04em] leading-[1.05]">
                    {en
                      ? "More than a garage. A Québec reference."
                      : "Plus qu’un garage. Une référence au Québec."}
                  </h2>
                </div>
                <div data-reveal className="mt-6 space-y-4 text-[16px] leading-relaxed text-black/60 sm:text-[17px]">
                  <p>
                    {en
                      ? "Here, we don’t do things halfway. From custom PPF to paint correction, every vehicle through our doors gets the same level of obsession."
                      : "Ici, on ne fait pas les choses à moitié. Du PPF sur mesure à la correction de peinture, chaque véhicule qui passe nos portes reçoit le même niveau d’obsession."}
                  </p>
                  <p>
                    {en
                      ? "We’re looking for people with detail in their blood, who care about work done right, and who want to grow in a shop equipped at the cutting edge."
                      : "On cherche des gens qui ont le souci du détail dans le sang, qui aiment le travail bien fait et qui veulent évoluer dans un environnement équipé à la fine pointe."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
          <div className="mx-auto w-full max-w-[1400px]">
            <div data-reveal className="mx-auto max-w-3xl text-center">
              <h2 className="text-[clamp(1.75rem,4vw,2.6rem)] font-semibold tracking-[-0.04em] leading-[1.05]">
                {en
                  ? "The team spirit that follows everywhere."
                  : "L’esprit d’équipe qui suit partout."}
              </h2>
              <p className="mt-5 text-[16px] leading-relaxed text-black/60 sm:text-[17px]">
                {en
                  ? "Outings, car events, trips, and good times together."
                  : "Sorties, événements automobiles, voyages et bons moments ensemble."}
              </p>
              <p className="mt-4 text-[16px] leading-relaxed text-black/60 sm:text-[17px]">
                {en
                  ? "We’re looking for someone who wants to dig into the craft — and also join the vibe and the bonds we build over time."
                  : "On cherche quelqu’un qui veut s’impliquer dans le métier, mais aussi embarquer dans l’ambiance et les liens qu’on crée au fil du temps."}
              </p>
            </div>

            <div className="mt-12 grid gap-3 sm:mt-14 sm:gap-4 md:grid-cols-12 md:grid-rows-2">
              <div
                data-reveal
                className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-black/5 md:col-span-7 md:row-span-2 md:aspect-auto md:min-h-[520px]"
              >
                <Image
                  src="/company/hero-about.jpg"
                  alt={en ? "Car events with the team" : "Événements auto avec l’équipe"}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 58vw"
                />
              </div>
              <div
                data-reveal
                className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-black/5 md:col-span-5 md:aspect-auto md:min-h-[250px]"
              >
                <Image
                  src="/company/careers-spirit-1.jpg"
                  alt={en ? "Team moments" : "Moments d’équipe"}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 42vw"
                />
              </div>
              <div
                data-reveal
                className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-black/5 md:col-span-5 md:aspect-auto md:min-h-[250px]"
              >
                <Image
                  src="/company/careers-spirit-2.jpg"
                  alt={en ? "Team at events" : "Équipe en événement"}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 42vw"
                />
              </div>
            </div>
          </div>
        </section>

        <section
          id="postes"
          className="scroll-mt-24 px-5 pb-16 pt-4 sm:px-8 sm:pb-24 lg:px-10"
        >
          <div className="mx-auto w-full max-w-[1400px]">
            <div data-reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-[clamp(1.85rem,4vw,2.8rem)] font-semibold tracking-[-0.04em]">
                  {en ? "Open roles" : "Postes ouverts"}
                </h2>
                <p className="mt-2 text-[15px] text-black/50">
                  {openings.length === 0
                    ? en
                      ? "Nothing open right now."
                      : "Rien d’ouvert pour le moment."
                    : en
                      ? `${openings.length} opening${openings.length > 1 ? "s" : ""}`
                      : `${openings.length} poste${openings.length > 1 ? "s" : ""} disponible${openings.length > 1 ? "s" : ""}`}
                </p>
              </div>
            </div>

            {openings.length === 0 ? (
              <div
                data-reveal
                className="rounded-2xl border border-dashed border-black/12 bg-white/60 px-6 py-16 text-center sm:py-20"
              >
                <p className="text-[1.15rem] font-semibold tracking-[-0.02em]">
                  {en ? "No openings right now." : "Aucun poste ouvert pour le moment."}
                </p>
                <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-black/50">
                  {en
                    ? "Write us anyway if you want to be considered later."
                    : "Écris-nous quand même si tu veux qu’on te garde en tête."}
                </p>
                <div className="mt-7 flex justify-center">
                  <BubbleButton href="/company/contact?topic=autre" variant="secondary">
                    {en ? "Write to us" : "Nous écrire"}
                  </BubbleButton>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-black/8 border-y border-black/8">
                {openings.map((job) => (
                  <li key={job.id} data-reveal>
                    <Link
                      href={`/company/careers/${job.id}`}
                      className="block py-6 transition-opacity hover:opacity-70 sm:py-7"
                    >
                      <h3 className="text-[1.15rem] font-semibold tracking-[-0.02em] sm:text-[1.25rem]">
                        {en ? job.titleEn : job.title}
                      </h3>
                      {(en ? job.summaryEn : job.summary) ? (
                        <p className="mt-2 line-clamp-2 max-w-2xl text-[14px] leading-relaxed text-black/55">
                          {en ? job.summaryEn : job.summary}
                        </p>
                      ) : null}
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="inline-flex items-center rounded-full bg-black/[0.06] px-3 py-1 text-[12px] font-medium text-black/70">
                          {en ? job.typeEn : job.type}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-black/[0.06] px-3 py-1 text-[12px] font-medium text-black/70">
                          {en ? job.domainEn : job.domain}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
      <ContactCtaSection />
      <SiteFooter />
    </>
  );
}
