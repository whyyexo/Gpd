"use client";

import { INTERAC_EMAIL } from "@/lib/formations/interac";
import type { PublicEventSession } from "@/lib/events/types";
import { track } from "@/lib/helios/track";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Copy = {
  locale: "fr" | "en";
  loggedIn: boolean;
};

function formatRange(date: string, endDate: string, locale: "fr" | "en") {
  const start = new Date(`${date}T12:00:00`);
  const end = new Date(`${endDate}T12:00:00`);
  const fmt = new Intl.DateTimeFormat(locale === "en" ? "en-CA" : "fr-CA", {
    day: "numeric",
    month: "long",
  });
  if (date === endDate) return fmt.format(start);
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

export function EventBoard({
  eventId,
  price,
  sessions,
  copy,
}: {
  eventId: string;
  price: number;
  sessions: PublicEventSession[];
  copy: Copy;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const en = copy.locale === "en";

  async function reserve(sessionId: string) {
    setError("");
    setPendingId(sessionId);
    const response = await fetch("/api/events/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, sessionId }),
    });
    setPendingId(null);
    if (response.status === 401) {
      router.push(`/login?next=/events`);
      return;
    }
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    if (!response.ok) {
      setError(data?.error ?? (en ? "Could not reserve." : "Réservation impossible."));
      return;
    }
    track("event_signup", { eventId, sessionId });
    router.refresh();
  }

  return (
    <div className="mt-10 grid gap-4">
      {sessions.map((session) => {
        const missing = Math.max(0, session.minParticipants - session.paidCount);
        const mine = session.mine;
        const free = price <= 0;
        const full = session.spotsLeft === 0;
        const seats =
          session.spotsLeft == null
            ? en
              ? "No seat limit"
              : "Places non limitées"
            : en
              ? `${session.spotsLeft} seat${session.spotsLeft > 1 ? "s" : ""} left`
              : `${session.spotsLeft} place${session.spotsLeft > 1 ? "s" : ""} libre${session.spotsLeft > 1 ? "s" : ""}`;
        const launch =
          session.minParticipants > 0
            ? en
              ? `${session.paidCount} / ${session.minParticipants} paid to launch`
              : `${session.paidCount} / ${session.minParticipants} payés pour lancer`
            : en
              ? "No minimum"
              : "Pas de minimum";
        return (
          <article key={session.id} className="rounded-2xl bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium tracking-[0.08em] text-black/40 uppercase">
                  {en ? "Date" : "Date"}
                </p>
                <h3 className="mt-1 text-[1.35rem] font-semibold tracking-[-0.03em]">
                  {formatRange(session.date, session.endDate, copy.locale)}
                </h3>
                <p className="mt-1 text-[14px] text-black/50">
                  {launch}
                  {" · "}
                  {seats}
                </p>
              </div>
              <p className="text-[1.25rem] font-semibold tracking-[-0.03em]">
                {free
                  ? en
                    ? "Free"
                    : "Gratuit"
                  : price.toLocaleString(en ? "en-CA" : "fr-CA", {
                      style: "currency",
                      currency: "CAD",
                      maximumFractionDigits: 0,
                    })}
              </p>
            </div>

            {session.minParticipants > 0 ? (
              <p className="mt-4 rounded-xl bg-[var(--surface-pale)] px-4 py-3 text-[14px] leading-relaxed text-black/70">
                {missing > 0
                  ? en
                    ? `We need ${missing} more ${missing > 1 ? "people" : "person"} to run this event.`
                    : `Il nous manque ${missing} ${missing > 1 ? "personnes" : "personne"} pour lancer cet événement.`
                  : en
                    ? "The minimum is reached. This event is on."
                    : "Le minimum est atteint. Cette date est maintenue."}
              </p>
            ) : null}

            {mine ? (
              <div className="mt-4 text-[14px] leading-relaxed text-black/70">
                <p className="font-medium text-black">
                  {mine.status === "paid"
                    ? free
                      ? en
                        ? "Seat reserved."
                        : "Place réservée."
                      : en
                        ? "Payment received."
                        : "Paiement reçu."
                    : mine.status === "refunded"
                      ? en
                        ? "Refunded."
                        : "Remboursé."
                      : en
                        ? "Seat held. Send the Interac transfer."
                        : "Place retenue. Envoyez le virement Interac."}
                </p>
                {mine.status === "pending" && !free ? (
                  <p className="mt-2">
                    {en ? "Send" : "Envoyez"} {price} $ {en ? "by Interac e-Transfer to" : "par virement Interac à"}{" "}
                    <span className="font-medium text-black">{INTERAC_EMAIL}</span>
                    {". "}
                    {en ? "Message:" : "Message :"}{" "}
                    <span className="font-medium text-black">{mine.reference}</span>
                  </p>
                ) : null}
              </div>
            ) : (
              <button
                type="button"
                disabled={full || pendingId === session.id}
                onClick={() => void reserve(session.id)}
                className="mt-4 inline-flex h-10 items-center rounded-full bg-[var(--brand-red)] px-5 text-[13px] font-medium text-white disabled:opacity-45"
              >
                {full
                  ? en
                    ? "Full"
                    : "Complet"
                  : !copy.loggedIn
                    ? en
                      ? "Log in to reserve"
                      : "Se connecter pour réserver"
                    : free
                      ? en
                        ? "Reserve"
                        : "Réserver"
                      : en
                        ? "Reserve and pay by Interac"
                        : "Réserver et payer par Interac"}
              </button>
            )}
          </article>
        );
      })}
      {error ? <p className="text-[14px] text-[#9b1c1c]">{error}</p> : null}
    </div>
  );
}
