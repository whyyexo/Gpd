"use client";

import { FormationReserve } from "@/components/formations/FormationReserve";
import { BubbleButton } from "@/components/ui/BubbleButton";
import type { PublicFormation } from "@/lib/formations/types";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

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

export function FormationCard({
  formation,
  locale,
  loggedIn,
  startOpen = false,
}: {
  formation: PublicFormation;
  locale: "fr" | "en";
  loggedIn: boolean;
  startOpen?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen);
  const close = useCallback(
    (refresh?: boolean) => {
      setOpen(false);
      if (refresh) router.refresh();
    },
    [router],
  );
  const en = locale === "en";
  const missing = Math.max(0, formation.minParticipants - formation.paidCount);
  const mine = formation.mine;
  const free = formation.price <= 0;
  const full = formation.spotsLeft === 0;
  const goal = formation.minParticipants > 0 ? formation.minParticipants : formation.capacity;
  const progress =
    goal && goal > 0 ? Math.min(100, Math.round((formation.paidCount / goal) * 100)) : 0;
  const title = en ? formation.titleEn : formation.title;
  const summary = en ? formation.summaryEn : formation.summary;
  const hours = en ? formation.hoursEn : formation.hours;
  const dayLabel =
    formation.dayCount <= 1
      ? en
        ? "1 day"
        : "1 jour"
      : en
        ? `${formation.dayCount} days`
        : `${formation.dayCount} jours`;

  const buttonLabel = mine
    ? mine.status === "pending"
      ? en
        ? "See the request"
        : "Voir la demande"
      : mine.status === "paid"
        ? en
          ? "Seat confirmed"
          : "Place confirmée"
        : en
          ? "Seat reserved"
          : "Place réservée"
    : full
      ? en
        ? "Full"
        : "Complet"
      : en
        ? "Reserve"
        : "Réserver";

  return (
    <article id={`formation-${formation.id}`} className="flex h-full flex-col overflow-hidden rounded-3xl bg-white">
      <div className="relative aspect-[16/10] bg-black">
        {formation.image ? (
          <Image
            src={formation.image}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#2a2a2a,black_70%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
          <p className="text-[1.15rem] font-semibold tracking-[-0.03em] text-white">
            {formatRange(formation.date, formation.endDate, locale)}
          </p>
          <span className="rounded-full bg-white/15 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-sm">
            {dayLabel}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h2 className="text-[1.25rem] font-semibold tracking-[-0.03em]">{title}</h2>
        {summary ? (
          <p className="mt-2 text-[14px] leading-relaxed text-black/60">{summary}</p>
        ) : null}
        <p className="mt-3 text-[13px] text-black/45">
          {[formation.place, hours].filter(Boolean).join(" · ")}
        </p>

        {formation.benefits.length > 0 ? (
          <ul className="mt-4 grid gap-1.5 text-[14px] leading-snug text-black/70">
            {formation.benefits.slice(0, 3).map((item) => (
              <li key={item} className="flex gap-2">
                <span
                  aria-hidden
                  className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-red)]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-5">
          <div className="mb-2 flex items-baseline justify-between gap-3 text-[13px] text-black/55">
            <span>
              {formation.minParticipants > 0
                ? en
                  ? `${formation.paidCount} / ${formation.minParticipants} paid to launch`
                  : `${formation.paidCount} / ${formation.minParticipants} payés pour lancer`
                : en
                  ? `${formation.paidCount} paid`
                  : `${formation.paidCount} payé${formation.paidCount > 1 ? "s" : ""}`}
            </span>
            <span>
              {formation.spotsLeft == null
                ? en
                  ? "Open seats"
                  : "Places ouvertes"
                : en
                  ? `${formation.spotsLeft} left`
                  : `${formation.spotsLeft} restante${formation.spotsLeft > 1 ? "s" : ""}`}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-black/10">
            <div
              className="h-full rounded-full bg-[var(--brand-red)]"
              style={{ width: `${goal ? progress : 0}%` }}
            />
          </div>
          {formation.minParticipants > 0 ? (
            <p className="mt-2 text-[13px] text-black/50">
              {missing > 0
                ? en
                  ? `${missing} more ${missing > 1 ? "people" : "person"} to run it.`
                  : `Encore ${missing} ${missing > 1 ? "personnes" : "personne"} pour la maintenir.`
                : en
                  ? "The minimum is reached."
                  : "Le minimum est atteint."}
            </p>
          ) : null}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <p className="text-[1.35rem] font-semibold tracking-[-0.03em]">
            {free
              ? en
                ? "Free"
                : "Gratuit"
              : formation.price.toLocaleString(en ? "en-CA" : "fr-CA", {
                  style: "currency",
                  currency: "CAD",
                  maximumFractionDigits: 0,
                })}
          </p>
          <BubbleButton
            type="button"
            variant="primary"
            className="h-10 px-5"
            disabled={full && !mine}
            onClick={() => setOpen(true)}
          >
            {buttonLabel}
          </BubbleButton>
        </div>
      </div>
      <FormationReserve
        formation={formation}
        locale={locale}
        loggedIn={loggedIn}
        open={open}
        onClose={close}
      />
    </article>
  );
}
