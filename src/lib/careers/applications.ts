import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import type {
  CareerApplication,
  CareerEducationEntry,
  CareerGender,
  CareerWorkEntry,
} from "@/lib/careers/types";

const FILE = path.join(process.cwd(), "data", "career-applications.json");
const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads", "careers");

const DOC_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

const MAX_BYTES = 8 * 1024 * 1024;
const GENDERS = new Set<CareerGender>(["homme", "femme", "autre", "non-precise"]);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>) {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function isReadonlyRuntime() {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function parseGender(value: unknown): CareerGender {
  const raw = clean(value);
  if (GENDERS.has(raw as CareerGender)) return raw as CareerGender;
  return "non-precise";
}

function parseDate(value: unknown) {
  const raw = clean(value);
  return DATE_RE.test(raw) ? raw : "";
}

function parseWorkEntries(raw: unknown): CareerWorkEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const title = clean(row.title);
      const company = clean(row.company);
      const startDate = parseDate(row.startDate);
      const ongoing = Boolean(row.ongoing);
      const endDate = ongoing ? "" : parseDate(row.endDate);
      const details = clean(row.details);
      // legacy duration-only rows
      const legacyDuration = clean(row.duration);
      if (!title && !company && !startDate && !endDate && !details && !legacyDuration) {
        return null;
      }
      return {
        title,
        company,
        startDate: startDate || (legacyDuration ? legacyDuration : ""),
        endDate,
        ongoing,
        details: details || (legacyDuration && !startDate ? legacyDuration : details),
      };
    })
    .filter((row): row is CareerWorkEntry => row != null)
    .slice(0, 20);
}

function parseEducationEntries(raw: unknown): CareerEducationEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const school = clean(row.school);
      const program = clean(row.program);
      const startDate = parseDate(row.startDate);
      const ongoing = Boolean(row.ongoing);
      const endDate = ongoing ? "" : parseDate(row.endDate);
      const details = clean(row.details);
      const legacyDuration = clean(row.duration);
      if (!school && !program && !startDate && !endDate && !details && !legacyDuration) {
        return null;
      }
      return {
        school,
        program,
        startDate: startDate || (legacyDuration ? legacyDuration : ""),
        endDate,
        ongoing,
        details,
      };
    })
    .filter((row): row is CareerEducationEntry => row != null)
    .slice(0, 20);
}

async function readAll(): Promise<CareerApplication[]> {
  try {
    const raw = await readFile(FILE, "utf8");
    const parsed = JSON.parse(raw) as { applications?: CareerApplication[] };
    if (!parsed || !Array.isArray(parsed.applications)) return [];
    return parsed.applications.filter((row) => row && typeof row.id === "string");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeAll(applications: CareerApplication[]) {
  const tmp = `${FILE}.tmp`;
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(tmp, `${JSON.stringify({ applications }, null, 2)}\n`, "utf8");
  await rename(tmp, FILE);
}

async function saveDoc(applicationId: string, file: File, kind: "cv" | "cover") {
  const ext = DOC_TYPES[file.type];
  if (!ext) throw new Error("Document accepté : PDF, DOC ou DOCX.");
  if (file.size > MAX_BYTES) throw new Error("Fichier trop lourd (8 Mo max).");

  const bytes = Buffer.from(await file.arrayBuffer());
  const filename = `${kind}-${randomUUID()}.${ext}`;

  if (isReadonlyRuntime()) {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      throw new Error(
        "BLOB_READ_WRITE_TOKEN manquant : configure un Blob Store pour les CV.",
      );
    }
    const blob = await put(`careers/${applicationId}/${filename}`, bytes, {
      access: "public",
      contentType: file.type,
      token: process.env.BLOB_READ_WRITE_TOKEN,
      addRandomSuffix: false,
    });
    return blob.url;
  }

  const dir = path.join(UPLOAD_ROOT, applicationId);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), bytes);
  return `/uploads/careers/${applicationId}/${filename}`;
}

export type CareerApplicationInput = {
  jobId: string;
  jobTitle: string;
  accountId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  gender: string;
  workExperience: CareerWorkEntry[];
  educationEntries: CareerEducationEntry[];
  message: string;
  additionalInfo: string;
  authorizedCanada: boolean;
  hasLicense: boolean;
  cv: File;
  coverLetter?: File | null;
};

export async function listCareerApplications() {
  return enqueue(async () => {
    const rows = await readAll();
    return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });
}

export async function createCareerApplication(input: CareerApplicationInput) {
  return enqueue(async () => {
    const firstName = clean(input.firstName);
    const lastName = clean(input.lastName);
    const email = normalizeEmail(clean(input.email));
    const phone = clean(input.phone);
    const city = clean(input.city);
    const gender = parseGender(input.gender);
    const workExperience = parseWorkEntries(input.workExperience);
    const educationEntries = parseEducationEntries(input.educationEntries);
    const message = clean(input.message);
    const additionalInfo = clean(input.additionalInfo);
    const accountId = clean(input.accountId);

    if (!accountId) throw new Error("Connectez-vous pour postuler.");
    if (!firstName || !lastName) throw new Error("Prénom et nom requis.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Courriel invalide.");
    }
    if (phone.length < 7) throw new Error("Téléphone requis.");
    if (!city) throw new Error("Lieu de résidence requis.");
    if (!input.jobId || !input.jobTitle) throw new Error("Poste invalide.");
    if (!input.cv) throw new Error("Ajoutez votre CV.");
    if (!input.authorizedCanada) {
      throw new Error("L’autorisation de travailler au Canada est requise.");
    }

    const id = randomUUID();
    const cvUrl = await saveDoc(id, input.cv, "cv");
    let coverLetterUrl = "";
    let coverLetterName = "";
    if (input.coverLetter && input.coverLetter.size > 0) {
      coverLetterUrl = await saveDoc(id, input.coverLetter, "cover");
      coverLetterName = input.coverLetter.name.slice(0, 180);
    }

    const row: CareerApplication = {
      id,
      jobId: input.jobId,
      jobTitle: input.jobTitle,
      accountId,
      firstName,
      lastName,
      email,
      phone,
      city,
      gender,
      workExperience,
      educationEntries,
      message,
      additionalInfo,
      authorizedCanada: true,
      hasLicense: Boolean(input.hasLicense),
      cvUrl,
      cvName: input.cv.name.slice(0, 180),
      coverLetterUrl,
      coverLetterName,
      createdAt: new Date().toISOString(),
      read: false,
    };

    const rows = await readAll();
    rows.unshift(row);
    await writeAll(rows);
    return row;
  });
}

export async function markCareerApplicationRead(id: string, read: boolean) {
  return enqueue(async () => {
    const rows = await readAll();
    const index = rows.findIndex((row) => row.id === id);
    if (index < 0) throw new Error("Candidature introuvable.");
    rows[index] = { ...rows[index], read };
    await writeAll(rows);
    return rows[index];
  });
}
