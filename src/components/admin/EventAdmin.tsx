"use client";

import { AdminMobileBack, scrollAdminToTop } from "@/components/admin/AdminMobileBack";
import { shrinkImage } from "@/lib/images/shrink";
import { BubbleButton } from "@/components/ui/BubbleButton";
import type { SiteEvent, EventSession } from "@/lib/events/types";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

type Draft = {
  id: string | null;
  title: string;
  summary: string;
  place: string;
  hours: string;
  price: string;
  free: boolean;
  published: boolean;
  image: string;
  requirements: string[];
  benefits: string[];
  receives: string[];
};

const EMPTY: Draft = {
  id: null,
  title: "",
  summary: "",
  place: "8007, avenue Émilien-Letarte, Saint-Hyacinthe",
  hours: "9 h à 17 h",
  price: "",
  free: false,
  published: true,
  image: "",
  requirements: [],
  benefits: [],
  receives: [],
};

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30";

async function readError(response: Response) {
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  return data?.error ?? "Une erreur est survenue.";
}

function fromSiteEvent(formation: SiteEvent): Draft {
  return {
    id: formation.id,
    title: formation.title,
    summary: formation.summary,
    place: formation.place,
    hours: formation.hours,
    price: formation.price > 0 ? String(formation.price) : "",
    free: formation.price <= 0,
    published: formation.published,
    image: formation.image,
    requirements: formation.requirements,
    benefits: formation.benefits,
    receives: formation.receives,
  };
}

export function EventAdmin() {
  const [events, setEvents] = useState<SiteEvent[]>([]);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [mobileEditing, setMobileEditing] = useState(false);

  function openEditor() {
    setMobileEditing(true);
    scrollAdminToTop();
  }

  async function refresh() {
    const response = await fetch("/api/admin/events");
    if (!response.ok) return;
    const data = (await response.json()) as { events: SiteEvent[] };
    setEvents(data.events);
  }

  useEffect(() => {
    void refresh();
  }, []);

  function select(formation: SiteEvent) {
    setError("");
    setImageFile(null);
    setDraft(fromSiteEvent(formation));
  }

  function payload() {
    return {
      title: draft.title,
      summary: draft.summary,
      place: draft.place,
      hours: draft.hours,
      price: draft.free ? 0 : Number(draft.price) || 0,
      published: draft.published,
      requirements: draft.requirements,
      benefits: draft.benefits,
      receives: draft.receives,
    };
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch(
        draft.id ? `/api/admin/events/${draft.id}` : "/api/admin/events",
        {
          method: draft.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload()),
        },
      );
      if (!response.ok) throw new Error(await readError(response));
      let formation = ((await response.json()) as { event: SiteEvent }).event;
      setDraft(fromSiteEvent(formation));
      if (imageFile) {
        const body = new FormData();
        body.set("image", await shrinkImage(imageFile));
        const upload = await fetch(`/api/admin/events/${formation.id}`, {
          method: "POST",
          body,
        });
        if (!upload.ok) throw new Error(await readError(upload));
        formation = ((await upload.json()) as { event: SiteEvent }).event;
        setImageFile(null);
        setDraft(fromSiteEvent(formation));
      }
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setPending(false);
    }
  }

  async function removeSiteEvent() {
    if (!draft.id) return;
    if (!window.confirm(`Supprimer ${draft.title || "cet événement"} ?`)) return;
    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/events/${draft.id}`, { method: "DELETE" });
    setPending(false);
    if (!response.ok) {
      setError(await readError(response));
      return;
    }
    setDraft(EMPTY);
    setImageFile(null);
    setMobileEditing(false);
    await refresh();
  }

  async function saveSession(
    session: { id?: string; date: string; endDate: string; minParticipants: number; capacity: number | null },
  ) {
    if (!draft.id) return;
    setError("");
    const response = await fetch(`/api/admin/events/${draft.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session }),
    });
    if (!response.ok) {
      setError(await readError(response));
      return;
    }
    await refresh();
  }

  async function removeSession(sessionId: string) {
    if (!draft.id) return;
    if (!window.confirm("Retirer cette date ?")) return;
    setError("");
    const response = await fetch(`/api/admin/events/${draft.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deleteSessionId: sessionId }),
    });
    if (!response.ok) {
      setError(await readError(response));
      return;
    }
    await refresh();
  }

  async function setStatus(
    sessionId: string,
    signupId: string,
    status: "paid" | "refunded" | "pending",
  ) {
    if (!draft.id) return;
    await fetch("/api/admin/events/signup", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId: draft.id,
        sessionId,
        signupId,
        status,
      }),
    });
    await refresh();
  }

  const active = events.find((item) => item.id === draft.id) ?? null;

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className={mobileEditing ? "max-lg:hidden" : ""}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h1 className="text-[1.35rem] font-semibold tracking-[-0.03em]">Événements</h1>
          <BubbleButton
            type="button"
            variant="muted"
            className="h-8 shrink-0 px-3.5"
            onClick={() => {
              setDraft(EMPTY);
              setImageFile(null);
              setError("");
              openEditor();
            }}
          >
            Nouveau
          </BubbleButton>
        </div>
        <ul className="flex flex-col gap-1">
          {events.map((formation) => (
            <li key={formation.id}>
              <button
                type="button"
                onClick={() => {
                  select(formation);
                  openEditor();
                }}
                className={`w-full rounded-xl px-3 py-2.5 text-left text-[14px] ${
                  draft.id === formation.id ? "bg-[#e3e3e7] text-black" : "hover:bg-[#e6e6ea]"
                }`}
              >
                <span className="block truncate font-medium">{formation.title}</span>
                <span className="text-[12px] text-black/45">
                  {formation.price <= 0 ? "Gratuit" : `${formation.price} $`}
                  {formation.published ? "" : " · Brouillon"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <div
        className={`rounded-2xl bg-white p-5 sm:p-7 max-lg:p-0 ${mobileEditing ? "" : "max-lg:hidden"}`}
      >
      <AdminMobileBack
        label="Événements"
        onClick={() => setMobileEditing(false)}
        className="mb-4"
      />
      <form onSubmit={onSubmit}>
        <Field label="Titre">
          <input
            required
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Texte" className="mt-4">
          <textarea
            value={draft.summary}
            onChange={(event) => setDraft({ ...draft, summary: event.target.value })}
            rows={4}
            className={`${inputClass} h-auto py-3`}
          />
        </Field>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Lieu">
            <input
              value={draft.place}
              onChange={(event) => setDraft({ ...draft, place: event.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Horaire">
            <input
              value={draft.hours}
              onChange={(event) => setDraft({ ...draft, hours: event.target.value })}
              placeholder="9 h à 17 h"
              className={inputClass}
            />
          </Field>
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <Field label="Prix" className="w-36">
            <input
              inputMode="numeric"
              disabled={draft.free}
              value={draft.free ? "" : draft.price}
              onChange={(event) => setDraft({ ...draft, price: event.target.value })}
              placeholder="900"
              className={inputClass}
            />
          </Field>
          <label className="mb-3 flex items-center gap-2 text-[14px]">
            <input
              type="checkbox"
              checked={draft.free}
              onChange={(event) => setDraft({ ...draft, free: event.target.checked })}
            />
            Gratuit
          </label>
          <label className="mb-3 flex items-center gap-2 text-[14px]">
            <input
              type="checkbox"
              checked={draft.published}
              onChange={(event) => setDraft({ ...draft, published: event.target.checked })}
            />
            Publié
          </label>
        </div>

        <PhotoPick
          src={draft.image}
          file={imageFile}
          onPick={setImageFile}
        />

        <Lines
          label="Critères pour s'inscrire"
          empty="Aucun critère."
          placeholder="Avoir déjà poli, 18 ans et plus…"
          items={draft.requirements}
          onChange={(requirements) => setDraft({ ...draft, requirements })}
        />
        <Lines
          label="Avantages"
          empty="Aucun avantage listé."
          placeholder="Pratique sur une voiture, petit groupe…"
          items={draft.benefits}
          onChange={(benefits) => setDraft({ ...draft, benefits })}
        />
        <Lines
          label="Ce que la personne reçoit"
          empty="Rien n'est remis."
          placeholder="Dîners, café, attestation…"
          items={draft.receives}
          onChange={(receives) => setDraft({ ...draft, receives })}
        />

        {error ? <p className="mt-4 text-[13px] text-[#9b1c1c]">{error}</p> : null}

        <div className="mt-6 flex flex-wrap items-center gap-3 max-lg:sticky max-lg:bottom-0 max-lg:z-10 max-lg:-mx-4 max-lg:border-t max-lg:border-black/8 max-lg:bg-white/95 max-lg:px-4 max-lg:py-3 max-lg:backdrop-blur">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-10 items-center rounded-full bg-[var(--brand-red)] px-5 text-[13px] font-medium text-white disabled:opacity-45"
          >
            {pending ? "Enregistrement…" : draft.id ? "Enregistrer" : "Créer l'événement"}
          </button>
          {draft.id ? (
            <BubbleButton
              type="button"
              variant="muted"
              disabled={pending}
              onClick={() => void removeSiteEvent()}
              className="h-10 px-5"
            >
              Supprimer
            </BubbleButton>
          ) : null}
        </div>
      </form>

      {active ? (
          <div className="mt-10 border-t border-black/10 pt-8">
            <h2 className="text-[1.15rem] font-semibold tracking-[-0.03em]">Dates</h2>
            <div className="mt-4 grid gap-4">
              {active.sessions.map((session) => (
                <SessionCard
                  key={`${session.id}-${session.date}-${session.endDate}-${session.minParticipants}-${session.capacity}`}
                  session={session}
                  onSave={(value) => void saveSession(value)}
                  onDelete={() => void removeSession(session.id)}
                  onStatus={(signupId, status) => void setStatus(session.id, signupId, status)}
                />
              ))}
            </div>
            <div className="mt-4">
            <SessionCard
              session={null}
              onSave={(value) => void saveSession(value)}
              onDelete={() => undefined}
              onStatus={() => undefined}
            />
            </div>
          </div>
        ) : (
          <p className="mt-8 text-[14px] text-black/45">
            Enregistrez l'événement pour ajouter des dates.
          </p>
        )}
      </div>
    </div>
  );
}

function SessionCard({
  session,
  onSave,
  onDelete,
  onStatus,
}: {
  session: EventSession | null;
  onSave: (value: {
    id?: string;
    date: string;
    endDate: string;
    minParticipants: number;
    capacity: number | null;
  }) => void;
  onDelete: () => void;
  onStatus: (signupId: string, status: "paid" | "refunded") => void;
}) {
  const [date, setDate] = useState(session?.date ?? "");
  const [several, setSeveral] = useState(Boolean(session && session.endDate !== session.date));
  const [endDate, setEndDate] = useState(session && session.endDate !== session.date ? session.endDate : "");
  const [minParticipants, setMinParticipants] = useState(String(session?.minParticipants ?? 1));
  const [limited, setLimited] = useState(session?.capacity != null);
  const [capacity, setCapacity] = useState(session?.capacity == null ? "" : String(session.capacity));

  function submit(event: FormEvent) {
    event.preventDefault();
    onSave({
      id: session?.id,
      date,
      endDate: several && endDate ? endDate : date,
      minParticipants: Math.max(0, Number(minParticipants) || 0),
      capacity: limited ? Math.max(1, Number(capacity) || 1) : null,
    });
    if (!session) {
      setDate("");
      setEndDate("");
      setSeveral(false);
    }
  }

  const paid = session?.signups.filter((item) => item.status === "paid").length ?? 0;

  return (
    <div className="rounded-2xl bg-[var(--surface-pale)] p-4">
      <form onSubmit={submit} className="grid gap-3">
        {session ? (
          <p className="text-[13px] text-black/55">
            {paid} payé{paid > 1 ? "s" : ""}
            {session.minParticipants > 0 ? ` · minimum ${session.minParticipants}` : " · pas de minimum"}
            {session.capacity == null ? " · pas de maximum" : ` · maximum ${session.capacity}`}
          </p>
        ) : (
          <p className="text-[14px] font-medium">Nouvelle date</p>
        )}
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Date" className="w-40">
            <input type="date" required value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} />
          </Field>
          <label className="mb-3 flex items-center gap-2 text-[14px]">
            <input
              type="checkbox"
              checked={several}
              onChange={(event) => setSeveral(event.target.checked)}
            />
            Plusieurs jours
          </label>
          {several ? (
            <Field label="Fin" className="w-40">
              <input type="date" required value={endDate} onChange={(event) => setEndDate(event.target.value)} className={inputClass} />
            </Field>
          ) : null}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Minimum (0 = aucun)" className="w-40">
            <input
              inputMode="numeric"
              value={minParticipants}
              onChange={(event) => setMinParticipants(event.target.value)}
              className={inputClass}
            />
          </Field>
          <label className="mb-3 flex items-center gap-2 text-[14px]">
            <input
              type="checkbox"
              checked={limited}
              onChange={(event) => setLimited(event.target.checked)}
            />
            Maximum
          </label>
          {limited ? (
            <Field label="Places" className="w-28">
              <input
                inputMode="numeric"
                required
                value={capacity}
                onChange={(event) => setCapacity(event.target.value)}
                className={inputClass}
              />
            </Field>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <BubbleButton type="submit" variant="muted" className="h-9 px-4">
            {session ? "Mettre à jour" : "Ajouter la date"}
          </BubbleButton>
          {session ? (
            <BubbleButton type="button" variant="muted" onClick={onDelete} className="h-9 px-4">
              Retirer
            </BubbleButton>
          ) : null}
        </div>
      </form>
      {session && session.signups.length > 0 ? (
        <ul className="mt-4 grid gap-2">
          {session.signups.map((signup) => (
            <li key={signup.id} className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="font-medium">{signup.name}</span>
              <span className="text-black/45">{signup.email}</span>
              <span>{signup.status}</span>
              {signup.status !== "paid" ? (
                <BubbleButton
                  type="button"
                  variant="muted"
                  onClick={() => onStatus(signup.id, "paid")}
                  className="h-7 px-2.5"
                >
                  Marquer payé
                </BubbleButton>
              ) : (
                <BubbleButton
                  type="button"
                  variant="muted"
                  onClick={() => onStatus(signup.id, "refunded")}
                  className="h-7 px-2.5"
                >
                  Rembourser
                </BubbleButton>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function PhotoPick({
  src,
  file,
  onPick,
}: {
  src: string;
  file: File | null;
  onPick: (file: File | null) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const shown = preview || src;

  return (
    <div className="mt-5">
      <p className="text-[13px] font-medium text-black/70">Photo</p>
      {shown ? (
        <div className="mt-2 flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shown} alt="" className="h-28 w-44 rounded-xl object-cover" />
          {file ? (
            <button type="button" onClick={() => onPick(null)} className="text-[13px] text-black/55">
              Retirer
            </button>
          ) : null}
        </div>
      ) : (
        <p className="mt-1 text-[13px] text-black/40">Pas de photo.</p>
      )}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="mt-2 text-[13px]"
        onChange={(event) => onPick(event.target.files?.[0] ?? null)}
      />
    </div>
  );
}

function Lines({
  label,
  empty,
  placeholder,
  items,
  onChange,
}: {
  label: string;
  empty: string;
  placeholder: string;
  items: string[];
  onChange: (items: string[]) => void;
}) {
  const [value, setValue] = useState("");

  function add() {
    const next = value.trim();
    if (!next || items.includes(next)) {
      setValue("");
      return;
    }
    onChange([...items, next]);
    setValue("");
  }

  return (
    <div className="mt-5">
      <p className="text-[13px] font-medium text-black/70">{label}</p>
      <div className="mt-2 flex items-center gap-2">
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            add();
          }}
          placeholder={placeholder}
          className="h-11 min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30"
        />
        <BubbleButton type="button" variant="muted" onClick={add} className="h-11 shrink-0 px-4">
          Ajouter
        </BubbleButton>
      </div>
      {items.length === 0 ? (
        <p className="mt-2 text-[13px] text-black/40">{empty}</p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {items.map((item) => (
            <li key={item}>
              <button
                type="button"
                onClick={() => onChange(items.filter((entry) => entry !== item))}
                className="rounded-full bg-[#ececef] px-3 py-1.5 text-[13px] text-[#4a4a4e]"
              >
                {item}
                <span className="ml-2 text-black/40">Retirer</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block text-[13px] font-medium text-black/70 ${className ?? ""}`}>
      {label}
      {children}
    </label>
  );
}
