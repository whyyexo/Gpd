import { EventBoard } from "@/components/events/EventBoard";
import { toPublicEventSession } from "@/lib/events/store";
import type { SiteEvent } from "@/lib/events/types";

export function EventView({
  event,
  accountId,
  locale,
}: {
  event: SiteEvent;
  accountId: string | null;
  locale: "fr" | "en";
}) {
  const en = locale === "en";
  const summary = en ? event.summaryEn : event.summary;
  const hours = en && event.hoursEn ? event.hoursEn : event.hours;

  return (
    <article>
      {event.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={event.image} alt="" className="aspect-[16/9] w-full rounded-2xl object-cover" />
      ) : null}
      <h2 className="mt-6 text-[1.7rem] font-semibold tracking-[-0.035em]">
        {en ? event.titleEn : event.title}
      </h2>
      {summary ? (
        <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-black/60">{summary}</p>
      ) : null}
      <p className="mt-3 text-[14px] text-black/45">
        {[event.place, hours].filter(Boolean).join(" · ")}
      </p>
      <DetailList title={en ? "To take part" : "Pour participer"} items={event.requirements} />
      <DetailList title={en ? "What you get out of it" : "Avantages"} items={event.benefits} />
      <DetailList title={en ? "What you leave with" : "Ce que vous recevez"} items={event.receives} />
      <EventBoard
        eventId={event.id}
        price={event.price}
        sessions={event.sessions.map((session) => toPublicEventSession(session, accountId))}
        copy={{ locale, loggedIn: Boolean(accountId) }}
      />
    </article>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-6">
      <h3 className="text-[15px] font-semibold">{title}</h3>
      <ul className="mt-2 grid gap-1.5 text-[15px] leading-relaxed text-black/65">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span
              aria-hidden
              className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-red)]"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
