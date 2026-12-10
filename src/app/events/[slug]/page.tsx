import { EventView } from "@/components/events/EventView";
import { getClientId } from "@/lib/accounts/session";
import { getEventBySlug } from "@/lib/events/store";
import { getLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event || !event.published) return { title: "Événement" };
  return {
    title: event.title,
    description: event.summary || event.title,
  };
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event || !event.published) notFound();
  const locale = await getLocale();
  const en = locale === "en";
  const accountId = await getClientId();
  const refundApplies = event.price > 0 && event.sessions.some((session) => session.minParticipants > 0);

  return (
    <main className="flex-1 bg-[var(--surface-pale)] text-black">
      <section className="mx-auto w-full max-w-[820px] px-5 py-12 sm:px-8 sm:py-16">
        {refundApplies ? (
          <div className="mb-10 rounded-2xl border border-black/10 bg-white px-5 py-4 text-[15px] leading-relaxed text-black/70">
            {en
              ? "Payment is by Interac e-Transfer. This date only runs if the minimum number of paid seats is reached. If it is not, everyone who paid is refunded in full."
              : "Le paiement se fait par virement Interac. Cette date n'a lieu que si le minimum de places payées est atteint. Sinon, chaque personne qui a payé est remboursée à 100 %."}
          </div>
        ) : null}
        <EventView event={event} accountId={accountId} locale={locale} />
      </section>
    </main>
  );
}
