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
  Formation,
  FormationInput,
  FormationSignup,
  PublicFormation,
} from "@/lib/formations/types";

const STORE = { file: "formations.json", doc: "formations" };

const MAX_BYTES = 12 * 1024 * 1024;
const MAX_SPAN_DAYS = 2;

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

export function daySpan(start: string, end: string) {
  const [ys, ms, ds] = start.split("-").map(Number);
  const [ye, me, de] = end.split("-").map(Number);
  const a = Date.UTC(ys, ms - 1, ds);
  const b = Date.UTC(ye, me - 1, de);
  return Math.round((b - a) / 86_400_000);
}

function scheduleFrom(date: string, endDate: string | undefined, minParticipants: unknown, capacity: unknown) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Date invalide.");
  const end = endDate && /^\d{4}-\d{2}-\d{2}$/.test(endDate) ? endDate : date;
  if (end < date) throw new Error("La fin est avant le début.");
  const span = daySpan(date, end);
  if (span > MAX_SPAN_DAYS) {
    throw new Error("Une formation dure un, deux ou trois jours.");
  }
  const cap = cleanCapacity(capacity);
  const min = Math.max(0, Math.round(Number(minParticipants) || 0));
  if (cap != null && min > cap) throw new Error("Le minimum dépasse le maximum.");
  return { date, endDate: end, minParticipants: min, capacity: cap };
}

type Legacy = Formation & {
  sessions?: Array<{
    date?: string;
    endDate?: string;
    minParticipants?: number;
    capacity?: number | null;
    signups?: FormationSignup[];
  }>;
};

function normalize(raw: Legacy): Formation {
  const first = raw.sessions?.[0];
  const date = raw.date || first?.date || "";
  const endDate = raw.endDate || first?.endDate || date;
  const signups = Array.isArray(raw.signups)
    ? raw.signups
    : Array.isArray(first?.signups)
      ? first.signups
      : [];
  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    titleEn: raw.titleEn || raw.title,
    summary: raw.summary || "",
    summaryEn: raw.summaryEn || raw.summary || "",
    price: Math.max(0, Math.round(Number(raw.price) || 0)),
    place: raw.place || "",
    hours: raw.hours || "",
    hoursEn: raw.hoursEn,
    image: typeof raw.image === "string" ? raw.image : "",
    requirements: cleanLines(raw.requirements),
    benefits: cleanLines(raw.benefits),
    receives: cleanLines(raw.receives),
    published: raw.published !== false,
    date,
    endDate: endDate && endDate >= date ? endDate : date,
    minParticipants: Math.max(
      0,
      Math.round(Number(raw.minParticipants ?? first?.minParticipants) || 0),
    ),
    capacity: cleanCapacity(raw.capacity ?? first?.capacity),
    signups,
  };
}

async function readAll(): Promise<Formation[]> {
  const parsed = (await readStoredJson(STORE)) as Legacy[] | undefined;
  return Array.isArray(parsed) ? parsed.map(normalize) : [];
}

async function writeAll(items: Formation[]) {
  await writeStoredJson(STORE, items);
}

export function paidCount(formation: Pick<Formation, "signups">) {
  return formation.signups.filter((signup) => signup.status === "paid").length;
}

export function pendingCount(formation: Pick<Formation, "signups">) {
  return formation.signups.filter((signup) => signup.status === "pending").length;
}

export function toPublicFormation(
  formation: Formation,
  accountId?: string | null,
): PublicFormation {
  const paid = paidCount(formation);
  const pending = pendingCount(formation);
  const taken = formation.signups.filter((signup) => signup.status !== "refunded").length;
  const mine =
    formation.signups.find(
      (signup) => signup.accountId === accountId && signup.status !== "refunded",
    ) ?? null;
  return {
    id: formation.id,
    slug: formation.slug,
    title: formation.title,
    titleEn: formation.titleEn,
    summary: formation.summary,
    summaryEn: formation.summaryEn,
    price: formation.price,
    place: formation.place,
    hours: formation.hours,
    hoursEn: formation.hoursEn || formation.hours,
    image: formation.image,
    requirements: formation.requirements,
    benefits: formation.benefits,
    receives: formation.receives,
    date: formation.date,
    endDate: formation.endDate,
    dayCount: formation.date ? daySpan(formation.date, formation.endDate) + 1 : 1,
    minParticipants: formation.minParticipants,
    capacity: formation.capacity,
    paidCount: paid,
    pendingCount: pending,
    spotsLeft: formation.capacity == null ? null : Math.max(0, formation.capacity - taken),
    mine,
  };
}

export async function listFormations() {
  const items = await readAll();
  return items.sort((a, b) => a.date.localeCompare(b.date));
}

export async function listPublishedFormations() {
  const items = await listFormations();
  return items.filter((item) => item.published);
}

export async function nextPublishedSession() {
  const formations = await listPublishedFormations();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const next = formations.find((formation) => formation.date >= today);
  if (!next) return null;
  return {
    title: next.title,
    titleEn: next.titleEn,
    date: next.date,
    endDate: next.endDate,
  };
}

function applyDetails(formation: Formation, input: FormationInput) {
  const title = input.title.trim();
  if (!title) throw new Error("Le titre est requis.");
  formation.title = title;
  if (input.titleEn !== undefined) formation.titleEn = input.titleEn.trim() || title;
  else if (!formation.titleEn) formation.titleEn = title;
  if (input.summary !== undefined) formation.summary = input.summary.trim();
  if (input.summaryEn !== undefined) formation.summaryEn = input.summaryEn.trim();
  else if (input.summary !== undefined && !formation.summaryEn) {
    formation.summaryEn = formation.summary;
  }
  if (input.price !== undefined) formation.price = Math.max(0, Math.round(Number(input.price) || 0));
  if (input.place !== undefined) formation.place = input.place.trim();
  if (input.hours !== undefined) formation.hours = input.hours.trim();
  if (input.hoursEn !== undefined) formation.hoursEn = input.hoursEn.trim();
  if (input.requirements !== undefined) formation.requirements = cleanLines(input.requirements);
  if (input.benefits !== undefined) formation.benefits = cleanLines(input.benefits);
  if (input.receives !== undefined) formation.receives = cleanLines(input.receives);
  if (input.published !== undefined) formation.published = Boolean(input.published);
  if (input.date !== undefined) {
    const schedule = scheduleFrom(
      input.date,
      input.endDate,
      input.minParticipants ?? formation.minParticipants,
      input.capacity === undefined ? formation.capacity : input.capacity,
    );
    formation.date = schedule.date;
    formation.endDate = schedule.endDate;
    formation.minParticipants = schedule.minParticipants;
    formation.capacity = schedule.capacity;
  }
}

export async function createFormation(input: FormationInput) {
  return enqueue(async () => {
    if (!input.date) throw new Error("La date est requise.");
    const items = await readAll();
    const formation = normalize({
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
      date: "",
      endDate: "",
      minParticipants: 0,
      capacity: null,
      signups: [],
    });
    applyDetails(formation, input);
    items.push(formation);
    await writeAll(items);
    return formation;
  });
}

export async function updateFormation(id: string, input: FormationInput) {
  return enqueue(async () => {
    const items = await readAll();
    const formation = items.find((item) => item.id === id);
    if (!formation) return null;
    applyDetails(formation, input);
    await writeAll(items);
    return formation;
  });
}

export async function deleteFormation(id: string) {
  return enqueue(async () => {
    const items = await readAll();
    const current = items.find((item) => item.id === id);
    if (!current) return false;
    await writeAll(items.filter((item) => item.id !== id));
    await removeLocalUpload(current.image);
    return true;
  });
}

async function saveFormationImage(id: string, file: File) {
  return saveUploadedImage("formations", file, { maxBytes: MAX_BYTES, prefix: `${id}-` });
}

export async function setFormationImage(id: string, file: File) {
  return enqueue(async () => {
    const items = await readAll();
    const formation = items.find((item) => item.id === id);
    if (!formation) return null;
    const src = await saveFormationImage(id, file);
    const previous = formation.image;
    formation.image = src;
    await writeAll(items);
    if (previous && previous !== src) await removeLocalUpload(previous);
    return formation;
  });
}

export async function registerForFormation(input: {
  formationId: string;
  accountId: string;
  name: string;
  email: string;
}) {
  return enqueue(async () => {
    const items = await readAll();
    const formation = items.find((item) => item.id === input.formationId);
    if (!formation || !formation.published) throw new Error("Cette formation n'existe pas.");

    const existing = formation.signups.find(
      (signup) => signup.accountId === input.accountId && signup.status !== "refunded",
    );
    if (existing) return { formation, signup: existing, already: true };

    const taken = formation.signups.filter((signup) => signup.status !== "refunded").length;
    if (formation.capacity != null && taken >= formation.capacity) {
      throw new Error("Cette formation est complète.");
    }

    const id = randomUUID();
    const signup: FormationSignup = {
      id,
      accountId: input.accountId,
      name: input.name,
      email: input.email,
      status: formation.price <= 0 ? "paid" : "pending",
      reference: `PD-${formation.date.replaceAll("-", "")}-${id.slice(0, 6).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    };
    formation.signups.push(signup);
    await writeAll(items);
    return { formation, signup, already: false };
  });
}

export async function setSignupStatus(
  formationId: string,
  signupId: string,
  status: FormationSignup["status"],
) {
  return enqueue(async () => {
    const items = await readAll();
    const formation = items.find((item) => item.id === formationId);
    const signup = formation?.signups.find((item) => item.id === signupId);
    if (!signup) return null;
    signup.status = status;
    await writeAll(items);
    return signup;
  });
}

export async function signupsForAccount(accountId: string) {
  const items = await readAll();
  return items.flatMap((formation) =>
    formation.signups
      .filter((signup) => signup.accountId === accountId)
      .map((signup) => ({
        formationId: formation.id,
        title: formation.title,
        titleEn: formation.titleEn,
        price: formation.price,
        place: formation.place,
        date: formation.date,
        endDate: formation.endDate,
        minParticipants: formation.minParticipants,
        paidCount: paidCount(formation),
        signup,
      })),
  );
}
