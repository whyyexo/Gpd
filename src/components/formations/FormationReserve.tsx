"use client";

import { BubbleButton } from "@/components/ui/BubbleButton";
import { INTERAC_EMAIL } from "@/lib/formations/interac";
import type { FormationSignup, PublicFormation } from "@/lib/formations/types";
import { track } from "@/lib/helios/track";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type AccountBits = { name: string; email: string };

function formatRange(date: string, endDate: string, locale: "fr" | "en") {
  const start = new Date(`${date}T12:00:00`);
  const end = new Date(`${endDate}T12:00:00`);
  const fmt = new Intl.DateTimeFormat(locale === "en" ? "en-CA" : "fr-CA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  if (date === endDate) return fmt.format(start);
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

function money(price: number, en: boolean) {
  if (price <= 0) return en ? "Free" : "Gratuit";
  return price.toLocaleString(en ? "en-CA" : "fr-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  });
}

const SHOP_PHONE = "514-799-7175";
const SHOP_TEL = "tel:+15147997175";

function parseClock(hours: string) {
  const pattern = /(\d{1,2})(?:\s*h(?:\s*(\d{2}))?|:(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?/gi;
  const found = [...hours.matchAll(pattern)].filter((match) => {
    const hour = Number(match[1]);
    return hour >= 0 && hour <= 23;
  });
  const toPair = (match: RegExpMatchArray): [number, number] => {
    let hour = Number(match[1]);
    const minute = Number(match[2] ?? match[3] ?? 0);
    const marker = (match[4] ?? "").toLowerCase();
    if (marker.startsWith("p") && hour < 12) hour += 12;
    if (marker.startsWith("a") && hour === 12) hour = 0;
    return [hour, minute];
  };
  if (found.length < 2) return { start: [9, 0] as [number, number], end: [17, 0] as [number, number] };
  return { start: toPair(found[0]), end: toPair(found[1]) };
}

function inToronto(day: string, hour: number, minute: number) {
  const [year, month, date] = day.split("-").map(Number);
  const guess = new Date(Date.UTC(year, month - 1, date, hour, minute, 0));
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Toronto",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(guess);
  const pick = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const zoned = Date.UTC(pick("year"), pick("month") - 1, pick("day"), pick("hour"), pick("minute"), pick("second"));
  return new Date(guess.getTime() - (zoned - guess.getTime()));
}

function utcStamp(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function icsEscape(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function fold(line: string) {
  if (line.length <= 73) return line;
  let out = line.slice(0, 73);
  for (let index = 73; index < line.length; index += 72) out += `\r\n ${line.slice(index, index + 72)}`;
  return out;
}

function AppleCalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 40 40" aria-hidden>
      <defs>
        <clipPath id="pd-apple-cal">
          <rect width="40" height="40" rx="9" />
        </clipPath>
      </defs>
      <g clipPath="url(#pd-apple-cal)">
      <rect width="40" height="40" fill="#fff" />
      <rect width="40" height="14" fill="#FF3B30" />
      <text
        x="20"
        y="32"
        textAnchor="middle"
        fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
        fontSize="16"
        fontWeight="700"
        fill="#1d1d1f"
      >
        31
      </text>
      </g>
    </svg>
  );
}

function AddToCalendar({ formation, locale }: { formation: PublicFormation; locale: "fr" | "en" }) {
  const en = locale === "en";
  const title = en ? formation.titleEn : formation.title;
  const hours = en ? formation.hoursEn : formation.hours;
  const clock = parseClock(hours);
  const details = [
    en ? formation.summaryEn : formation.summary,
    formatRange(formation.date, formation.endDate, locale),
    hours,
    formation.place,
    "Passiondynamik",
  ]
    .filter(Boolean)
    .join("\n");

  function addApple() {
    const start = inToronto(formation.date, clock.start[0], clock.start[1]);
    const end = inToronto(formation.endDate, clock.end[0], clock.end[1]);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Passiondynamik//Formations//FR",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${formation.id}@passiondynamik.com`,
      `DTSTAMP:${utcStamp(new Date())}`,
      `DTSTART:${utcStamp(start)}`,
      `DTEND:${utcStamp(end)}`,
      `SUMMARY:${icsEscape(title)}`,
      `LOCATION:${icsEscape(formation.place)}`,
      `DESCRIPTION:${icsEscape(details)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "passiondynamik-formation.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={addApple}
      className="inline-flex h-9 items-center gap-2 rounded-full bg-black px-3.5 text-[13px] font-medium text-white transition hover:bg-black/80"
    >
      <AppleCalendarIcon />
      {en ? "Add to calendar" : "Ajouter au calendrier"}
    </button>
  );
}

export function FormationReserve({
  formation,
  locale,
  loggedIn,
  open,
  onClose,
}: {
  formation: PublicFormation;
  locale: "fr" | "en";
  loggedIn: boolean;
  open: boolean;
  onClose: (refresh?: boolean) => void;
}) {
  const en = locale === "en";
  const changed = useRef(false);
  const close = useCallback(() => onClose(changed.current), [onClose]);
  const [account, setAccount] = useState<AccountBits | null>(null);
  const [ready, setReady] = useState(false);
  const [signup, setSignup] = useState<FormationSignup | null>(formation.mine);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [mounted, setMounted] = useState(false);
  const title = en ? formation.titleEn : formation.title;
  const summary = en ? formation.summaryEn : formation.summary;
  const hours = en ? formation.hoursEn : formation.hours;
  const returnTo = `/formations?reserve=${formation.id}`;
  const loginHref = `/login?next=${encodeURIComponent(returnTo)}`;
  const signupHref = `/login?mode=signup&next=${encodeURIComponent(returnTo)}`;
  const loadingAccount = loggedIn && !ready && !signup;
  const step: 1 | 2 | 3 = signup ? 3 : account ? 2 : 1;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void fetch("/api/account")
      .then((response) => response.json())
      .then((data: { account?: AccountBits | null }) => {
        if (cancelled) return;
        setReady(true);
        if (data.account) setAccount(data.account);
      })
      .catch(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open || !mounted) return null;

  async function confirmDetails() {
    setError("");
    setPending(true);
    const response = await fetch("/api/formations/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ formationId: formation.id }),
    });
    const data = (await response.json().catch(() => null)) as {
      error?: string;
      signup?: FormationSignup;
    } | null;
    setPending(false);
    if (!response.ok || !data?.signup) {
      setError(data?.error ?? (en ? "Could not send the request." : "Demande impossible."));
      return;
    }
    track("formation_signup", { formationId: formation.id });
    changed.current = true;
    setSignup(data.signup);
  }

  const rows = [
    { label: en ? "Date" : "Date", value: formatRange(formation.date, formation.endDate, locale) },
    {
      label: en ? "Length" : "Durée",
      value:
        formation.dayCount <= 1
          ? en
            ? "1 day"
            : "1 jour"
          : en
            ? `${formation.dayCount} days`
            : `${formation.dayCount} jours`,
    },
    { label: en ? "Hours" : "Horaire", value: hours },
    { label: en ? "Price" : "Prix", value: money(formation.price, en) },
    { label: en ? "Place" : "Lieu", value: formation.place },
  ].filter((row) => row.value);

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/55 p-3 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-title"
      onClick={close}
    >
      <div
        className="max-h-[92vh] w-full max-w-[1120px] overflow-y-auto rounded-3xl bg-white p-6 text-black sm:p-10 lg:p-12"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="reserve-title" className="text-[2rem] leading-[1.05] font-semibold tracking-[-0.04em] sm:text-[2.7rem]">
            {title}
          </h2>
          <div className="flex shrink-0 items-center gap-2">
            <AddToCalendar formation={formation} locale={locale} />
            <button
              type="button"
              onClick={close}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/6 text-[22px]"
              aria-label={en ? "Close" : "Fermer"}
            >
              ×
            </button>
          </div>
        </div>

        <Steps step={loadingAccount ? 2 : step} en={en} />

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <dl className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {rows.map((row) => (
              <div
                key={row.label}
                className={`rounded-2xl bg-[var(--surface-pale)] px-5 py-4 ${row.label === (en ? "Place" : "Lieu") ? "sm:col-span-2 lg:col-span-4" : ""}`}
              >
                <dt className="text-[12px] font-medium tracking-[0.12em] text-black/40 uppercase">{row.label}</dt>
                <dd className="mt-1.5 text-[17px] leading-snug font-medium">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-8 border-t border-black/8 pt-8">
          {loadingAccount ? (
            <p className="text-[16px] text-black/45">{en ? "Loading your account…" : "Chargement du compte…"}</p>
          ) : step === 1 ? (
            <div className="max-w-2xl">
              <h3 className="text-[1.45rem] font-semibold tracking-[-0.03em]">
                {en ? "Create an account" : "Créez un compte"}
              </h3>
              <p className="mt-3 text-[16px] leading-relaxed text-black/65">
                {en
                  ? "You have to be signed in. Creating an account and logging in both happen on the sign-in page. You come back here once it is done."
                  : "Vous devez être connecté. Créer un compte ou se connecter se fait sur la page de connexion. Une fois que c'est fait, vous revenez ici."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <BubbleButton href={signupHref} variant="primary">
                  {en ? "Create an account" : "Créer un compte"}
                </BubbleButton>
                <BubbleButton href={loginHref} variant="soft">
                  {en ? "I already have an account" : "J'ai déjà un compte"}
                </BubbleButton>
              </div>
            </div>
          ) : step === 2 ? (
            <div>
              <h3 className="text-[1.45rem] font-semibold tracking-[-0.03em]">
                {en ? "Read the details, then confirm" : "Lisez les détails, puis confirmez"}
              </h3>
              <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-black/65">
                {en
                  ? "The request is sent only after you confirm. Your account already holds your name and email."
                  : "La demande part seulement après votre confirmation. Votre compte a déjà votre nom et votre courriel."}
              </p>
              {summary ? <p className="mt-6 max-w-3xl text-[17px] leading-relaxed">{summary}</p> : null}
              <DetailList title={en ? "To sign up" : "Pour s'inscrire"} items={formation.requirements} />
              <DetailList title={en ? "What you get out of it" : "Au programme"} items={formation.benefits} />
              <DetailList title={en ? "What you leave with" : "Ce que vous recevez"} items={formation.receives} />
              {error ? <p className="mt-4 text-[14px] text-[#9b1c1c]">{error}</p> : null}
              <BubbleButton
                type="button"
                variant="primary"
                disabled={pending}
                className="mt-8 h-11 px-6"
                onClick={() => void confirmDetails()}
              >
                {pending ? (en ? "Sending…" : "Envoi…") : en ? "I confirm" : "Je confirme"}
              </BubbleButton>
            </div>
          ) : signup ? (
            <RequestStep formation={formation} signup={signup} en={en} />
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Steps({ step, en }: { step: 1 | 2 | 3; en: boolean }) {
  const labels = en ? ["Account", "Details", "Request"] : ["Compte", "Détails", "Demande"];
  return (
    <ol className="mt-8 grid gap-2 sm:grid-cols-3">
      {labels.map((label, index) => {
        const number = index + 1;
        const active = number === step;
        const done = number < step;
        return (
          <li
            key={label}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-medium ${
              active
                ? "bg-black text-white"
                : done
                  ? "bg-[var(--surface-pale)] text-black"
                  : "bg-[var(--surface-pale)] text-black/35"
            }`}
          >
            <span
              className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-[12px] ${
                active ? "bg-white text-black" : done ? "bg-black text-white" : "bg-black/8 text-black/40"
              }`}
            >
              {done ? "✓" : number}
            </span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}

function RequestStep({
  formation,
  signup,
  en,
}: {
  formation: PublicFormation;
  signup: FormationSignup;
  en: boolean;
}) {
  if (signup.status === "refunded") {
    return (
      <p className="rounded-2xl bg-[var(--surface-pale)] px-5 py-5 text-[16px]">
        {en ? "This request was refunded." : "Cette demande a été remboursée."}
      </p>
    );
  }
  if (signup.status === "paid") {
    return (
      <div>
        <h3 className="text-[1.45rem] font-semibold tracking-[-0.03em]">
          {en ? "Confirmed" : "Confirmée"}
        </h3>
        <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-black/65">
          {en
            ? `Your seat is confirmed. Request number ${signup.reference}.`
            : `Votre place est confirmée. Numéro de demande ${signup.reference}.`}
        </p>
      </div>
    );
  }
  return (
    <div>
      <h3 className="text-[1.45rem] font-semibold tracking-[-0.03em]">
        {en ? "Unconfirmed" : "Non confirmée"}
      </h3>
      <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-black/65">
        {en
          ? "This number is in your account. The seat stays unconfirmed until we accept the request, after the transfer or your call."
          : "Ce numéro est dans votre compte. La place reste non confirmée tant que nous n'avons pas accepté la demande, après le virement ou votre appel."}
      </p>
      <p className="mt-5 text-[12px] font-medium tracking-[0.12em] text-black/40 uppercase">
        {en ? "Request number" : "Numéro de demande"}
      </p>
      <p className="mt-1 text-[1.8rem] font-semibold tracking-[-0.04em]">{signup.reference}</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <a href={SHOP_TEL} className="rounded-2xl border border-black/10 px-5 py-5 transition hover:bg-[var(--surface-pale)]">
          <p className="text-[12px] font-medium tracking-[0.12em] text-black/40 uppercase">
            {en ? "Call us" : "Nous appeler"}
          </p>
          <p className="mt-2 text-[1.35rem] font-semibold tracking-[-0.03em]">{SHOP_PHONE}</p>
          <p className="mt-2 text-[14px] leading-relaxed text-black/55">
            {en ? "To confirm the request by phone." : "Pour confirmer la demande au téléphone."}
          </p>
        </a>
        <div className="rounded-2xl bg-black px-5 py-5 text-white">
          <p className="text-[12px] font-medium tracking-[0.12em] text-white/50 uppercase">
            {en ? "Interac e-Transfer" : "Virement Interac"}
          </p>
          <p className="mt-2 text-[16px] leading-relaxed">
            {en ? "Send" : "Envoyez"} {money(formation.price, en)} {en ? "to" : "à"}{" "}
            <span className="font-semibold">{INTERAC_EMAIL}</span>
          </p>
          <p className="mt-2 text-[16px] leading-relaxed">
            {en ? "Message:" : "Message :"} <span className="font-semibold">{signup.reference}</span>
          </p>
        </div>
      </div>
      <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-black/55">
        {en
          ? "If the transfer is sent without this number in the message, we may not know who it came from."
          : "Si le virement part sans ce numéro dans le message, il y a un risque que nous ne sachions pas de qui il vient."}
      </p>
    </div>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-8">
      <h3 className="text-[18px] font-semibold tracking-[-0.02em]">{title}</h3>
      <ul className="mt-3 grid gap-x-8 gap-y-2.5 text-[16px] leading-relaxed text-black/70 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-red)]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
