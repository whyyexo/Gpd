import Image from "next/image";
import Link from "next/link";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { formatEventRange, todayInToronto } from "@/lib/events/format";
import { listPublishedEvents } from "@/lib/events/store";
import { getLocale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/messages";

function CalendarIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 11h18" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export async function EventsSection() {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const today = todayInToronto();
  const events = (await listPublishedEvents()).filter((event) =>
    event.sessions.some((session) => session.endDate >= today),
  );
  if (events.length === 0) return null;

  return (
    <section className="px-3 pb-16 sm:px-5 sm:pb-24">
      <div className="mx-auto w-full max-w-[1400px]">
        <div
          data-reveal
          className="mb-8 flex flex-wrap items-center justify-between gap-3 sm:mb-10"
        >
          <h2 className="text-[1.55rem] font-semibold tracking-[-0.025em] text-black sm:text-[1.85rem]">
            {t("events.title")}
          </h2>
          <BubbleButton href="/events" variant="secondary">
            {t("events.all")}
          </BubbleButton>
        </div>

        <ul
          data-reveal-stagger
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4"
        >
          {events.map((event) => {
            const next =
              event.sessions.find((session) => session.endDate >= today) ?? event.sessions[0];
            const title = locale === "en" ? event.titleEn : event.title;
            const when = next ? formatEventRange(next.date, next.endDate, locale) : "";
            return (
              <li key={event.id} data-reveal-item>
                <Link
                  href={`/events/${event.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_8px_28px_rgba(0,0,0,0.08)] transition-transform duration-500 ease-out hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20"
                >
                  <div className="relative aspect-[16/10] overflow-visible">
                    <div className="absolute inset-0 overflow-hidden rounded-t-2xl">
                      {event.image ? (
                        <Image
                          src={event.image}
                          alt={title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="h-full bg-[#e4e4e7]" />
                      )}
                    </div>
                    <span
                      aria-hidden
                      className="absolute bottom-0 left-0 z-20 h-5 w-5 -translate-x-1/2 translate-y-1/2 rounded-full bg-[var(--surface-pale)]"
                    />
                    <span
                      aria-hidden
                      className="absolute right-0 bottom-0 z-20 h-5 w-5 translate-x-1/2 translate-y-1/2 rounded-full bg-[var(--surface-pale)]"
                    />
                    <span
                      aria-hidden
                      className="absolute right-5 bottom-0 left-5 z-10 translate-y-1/2 border-t border-dashed border-black/15"
                    />
                  </div>

                  <div className="flex flex-1 flex-col px-5 pt-6">
                    <h3 className="text-[1.1rem] font-semibold tracking-[-0.025em] text-black sm:text-[1.2rem]">
                      {title}
                    </h3>
                    <div className="mt-3 space-y-1.5 text-[13px] text-black/55">
                      {when ? (
                        <p className="flex items-center gap-2">
                          <CalendarIcon />
                          <span>{when}</span>
                        </p>
                      ) : null}
                      {event.place ? (
                        <p className="flex items-center gap-2">
                          <PinIcon />
                          <span>{event.place}</span>
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-black/8 px-5 py-4 text-[13px] font-semibold tracking-[-0.01em] text-black">
                    <span>
                      {event.price <= 0
                        ? locale === "en"
                          ? "Free"
                          : "Gratuit"
                        : `${event.price} $`}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      {t("events.reserve")}
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" />
                      </svg>
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
