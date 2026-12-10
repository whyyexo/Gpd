import { readStoredJson, writeStoredJson } from "@/lib/storage/persist";

const STORE = { file: "admins.json", doc: "admins" };

export type AdminRecord = {
  email: string;
  addedAt: string;
  addedBy: string;
};

type AdminsFile = {
  emails: AdminRecord[];
};

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>) {
  const run = writeQueue.then(task, task);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Courriels bootstrap (env) — toujours admin, non retirables via l’UI. */
export function seedAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(/[,;\s]+/)
    .map(normalizeEmail)
    .filter(Boolean);
}

async function readFileRecords(): Promise<AdminRecord[]> {
  const parsed = (await readStoredJson(STORE)) as AdminsFile | string[] | undefined;
  if (parsed == null) return [];
  if (Array.isArray(parsed)) {
    return parsed
      .filter((email): email is string => typeof email === "string")
      .map((email) => ({
        email: normalizeEmail(email),
        addedAt: new Date(0).toISOString(),
        addedBy: "legacy",
      }));
  }
  if (!parsed || !Array.isArray(parsed.emails)) return [];
  return parsed.emails
    .filter((row) => row && typeof row.email === "string")
    .map((row) => ({
      email: normalizeEmail(row.email),
      addedAt: typeof row.addedAt === "string" ? row.addedAt : new Date(0).toISOString(),
      addedBy: typeof row.addedBy === "string" ? row.addedBy : "unknown",
    }));
}

async function writeFileRecords(emails: AdminRecord[]) {
  const body: AdminsFile = { emails };
  await writeStoredJson(STORE, body);
}

export async function listManagedAdmins() {
  const records = await readFileRecords();
  const seed = new Set(seedAdminEmails());
  return records.filter((row) => !seed.has(row.email));
}

export async function listAllAdminEmails() {
  const seed = seedAdminEmails();
  const managed = await listManagedAdmins();
  const seen = new Set<string>();
  const all: string[] = [];
  for (const email of [...seed, ...managed.map((row) => row.email)]) {
    if (seen.has(email)) continue;
    seen.add(email);
    all.push(email);
  }
  return all;
}

export async function isAdminEmail(email: string | null | undefined) {
  if (!email) return false;
  const normalized = normalizeEmail(email);
  const all = await listAllAdminEmails();
  return all.includes(normalized);
}

export async function addAdmin(email: string, addedBy: string) {
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) {
    throw new Error("Courriel invalide.");
  }
  if (seedAdminEmails().includes(normalized)) {
    return { email: normalized, already: true as const, seed: true as const };
  }

  return enqueue(async () => {
    const records = await readFileRecords();
    if (records.some((row) => row.email === normalized)) {
      return { email: normalized, already: true as const, seed: false as const };
    }
    records.push({
      email: normalized,
      addedAt: new Date().toISOString(),
      addedBy: normalizeEmail(addedBy) || "admin",
    });
    await writeFileRecords(records);
    return { email: normalized, already: false as const, seed: false as const };
  });
}

export async function removeAdmin(email: string) {
  const normalized = normalizeEmail(email);
  if (seedAdminEmails().includes(normalized)) {
    throw new Error("Ce courriel est un admin principal (ADMIN_EMAILS) et ne peut pas être retiré ici.");
  }

  return enqueue(async () => {
    const records = await readFileRecords();
    const next = records.filter((row) => row.email !== normalized);
    if (next.length === records.length) return false;
    await writeFileRecords(next);
    return true;
  });
}
