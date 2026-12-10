import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { CAR_BRANDS } from "@/data/car-brands";
import { normalizeServiceName } from "@/data/project-services";
import {
  getAdminDb,
  hasFirebaseAdmin,
  isReadonlyRuntime,
} from "@/lib/firebase/admin";
import type {
  CarProject,
  ProjectInput,
  ProjectPhoto,
} from "@/lib/projects/types";

const DATA_FILE = path.join(process.cwd(), "data", "projects.json");
const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads", "projects");
const FIRESTORE_DOC = "app_data/projects";

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const MAX_BYTES = 12 * 1024 * 1024;

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>) {
  const run = writeQueue.then(task, task);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function normalizeProjects(parsed: unknown): CarProject[] {
  if (!Array.isArray(parsed)) return [];
  return parsed.map((project) => {
    const row = project as CarProject;
    return {
      ...row,
      brand: typeof row.brand === "string" ? row.brand : "",
      services: Array.isArray(row.services) ? row.services : [],
      extras: Array.isArray(row.extras) ? row.extras : [],
      banner: typeof row.banner === "string" ? row.banner : "",
      photos: Array.isArray(row.photos) ? row.photos : [],
    };
  });
}

async function readAllFromFile(): Promise<CarProject[]> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    return normalizeProjects(JSON.parse(raw) as unknown);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeAllToFile(projects: CarProject[]) {
  const tmp = `${DATA_FILE}.tmp`;
  await mkdir(path.dirname(DATA_FILE), { recursive: true });
  await writeFile(tmp, `${JSON.stringify(projects, null, 2)}\n`, "utf8");
  await rename(tmp, DATA_FILE);
}

async function readAllFromCloud(): Promise<CarProject[]> {
  const db = getAdminDb();
  if (!db) throw new Error("Firebase Admin n'est pas configuré sur cet hébergeur.");
  const snap = await db.doc(FIRESTORE_DOC).get();
  if (snap.exists) return normalizeProjects(snap.data()?.items);

  // Première fois sur Vercel : partir des projets déjà dans le déploiement.
  const seeded = await readAllFromFile();
  await db.doc(FIRESTORE_DOC).set({
    items: seeded,
    updatedAt: new Date().toISOString(),
    seededFromBundle: true,
  });
  return seeded;
}

async function writeAllToCloud(projects: CarProject[]) {
  const db = getAdminDb();
  if (!db) throw new Error("Firebase Admin n'est pas configuré sur cet hébergeur.");
  await db.doc(FIRESTORE_DOC).set({ items: projects, updatedAt: new Date().toISOString() });
}

async function readAll(): Promise<CarProject[]> {
  if (isReadonlyRuntime()) {
    if (!hasFirebaseAdmin()) {
      throw new Error(
        "Stockage cloud manquant : ajoute FIREBASE_ADMIN_CLIENT_EMAIL et FIREBASE_ADMIN_PRIVATE_KEY sur Vercel.",
      );
    }
    return readAllFromCloud();
  }
  return readAllFromFile();
}

async function writeAll(projects: CarProject[]) {
  if (isReadonlyRuntime()) {
    if (!hasFirebaseAdmin()) {
      throw new Error(
        "Stockage cloud manquant : ajoute FIREBASE_ADMIN_CLIENT_EMAIL et FIREBASE_ADMIN_PRIVATE_KEY sur Vercel.",
      );
    }
    await writeAllToCloud(projects);
    return;
  }
  await writeAllToFile(projects);
}

async function removeManagedFile(src: string) {
  if (!isManagedUpload(src)) return;
  if (isReadonlyRuntime()) return;
  const relative = src.replace(/^\//, "");
  await rm(path.join(process.cwd(), "public", relative), { force: true });
}

export function coverOf(project: CarProject) {
  return project.cover || project.photos[0]?.src || "";
}

export function projectHref(project: { id: string }) {
  return `/projets/${project.id}`;
}

export function heroOf(project: CarProject) {
  return project.banner || coverOf(project);
}

export async function listProjects() {
  const projects = await readAll();
  return projects.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listPublishedProjects() {
  const projects = await listProjects();
  return projects.filter((project) => project.published);
}

export async function listPublishedByBrand(brand: string) {
  const projects = await listPublishedProjects();
  return projects.filter((project) => project.brand === brand);
}

export function shuffleProjects<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function getProjectBySlug(slug: string) {
  const projects = await readAll();
  return projects.find((project) => project.id === slug || project.slug === slug) ?? null;
}

export async function getProjectById(id: string) {
  const projects = await readAll();
  return projects.find((project) => project.id === id) ?? null;
}

function cleanText(value: unknown, max: number) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function cleanBrand(value: unknown) {
  const brand = cleanText(value, 40);
  if (!brand) return "";
  if (!(CAR_BRANDS as readonly string[]).includes(brand)) {
    throw new Error("Choisis une marque dans la liste.");
  }
  return brand;
}

function cleanServices(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => normalizeServiceName(cleanText(item, 40)))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .filter((item, index, all) => all.indexOf(item) === index);
}

function allocateId(taken: Set<string>, requested?: string) {
  const raw = String(requested ?? "").trim();
  if (raw) {
    if (!/^[1-9]\d{0,4}$/.test(raw)) {
      throw new Error("Le numéro doit être entre 1 et 99999.");
    }
    if (taken.has(raw)) throw new Error("Ce numéro est déjà utilisé.");
    return raw;
  }

  const hasFreeFour = Array.from({ length: 9000 }, (_, index) => String(1000 + index)).some(
    (id) => !taken.has(id),
  );
  const span = hasFreeFour ? { min: 1000, max: 9999 } : { min: 10000, max: 99999 };

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const id = String(span.min + Math.floor(Math.random() * (span.max - span.min + 1)));
    if (!taken.has(id)) return id;
  }
  for (let n = span.min; n <= span.max; n += 1) {
    if (!taken.has(String(n))) return String(n);
  }
  throw new Error("Plus de numéro disponible.");
}

function cleanExtras(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanText(item, 80))
    .filter((item, index, all) => item.length > 0 && all.indexOf(item) === index)
    .slice(0, 24);
}

export async function createProject(input: ProjectInput) {
  return enqueue(async () => {
    const model = cleanText(input.model, 80);
    if (!model) throw new Error("Le modèle est requis.");

    const projects = await readAll();
    const id = allocateId(new Set(projects.map((project) => project.id)), input.publicId);
    const project: CarProject = {
      id,
      slug: id,
      model,
      brand: cleanBrand(input.brand),
      year: cleanText(input.year, 8),
      summary: cleanText(input.summary, 400),
      services: cleanServices(input.services),
      extras: cleanExtras(input.extras),
      cover: "",
      banner: "",
      photos: [],
      published: Boolean(input.published),
      createdAt: new Date().toISOString(),
    };

    projects.push(project);
    await writeAll(projects);
    return project;
  });
}

export async function updateProject(id: string, input: ProjectInput) {
  return enqueue(async () => {
    const projects = await readAll();
    const index = projects.findIndex((project) => project.id === id);
    if (index < 0) return null;

    const current = projects[index];
    const model = cleanText(input.model, 80);
    if (!model) throw new Error("Le modèle est requis.");

    const next: CarProject = {
      ...current,
      model,
      brand: cleanBrand(input.brand),
      year: cleanText(input.year, 8),
      summary: cleanText(input.summary, 400),
      services: cleanServices(input.services),
      extras: cleanExtras(input.extras),
      published: Boolean(input.published),
    };

    projects[index] = next;
    await writeAll(projects);
    return next;
  });
}

export async function deleteProject(id: string) {
  return enqueue(async () => {
    const projects = await readAll();
    const current = projects.find((project) => project.id === id);
    if (!current) return false;

    await writeAll(projects.filter((project) => project.id !== id));
    if (!isReadonlyRuntime()) {
      await rm(path.join(UPLOAD_ROOT, id), { recursive: true, force: true });
    }
    return true;
  });
}

export function isManagedUpload(src: string) {
  return src.startsWith("/uploads/projects/");
}

async function saveImageLocal(projectId: string, file: File, bytes: Buffer, ext: string) {
  const filename = `${randomUUID()}.${ext}`;
  const dir = path.join(UPLOAD_ROOT, projectId);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), bytes);
  return `/uploads/projects/${projectId}/${filename}`;
}

async function saveImageCloud(projectId: string, file: File, bytes: Buffer, ext: string) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN manquant : configure un Blob Store Vercel pour les photos de projets.",
    );
  }

  const filename = `${randomUUID()}.${ext}`;
  const pathname = `projects/${projectId}/${filename}`;
  const blob = await put(pathname, bytes, {
    access: "public",
    contentType: file.type,
    token: process.env.BLOB_READ_WRITE_TOKEN,
    addRandomSuffix: false,
  });
  return blob.url;
}

async function saveImage(projectId: string, file: File) {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Format accepté : JPG, PNG, WebP ou AVIF.");
  if (file.size > MAX_BYTES) throw new Error("Image trop lourde (12 Mo max).");

  const bytes = Buffer.from(await file.arrayBuffer());
  if (isReadonlyRuntime()) {
    return saveImageCloud(projectId, file, bytes, ext);
  }
  return saveImageLocal(projectId, file, bytes, ext);
}

export async function addProjectPhotos(
  id: string,
  files: File[],
  options: { asCover?: boolean; asBanner?: boolean; kind?: "process" | "result" } = {},
) {
  return enqueue(async () => {
    const projects = await readAll();
    const index = projects.findIndex((project) => project.id === id);
    if (index < 0) return null;

    const project = projects[index];
    const saved: ProjectPhoto[] = [];

    for (const file of files) {
      if (!file || file.size === 0) continue;
      const src = await saveImage(id, file);
      saved.push({
        id: randomUUID(),
        src,
        alt: project.model,
        kind: options.kind === "process" ? "process" : "result",
      });
    }

    if (saved.length === 0) return project;

    const coverFile = saved[saved.length - 1];
    const single = options.asCover || options.asBanner;
    const next: CarProject = options.asBanner
      ? {
          ...project,
          banner: coverFile.src,
        }
      : options.asCover
        ? {
            ...project,
            cover: coverFile.src,
          }
        : {
            ...project,
            photos: [...project.photos, ...saved],
            cover: project.cover || saved[0].src,
          };

    if (single) {
      for (const extra of saved.slice(0, -1)) {
        await removeManagedFile(extra.src);
      }
    }

    projects[index] = next;
    await writeAll(projects);

    const replaced = options.asBanner ? project.banner : options.asCover ? project.cover : "";
    const kept = options.asBanner ? next.banner : options.asCover ? next.cover : "";
    if ((options.asBanner || options.asCover) && replaced && replaced !== kept) {
      const stillUsed =
        next.cover === replaced ||
        next.banner === replaced ||
        next.photos.some((photo) => photo.src === replaced);
      if (!stillUsed) await removeManagedFile(replaced);
    }

    return next;
  });
}

export async function removeProjectPhoto(id: string, photoId: string) {
  return enqueue(async () => {
    const projects = await readAll();
    const index = projects.findIndex((project) => project.id === id);
    if (index < 0) return null;

    const project = projects[index];
    const photo = project.photos.find((item) => item.id === photoId);
    if (!photo) return project;

    const photos = project.photos.filter((item) => item.id !== photoId);
    const next: CarProject = {
      ...project,
      photos,
      cover: project.cover === photo.src ? photos[0]?.src ?? "" : project.cover,
    };

    projects[index] = next;
    await writeAll(projects);
    await removeManagedFile(photo.src);

    return next;
  });
}
