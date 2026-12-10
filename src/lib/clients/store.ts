import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { PROJECT_SERVICES, normalizeServiceName } from "@/data/project-services";
import type {
  Client,
  ClientInput,
  ClientMessage,
  ClientNote,
  ClientStatus,
  PreferredContact,
} from "@/lib/clients/types";
import { CLIENT_STATUSES } from "@/lib/clients/types";
import {
  getAdminDb,
  hasFirebaseAdmin,
  isReadonlyRuntime,
} from "@/lib/firebase/admin";

const DATA_FILE = path.join(process.cwd(), "data", "clients.json");
const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads", "soumissions");
const FIRESTORE_DOC = "app_data/clients";

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_PHOTOS = 6;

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

function isPreferred(value: unknown): value is PreferredContact {
  return value === "telephone" || value === "courriel" || value === "texto";
}

function isClientStatus(value: unknown): value is ClientStatus {
  return CLIENT_STATUSES.some((item) => item.id === value);
}

function normalizeClients(parsed: unknown): Client[] {
  if (!Array.isArray(parsed)) return [];
  return parsed.map((client) => {
    const row = client as Client;
    return {
      ...row,
      accountId: row.accountId ?? null,
      status: isClientStatus(row.status) ? row.status : "nouveau",
      messages: Array.isArray(row.messages)
        ? row.messages.map((message) => ({
            ...message,
            services: Array.isArray(message.services) ? message.services : [],
          }))
        : [],
      notes: Array.isArray(row.notes)
        ? row.notes
            .filter(
              (note): note is ClientNote =>
                Boolean(note) &&
                typeof note.id === "string" &&
                typeof note.createdAt === "string" &&
                typeof note.text === "string",
            )
            .map((note) => ({
              id: note.id,
              createdAt: note.createdAt,
              text: note.text,
            }))
        : [],
      preferredContact: isPreferred(row.preferredContact)
        ? row.preferredContact
        : "telephone",
    };
  });
}

async function readAllFromFile(): Promise<Client[]> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    return normalizeClients(JSON.parse(raw) as unknown);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeAllToFile(clients: Client[]) {
  const tmp = `${DATA_FILE}.tmp`;
  await mkdir(path.dirname(DATA_FILE), { recursive: true });
  await writeFile(tmp, `${JSON.stringify(clients, null, 2)}\n`, "utf8");
  await rename(tmp, DATA_FILE);
}

async function readAllFromCloud(): Promise<Client[]> {
  const db = getAdminDb();
  if (!db) throw new Error("Firebase Admin n'est pas configuré sur cet hébergeur.");
  const snap = await db.doc(FIRESTORE_DOC).get();
  if (!snap.exists) return [];
  return normalizeClients(snap.data()?.items);
}

async function writeAllToCloud(clients: Client[]) {
  const db = getAdminDb();
  if (!db) throw new Error("Firebase Admin n'est pas configuré sur cet hébergeur.");
  await db.doc(FIRESTORE_DOC).set({ items: clients, updatedAt: new Date().toISOString() });
}

async function readAll(): Promise<Client[]> {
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

async function writeAll(clients: Client[]) {
  if (isReadonlyRuntime()) {
    if (!hasFirebaseAdmin()) {
      throw new Error(
        "Stockage cloud manquant : ajoute FIREBASE_ADMIN_CLIENT_EMAIL et FIREBASE_ADMIN_PRIVATE_KEY sur Vercel.",
      );
    }
    await writeAllToCloud(clients);
    return;
  }
  await writeAllToFile(clients);
}

async function savePhotoLocal(clientId: string, file: File, bytes: Buffer, ext: string) {
  const filename = `${randomUUID()}.${ext}`;
  const dir = path.join(UPLOAD_ROOT, clientId);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), bytes);
  return `/uploads/soumissions/${clientId}/${filename}`;
}

async function savePhotoCloud(clientId: string, file: File, bytes: Buffer, ext: string) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN manquant : configure un Blob Store Vercel pour les photos de soumission.",
    );
  }

  const filename = `${randomUUID()}.${ext}`;
  const pathname = `soumissions/${clientId}/${filename}`;
  const blob = await put(pathname, bytes, {
    access: "public",
    contentType: file.type,
    token: process.env.BLOB_READ_WRITE_TOKEN,
    addRandomSuffix: false,
  });
  return blob.url;
}

async function savePhoto(clientId: string, file: File) {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Format accepté : JPG, PNG, WebP ou AVIF.");
  if (file.size > MAX_BYTES) throw new Error("Image trop lourde (5 Mo max).");

  const bytes = Buffer.from(await file.arrayBuffer());

  if (isReadonlyRuntime()) {
    return savePhotoCloud(clientId, file, bytes, ext);
  }

  return savePhotoLocal(clientId, file, bytes, ext);
}

export async function listClients() {
  const clients = await readAll();
  return clients.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getClientById(id: string) {
  const clients = await readAll();
  return clients.find((client) => client.id === id) ?? null;
}

/** Soumissions liées à un compte (par accountId ou courriel). */
export async function listClientsForAccount(accountId: string, email: string) {
  const needle = normalizeEmail(email);
  const clients = await listClients();
  return clients.filter(
    (client) =>
      client.accountId === accountId || normalizeEmail(client.email) === needle,
  );
}

export async function searchClients(query: string) {
  const needle = query.trim().toLowerCase();
  const clients = await listClients();
  if (!needle) return clients;
  return clients.filter((client) => {
    const hay = [
      client.name,
      client.email,
      client.phone,
      client.status,
      ...client.messages.flatMap((message) => [
        message.text,
        message.vehicle.year,
        message.vehicle.brand,
        message.vehicle.model,
        ...(message.services ?? []),
      ]),
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(needle);
  });
}

export async function updateClientStatus(id: string, status: ClientStatus) {
  if (!isClientStatus(status)) throw new Error("État invalide.");
  return enqueue(async () => {
    const clients = await readAll();
    const index = clients.findIndex((client) => client.id === id);
    if (index < 0) throw new Error("Client introuvable.");
    const now = new Date().toISOString();
    clients[index] = {
      ...clients[index],
      status,
      updatedAt: now,
    };
    await writeAll(clients);
    return clients[index];
  });
}

export async function addClientNote(id: string, text: string) {
  const trimmed = text.trim();
  if (!trimmed) throw new Error("Écris une note.");
  if (trimmed.length > 4000) throw new Error("Note trop longue.");

  return enqueue(async () => {
    const clients = await readAll();
    const index = clients.findIndex((client) => client.id === id);
    if (index < 0) throw new Error("Client introuvable.");
    const now = new Date().toISOString();
    const note: ClientNote = {
      id: randomUUID(),
      createdAt: now,
      text: trimmed,
    };
    const existing = Array.isArray(clients[index].notes) ? clients[index].notes : [];
    clients[index] = {
      ...clients[index],
      notes: [note, ...existing],
      updatedAt: now,
    };
    await writeAll(clients);
    return clients[index];
  });
}

export async function submitSoumission(input: ClientInput) {
  return enqueue(async () => {
    const name = input.name.trim();
    const email = normalizeEmail(input.email);
    const phone = input.phone.trim();
    const text = input.message.trim();
    const year = input.year.trim();
    const brand = input.brand.trim();
    const model = input.model.trim();
    const preferredContact = isPreferred(input.preferredContact)
      ? input.preferredContact
      : null;

    if (!name) throw new Error("Indiquez votre nom.");
    if (!email.includes("@")) throw new Error("Courriel invalide.");
    if (!phone) throw new Error("Indiquez votre téléphone.");
    if (!preferredContact) throw new Error("Choisissez un moyen de contact.");
    if (!year) throw new Error("Indiquez l'année.");
    if (!brand) throw new Error("Indiquez la marque.");
    if (!model) throw new Error("Indiquez le modèle.");
    if (!text) throw new Error("Écrivez un message.");

    const services = [
      ...new Set(
        (input.services ?? [])
          .map((item) => normalizeServiceName(item.trim()))
          .filter((item): item is (typeof PROJECT_SERVICES)[number] => Boolean(item)),
      ),
    ];
    if ((input.services ?? []).some((item) => item.trim() && !normalizeServiceName(item.trim()))) {
      throw new Error("Service invalide.");
    }

    const files = (input.photos ?? []).filter((file) => file && file.size > 0).slice(0, MAX_PHOTOS);
    for (const file of files) {
      if (!IMAGE_TYPES[file.type]) throw new Error("Format accepté : JPG, PNG, WebP ou AVIF.");
      if (file.size > MAX_BYTES) throw new Error("Image trop lourde (5 Mo max).");
    }

    const clients = await readAll();
    const now = new Date().toISOString();
    let client = clients.find((item) => normalizeEmail(item.email) === email) ?? null;

    if (!client) {
      client = {
        id: randomUUID(),
        name,
        email,
        phone,
        preferredContact,
        accountId: input.accountId ?? null,
        status: "nouveau",
        createdAt: now,
        updatedAt: now,
        messages: [],
        notes: [],
      };
      clients.unshift(client);
    } else {
      client.name = name;
      client.phone = phone;
      client.preferredContact = preferredContact;
      if (input.accountId) client.accountId = input.accountId;
      if (!isClientStatus(client.status)) client.status = "nouveau";
      if (!Array.isArray(client.notes)) client.notes = [];
      // Nouvelle demande → remonte en « Nouveau » sauf si déjà en cours / fait.
      if (client.status !== "en_cours" && client.status !== "fait") {
        client.status = "nouveau";
      }
      client.updatedAt = now;
    }

    const photos: string[] = [];
    for (const file of files) {
      photos.push(await savePhoto(client.id, file));
    }

    const message: ClientMessage = {
      id: randomUUID(),
      createdAt: now,
      text,
      preferredContact,
      vehicle: { year, brand, model },
      services,
      photos,
    };
    client.messages = [message, ...client.messages];
    client.updatedAt = now;

    const index = clients.findIndex((item) => item.id === client.id);
    if (index >= 0) clients[index] = client;
    await writeAll(clients);
    return client;
  });
}

export { MAX_PHOTOS, MAX_BYTES, IMAGE_TYPES };
