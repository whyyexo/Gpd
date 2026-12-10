import { randomUUID } from "node:crypto";
import type { CareerJob, CareerJobInput } from "@/lib/careers/types";
import { readStoredJson, writeStoredJson } from "@/lib/storage/persist";

const STORE = { file: "careers.json", doc: "careers" };

let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>) {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function clean(value: unknown, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function cleanLines(value: unknown) {
  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 24);
  }
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item, index, all) => item.length > 0 && all.indexOf(item) === index)
    .slice(0, 24);
}

function normalize(raw: Partial<CareerJob> & { id?: string }): CareerJob | null {
  if (!raw || typeof raw.id !== "string") return null;
  const title = clean(raw.title);
  if (!title) return null;
  const now = new Date().toISOString();
  const benefits = cleanLines(raw.benefits);
  const requirements = cleanLines(raw.requirements);
  return {
    id: raw.id,
    title,
    titleEn: clean(raw.titleEn) || title,
    type: clean(raw.type) || "Temps plein",
    typeEn: clean(raw.typeEn) || "Full-time",
    domain: clean(raw.domain) || "Général",
    domainEn: clean(raw.domainEn) || clean(raw.domain) || "General",
    place: clean(raw.place) || "Saint-Hyacinthe",
    summary: clean(raw.summary),
    summaryEn: clean(raw.summaryEn) || clean(raw.summary),
    benefits,
    benefitsEn: cleanLines(raw.benefitsEn).length
      ? cleanLines(raw.benefitsEn)
      : benefits,
    requirements,
    requirementsEn: cleanLines(raw.requirementsEn).length
      ? cleanLines(raw.requirementsEn)
      : requirements,
    published: raw.published !== false,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : now,
  };
}

const SEED: CareerJob[] = [
  {
    id: "job-vitre-teintee",
    title: "Installateur de vitre teintée expérimenté",
    titleEn: "Experienced window tint installer",
    type: "Temps plein",
    typeEn: "Full-time",
    domain: "Vitre teintée",
    domainEn: "Window tint",
    place: "Saint-Hyacinthe",
    summary:
      "Rejoignez une équipe de passionnés. On cherche un installateur de vitre teintée expérimenté pour un atelier d’esthétique automobile exigeant.",
    summaryEn:
      "Join a team of enthusiasts. We’re hiring an experienced window tint installer for a high-standard auto aesthetics shop.",
    benefits: [
      "Travail de haut niveau, clientèle exigeante et fidèle",
      "Produits et équipement haut de gamme",
      "Environnement professionnel et stimulant",
      "Rémunération compétitive",
    ],
    benefitsEn: [
      "High-level work with a demanding, loyal clientele",
      "Premium products and equipment",
      "Professional, stimulating environment",
      "Competitive pay",
    ],
    requirements: [
      "Expérience prouvée en installation de vitres teintées",
      "Souci du détail et travail minutieux",
      "Autonome, fiable et professionnel",
      "Permis de conduire valide (atout)",
    ],
    requirementsEn: [
      "Proven experience installing window tint",
      "Attention to detail and meticulous work",
      "Independent, reliable, and professional",
      "Valid driver’s license (asset)",
    ],
    published: true,
    createdAt: "2026-11-22T12:00:00.000Z",
    updatedAt: "2026-11-22T12:00:00.000Z",
  },
];

async function readAll(): Promise<CareerJob[]> {
  const parsed = (await readStoredJson(STORE)) as { jobs?: unknown } | unknown[] | undefined;
  if (parsed == null) {
    await writeAll(SEED);
    return SEED.map((row) => ({ ...row }));
  }
  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray((parsed as { jobs?: unknown }).jobs)
      ? (parsed as { jobs: unknown[] }).jobs
      : [];
  return list
    .map((row) => normalize(row as Partial<CareerJob>))
    .filter((row): row is CareerJob => row != null);
}

async function writeAll(jobs: CareerJob[]) {
  await writeStoredJson(STORE, { jobs });
}

export async function listCareerJobs() {
  return enqueue(() => readAll());
}

export async function listPublishedCareerJobs() {
  const jobs = await listCareerJobs();
  return jobs.filter((job) => job.published);
}

export async function getCareerJob(id: string) {
  const jobs = await listCareerJobs();
  return jobs.find((job) => job.id === id) ?? null;
}

export async function createCareerJob(input: CareerJobInput) {
  return enqueue(async () => {
    const jobs = await readAll();
    const now = new Date().toISOString();
    const job = normalize({
      id: randomUUID(),
      title: input.title,
      titleEn: input.titleEn,
      type: input.type,
      typeEn: input.typeEn,
      domain: input.domain,
      domainEn: input.domainEn,
      place: input.place,
      summary: input.summary,
      summaryEn: input.summaryEn,
      benefits: input.benefits,
      benefitsEn: input.benefitsEn,
      requirements: input.requirements,
      requirementsEn: input.requirementsEn,
      published: input.published !== false,
      createdAt: now,
      updatedAt: now,
    });
    if (!job) throw new Error("Titre requis.");
    jobs.unshift(job);
    await writeAll(jobs);
    return job;
  });
}

export async function updateCareerJob(id: string, input: Partial<CareerJobInput>) {
  return enqueue(async () => {
    const jobs = await readAll();
    const index = jobs.findIndex((row) => row.id === id);
    if (index < 0) throw new Error("Poste introuvable.");
    const current = jobs[index];
    const next = normalize({
      ...current,
      ...input,
      id: current.id,
      createdAt: current.createdAt,
      updatedAt: new Date().toISOString(),
      published:
        input.published === undefined ? current.published : Boolean(input.published),
    });
    if (!next) throw new Error("Titre requis.");
    jobs[index] = next;
    await writeAll(jobs);
    return next;
  });
}

export async function deleteCareerJob(id: string) {
  return enqueue(async () => {
    const jobs = await readAll();
    const next = jobs.filter((row) => row.id !== id);
    if (next.length === jobs.length) throw new Error("Poste introuvable.");
    await writeAll(next);
  });
}

/** Remplace le seed legacy PPF par le poste vitre teintée si besoin. */
export async function ensureTintJobSeed() {
  return enqueue(async () => {
    const jobs = await readAll();
    const hasTint = jobs.some((job) => job.id === "job-vitre-teintee");
    if (hasTint) return jobs;
    const withoutLegacy = jobs.filter((job) => job.id !== "job-appliqueur-ppf");
    const next = [SEED[0], ...withoutLegacy];
    await writeAll(next);
    return next;
  });
}
