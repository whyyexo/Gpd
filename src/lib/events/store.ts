import { randomUUID } from "node:crypto";
import { uniqueSlug } from "@/lib/projects/slug";
import {
  readStoredJson,
  removeLocalUpload,
  saveUploadedImage,
  writeStoredJson,
} from "@/lib/storage/persist";
import { INTERAC_EMAIL } from "@/lib/formations/interac";
import type {
  SiteEvent,
  EventInput,
  EventSession,
  EventSignup,
  PublicEventSession,
  EventSessionInput,
} from "@/lib/events/types";

const STORE = { file: "events.json", doc: "events" };

const MAX_BYTES = 12 * 1024 * 1024;

export { INTERAC_EMAIL };

let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>) {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function cleanLines(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item, index, all) => item.length > 0 && all.indexOf(item) === index)
    .slice(0, 24);
}

function cleanCapacity(value: unknown): number | null {
  if (value == null || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return null;
  return Math.round(number);
}

function normalizeSession(session: EventSession): EventSession {
  const date = session.date;
  const endDate = session.endDate && session.endDate >= date ? session.endDate : date;
  return {
    ...session,
    date,
    endDate,
    minParticipants: Math.max(0, Math.round(Number(session.minParticipants) || 0)),
    capacity: cleanCapacity(session.capacity),
    signups: Array.isArray(session.signups) ? session.signups : [],
  };
}

function normalize(event: SiteEvent): SiteEvent {
  return {
    ...event,
    titleEn: event.titleEn || event.title,
    summary: event.summary || "",
    summaryEn: event.summaryEn || event.summary || "",
    price: Math.max(0, Math.round(Number(event.price) || 0)),
    place: event.place || "",
    hours: event.hours || "",
    image: typeof event.image === "string" ? event.image : "",
    requirements: cleanLines(event.requirements),
    benefits: cleanLines(event.benefits),
    receives: cleanLines(event.receives),
    published: event.published !== false,
    sessions: (event.sessions ?? []).map(normalizeSession),
  };
}

async function readAll(): Promise<SiteEvent[]> {
  const parsed = (await readStoredJson(STORE)) as SiteEvent[] | undefined;
  return Array.isArray(parsed) ? parsed.map(normalize) : [];
}

async function writeAll(items: SiteEvent[]) {
  await writeStoredJson(STORE, items);
}

export function paidCount(session: EventSession) {
  return session.signups.filter((signup) => signup.status === "paid").length;
}

export function pendingCount(session: EventSession) {
  return session.signups.filter((signup) => signup.status === "pending").length;
}

export function toPublicEventSession(
  session: EventSession,
  accountId?: string | null,
): PublicEventSession {
  const paid = paidCount(session);
  const pending = pendingCount(session);
  const taken = session.signups.filter((signup) => signup.status !== "refunded").length;
  const mine =
    session.signups.find(
      (signup) => signup.accountId === accountId && signup.status !== "refunded",
    ) ?? null;
  return {
    id: session.id,
    date: session.date,
    endDate: session.endDate,
    minParticipants: session.minParticipants,
    capacity: session.capacity,
    paidCount: paid,
    pendingCount: pending,
    spotsLeft: session.capacity == null ? null : Math.max(0, session.capacity - taken),
    mine,
  };
}

export async function listEvents() {
  return readAll();
}

export async function listPublishedEvents() {
  const items = await readAll();
  return items.filter((item) => item.published);
}

export async function getEventBySlug(slug: string) {
  const items = await readAll();
  return items.find((item) => item.slug === slug) ?? null;
}

export async function nextPublishedEvent() {
  const events = await listPublishedEvents();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  let best: { event: SiteEvent; session: EventSession } | null = null;
  for (const event of events) {
    if (!event.published) continue;
    for (const session of event.sessions) {
      if (session.date < today) continue;
      if (!best || session.date < best.session.date) {
        best = { event, session };
      }
    }
  }
  if (!best) return null;
  return {
    title: best.event.title,
    titleEn: best.event.titleEn,
    date: best.session.date,
    endDate: best.session.endDate,
  };
}

function applyDetails(event: SiteEvent, input: EventInput) {
  const title = input.title.trim();
  if (!title) throw new Error("Le titre est requis.");
  event.title = title;
  if (input.titleEn !== undefined) event.titleEn = input.titleEn.trim() || title;
  else if (!event.titleEn) event.titleEn = title;
  if (input.summary !== undefined) event.summary = input.summary.trim();
  if (input.summaryEn !== undefined) event.summaryEn = input.summaryEn.trim();
  else if (input.summary !== undefined && !event.summaryEn) {
    event.summaryEn = event.summary;
  }
  if (input.price !== undefined) event.price = Math.max(0, Math.round(Number(input.price) || 0));
  if (input.place !== undefined) event.place = input.place.trim();
  if (input.hours !== undefined) event.hours = input.hours.trim();
  if (input.hoursEn !== undefined) event.hoursEn = input.hoursEn.trim();
  if (input.requirements !== undefined) event.requirements = cleanLines(input.requirements);
  if (input.benefits !== undefined) event.benefits = cleanLines(input.benefits);
  if (input.receives !== undefined) event.receives = cleanLines(input.receives);
  if (input.published !== undefined) event.published = Boolean(input.published);
}

function sessionFromInput(input: EventSessionInput, signups: EventSignup[] = []): EventSession {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw new Error("Date invalide.");
  const endDate =
    input.endDate && /^\d{4}-\d{2}-\d{2}$/.test(input.endDate) ? input.endDate : input.date;
  if (endDate < input.date) throw new Error("La fin est avant le début.");
  const capacity = cleanCapacity(input.capacity);
  const minParticipants = Math.max(0, Math.round(Number(input.minParticipants) || 0));
  if (capacity != null && minParticipants > capacity) {
    throw new Error("Le minimum dépasse le maximum.");
  }
  return {
    id: randomUUID(),
    date: input.date,
    endDate,
    minParticipants,
    capacity,
    signups,
  };
}

export async function createEvent(input: EventInput) {
  return enqueue(async () => {
    const items = await readAll();
    const event = normalize({
      id: randomUUID(),
      slug: uniqueSlug(input.title.trim(), new Set(items.map((item) => item.slug))),
      title: "",
      titleEn: "",
      summary: "",
      summaryEn: "",
      price: 0,
      place: "8007, avenue Émilien-Letarte, Saint-Hyacinthe",
      hours: "9 h à 17 h",
      image: "",
      requirements: [],
      benefits: [],
      receives: [],
      published: true,
      sessions: [],
    });
    applyDetails(event, input);
    items.push(event);
    await writeAll(items);
    return event;
  });
}

export async function updateEvent(id: string, input: EventInput) {
  return enqueue(async () => {
    const items = await readAll();
    const event = items.find((item) => item.id === id);
    if (!event) return null;
    applyDetails(event, input);
    await writeAll(items);
    return event;
  });
}

export async function deleteEvent(id: string) {
  return enqueue(async () => {
    const items = await readAll();
    const current = items.find((item) => item.id === id);
    if (!current) return false;
    await writeAll(items.filter((item) => item.id !== id));
    await removeLocalUpload(current.image);
    return true;
  });
}

async function saveEventImage(id: string, file: File) {
  return saveUploadedImage("events", file, { maxBytes: MAX_BYTES, prefix: `${id}-` });
}

export async function setEventImage(id: string, file: File) {
  return enqueue(async () => {
    const items = await readAll();
    const event = items.find((item) => item.id === id);
    if (!event) return null;
    const src = await saveEventImage(id, file);
    const previous = event.image;
    event.image = src;
    await writeAll(items);
    if (previous && previous !== src) await removeLocalUpload(previous);
    return event;
  });
}

export async function addSession(eventId: string, input: EventSessionInput) {
  return enqueue(async () => {
    const items = await readAll();
    const event = items.find((item) => item.id === eventId);
    if (!event) return null;
    event.sessions.push(sessionFromInput(input));
    event.sessions.sort((a, b) => a.date.localeCompare(b.date));
    await writeAll(items);
    return event;
  });
}

export async function updateSession(eventId: string, sessionId: string, input: EventSessionInput) {
  return enqueue(async () => {
    const items = await readAll();
    const event = items.find((item) => item.id === eventId);
    const index = event?.sessions.findIndex((item) => item.id === sessionId) ?? -1;
    if (!event || index < 0) return null;
    const next = sessionFromInput(input, event.sessions[index].signups);
    next.id = sessionId;
    event.sessions[index] = next;
    event.sessions.sort((a, b) => a.date.localeCompare(b.date));
    await writeAll(items);
    return event;
  });
}

export async function deleteSession(eventId: string, sessionId: string) {
  return enqueue(async () => {
    const items = await readAll();
    const event = items.find((item) => item.id === eventId);
    if (!event) return null;
    event.sessions = event.sessions.filter((item) => item.id !== sessionId);
    await writeAll(items);
    return event;
  });
}

export async function registerForSession(input: {
  eventId: string;
  sessionId: string;
  accountId: string;
  name: string;
  email: string;
}) {
  return enqueue(async () => {
    const items = await readAll();
    const event = items.find((item) => item.id === input.eventId);
    const session = event?.sessions.find((item) => item.id === input.sessionId);
    if (!event || !session) throw new Error("Cette date n'existe pas.");

    const existing = session.signups.find(
      (signup) =>
        signup.accountId === input.accountId && signup.status !== "refunded",
    );
    if (existing) return { event, signup: existing, already: true };

    const taken = session.signups.filter((signup) => signup.status !== "refunded").length;
    if (session.capacity != null && taken >= session.capacity) {
      throw new Error("Cette date est complète.");
    }

    const id = randomUUID();
    const signup: EventSignup = {
      id,
      accountId: input.accountId,
      name: input.name,
      email: input.email,
      status: event.price <= 0 ? "paid" : "pending",
      reference: `EV-${session.date.replaceAll("-", "")}-${id.slice(0, 6).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    };
    session.signups.push(signup);
    await writeAll(items);
    return { event, signup, already: false };
  });
}

export async function setSignupStatus(
  eventId: string,
  sessionId: string,
  signupId: string,
  status: EventSignup["status"],
) {
  return enqueue(async () => {
    const items = await readAll();
    const session = items
      .find((item) => item.id === eventId)
      ?.sessions.find((item) => item.id === sessionId);
    const signup = session?.signups.find((item) => item.id === signupId);
    if (!signup) return null;
    signup.status = status;
    await writeAll(items);
    return signup;
  });
}

export async function signupsForAccount(accountId: string) {
  const items = await readAll();
  return items.flatMap((event) =>
    event.sessions.flatMap((session) =>
      session.signups
        .filter((signup) => signup.accountId === accountId)
        .map((signup) => ({
          eventId: event.id,
          title: event.title,
          titleEn: event.titleEn,
          price: event.price,
          place: event.place,
          date: session.date,
          endDate: session.endDate,
          minParticipants: session.minParticipants,
          paidCount: paidCount(session),
          signup,
        })),
    ),
  );
}
