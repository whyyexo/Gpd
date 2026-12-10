import { CareerApplyForm } from "@/components/company/CareerApplyForm";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import { SiteFooter } from "@/components/SiteFooter";
import { getCareerJob } from "@/lib/careers/store";
import { getLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const job = await getCareerJob(id);
  if (!job || !job.published) return { title: "Poste" };
  return {
    title: job.title,
    description: job.summary || job.title,
  };
}

export default async function CareerJobPage({ params }: Props) {
  const locale = await getLocale();
  const en = locale === "en";
  const { id } = await params;
  const job = await getCareerJob(id);
  if (!job || !job.published) notFound();

  const benefits = en ? job.benefitsEn : job.benefits;
  const requirements = en ? job.requirementsEn : job.requirements;
  const title = en ? job.titleEn : job.title;
  const summary = en ? job.summaryEn : job.summary;
  const type = en ? job.typeEn : job.type;
  const domain = en ? job.domainEn : job.domain;

  return (
    <>
      <main className="flex-1 bg-[var(--surface-pale)] text-black">
        <section className="relative isolate -mt-14 h-[60svh] min-h-[320px] w-full overflow-hidden bg-black text-white sm:-mt-16">
          <Image
            src="/company/hero-careers.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div aria-hidden className="absolute inset-0 bg-black/45" />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/20"
          />

          <div className="relative z-10 flex h-full flex-col justify-end px-5 pb-8 pt-20 sm:px-8 sm:pb-10 lg:px-10">
            <div className="mx-auto w-full max-w-[1100px]">
              <Link
                href="/company/careers#postes"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-1.5 text-[12px] font-medium text-white/90 backdrop-blur-sm transition-colors hover:bg-white/18"
              >
                <span aria-hidden>←</span>
                {en ? "Back to openings" : "Retour aux postes"}
              </Link>

              <h1 className="mt-6 max-w-3xl text-[clamp(1.85rem,5vw,3.2rem)] font-semibold tracking-[-0.04em] leading-[1.05] text-balance">
                {title}
              </h1>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-full bg-white/14 px-3 py-1 text-[12px] font-medium text-white/90 backdrop-blur-sm">
                  {type}
                </span>
                <span className="inline-flex items-center rounded-full bg-white/14 px-3 py-1 text-[12px] font-medium text-white/90 backdrop-blur-sm">
                  {domain}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
          <div className="mx-auto w-full max-w-[1100px]">
            {summary ? (
              <p
                data-reveal
                className="max-w-2xl text-[16px] leading-relaxed text-black/60 sm:text-[17px]"
              >
                {summary}
              </p>
            ) : null}

            <div className="mt-12 grid gap-12 sm:mt-14 lg:grid-cols-2 lg:gap-16">
              {benefits.length > 0 ? (
                <div data-reveal>
                  <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-black/40">
                    {en ? "What we offer" : "Ce qu’on offre"}
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {benefits.map((item) => (
                      <li
                        key={item}
                        className="flex gap-2.5 text-[15px] leading-snug text-black/65"
                      >
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-black"
                          aria-hidden
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {requirements.length > 0 ? (
                <div data-reveal>
                  <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-black/40">
                    {en ? "Profile" : "Profil recherché"}
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {requirements.map((item) => (
                      <li
                        key={item}
                        className="flex gap-2.5 text-[15px] leading-snug text-black/65"
                      >
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-black/35"
                          aria-hidden
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <section
          id="candidature"
          className="scroll-mt-24 border-t border-black/8 px-5 py-12 sm:px-8 sm:py-16 lg:px-10"
        >
          <div className="mx-auto w-full max-w-[1100px]">
            <CareerApplyForm
              jobId={job.id}
              jobTitle={title}
              locale={en ? "en" : "fr"}
            />
          </div>
        </section>
      </main>
      <ContactCtaSection />
      <SiteFooter />
    </>
  );
}
