import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import { SiteFooter } from "@/components/SiteFooter";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { formatEventRange, todayInToronto } from "@/lib/events/format";
import { listPublishedEvents } from "@/lib/events/store";
import { getLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Événements",
  description: "Événements Passiondynamik à Saint-Hyacinthe.",
};

export default async function EventsPage() {
  const locale = await getLocale();
  const en = locale === "en";
  const today = todayInToronto();
  const events = (await listPublishedEvents()).filter((event) =>
    event.sessions.some((session) => session.endDate >= today),
  );
  const heroImage = events.find((e) => e.image?.trim())?.image?.trim() || "/hero.jpg";

  return (
    <>
      <main className="flex-1 bg-[var(--surface-pale)] text-black">
        <section className="relative isolate -mt-14 h-[100svh] w-full overflow-hidden bg-black text-white sm:-mt-16">
          <Image
            src={heroImage}
            alt=""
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
              className="max-w-[12em] text-[clamp(2.15rem,6.4vw,4.6rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance"
            >
              {en ? "Meet us off the shop floor." : "On se voit hors de l’atelier."}
            </h1>
            <p
              data-reveal-item
              className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/80 sm:text-[18px]"
            >
              {en
                ? "Cars & coffee, launches and nights with the community. Dates land here when they’re ready."
                : "Cars & coffee, lancements et soirées avec la communauté. Les dates apparaissent ici quand elles sont prêtes."}
            </p>
            <div data-reveal-item className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <BubbleButton href="#calendrier" variant="inverse">
                {en ? "See the dates" : "Voir les dates"}
              </BubbleButton>
              <BubbleButton href="/company/contact?topic=evenement" variant="onDark">
                {en ? "Propose an event" : "Nous proposer un événement"}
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
                {en ? "Upcoming events" : "Les événements à venir"}
              </h2>
              <BubbleButton href="/company/contact?topic=evenement" variant="primary">
                {en ? "Propose an event" : "Nous proposer un événement"}
              </BubbleButton>
            </div>

            {events.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-dashed border-black/12 bg-white/60 px-6 py-16 text-center sm:py-20">
                <p className="text-[1.15rem] font-semibold tracking-[-0.02em] text-black">
                  {en ? "Nothing scheduled yet." : "Rien de prévu pour le moment."}
                </p>
                <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-black/50">
                  {en
                    ? "We’re lining up the next dates. Check back soon, or propose something."
                    : "On prépare les prochaines dates. Revenez bientôt, ou proposez-nous quelque chose."}
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
                  <BubbleButton href="/formations" variant="secondary">
                    {en ? "See training" : "Voir les formations"}
                  </BubbleButton>
                  <BubbleButton href="/company/contact?topic=evenement" variant="primary">
                    {en ? "Propose an event" : "Nous proposer un événement"}
                  </BubbleButton>
                </div>
              </div>
            ) : (
              <ul className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {events.map((event) => {
                  const next =
                    event.sessions.find((session) => session.endDate >= today) ??
                    event.sessions[0];
                  const when = next
                    ? formatEventRange(next.date, next.endDate, locale)
                    : en
                      ? "Date to come"
                      : "Date à venir";
                  return (
                    <li key={event.id}>
                      <Link
                        href={`/events/${event.slug}`}
                        className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#e4e4e7]">
                          {event.image ? (
                            <Image
                              src={event.image}
                              alt=""
                              fill
                              sizes="(max-width: 768px) 100vw, 33vw"
                              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : null}
                        </div>
                        <div className="flex flex-1 flex-col px-5 py-5">
                          <h3 className="text-[1.2rem] font-semibold tracking-[-0.03em]">
                            {en ? event.titleEn : event.title}
                          </h3>
                          <p className="mt-2 text-[14px] text-black/55">
                            {when}
                            {event.place ? ` · ${event.place}` : ""}
                          </p>
                          <p className="mt-auto pt-4 text-[14px] font-medium">
                            {event.price <= 0
                              ? en
                                ? "Free"
                                : "Gratuit"
                              : `${event.price} $`}
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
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
