import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { getAdminDb, isReadonlyRuntime } from "@/lib/firebase/admin";
import type { ContactMessage, ContactTopic } from "@/lib/contact/types";

const FILE = path.join(process.cwd(), "data", "contacts.json");
const TMP = "/tmp/passiondynamik-contacts.json";
const COLLECTION = "contact_messages";

type GlobalStore = {
  rows: ContactMessage[];
  loaded: boolean;
  loading?: Promise<void>;
};

function mem(): GlobalStore {
  const g = globalThis as typeof globalThis & { __pdContacts?: GlobalStore };
  if (!g.__pdContacts) g.__pdContacts = { rows: [], loaded: false };
  return g.__pdContacts;
}

function storeFile() {
  return isReadonlyRuntime() ? TMP : FILE;
}

async function load() {
  const store = mem();
  if (store.loaded) return;
  if (store.loading) return store.loading;
  store.loading = (async () => {
    try {
      const raw = await readFile(storeFile(), "utf8");
      const parsed = JSON.parse(raw) as ContactMessage[];
      store.rows = Array.isArray(parsed) ? parsed : [];
    } catch {
      store.rows = [];
    }
    store.loaded = true;
  })();
  return store.loading;
}

async function persist(rows: ContactMessage[]) {
  const file = storeFile();
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.tmp`;
  await writeFile(temporary, `${JSON.stringify(rows, null, 2)}\n`);
  await rename(temporary, file);
}

async function persistCloud(row: ContactMessage) {
  const db = getAdminDb();
  if (!db) return false;
  await db.collection(COLLECTION).doc(row.id).set(row);
  return true;
}

async function listCloud(): Promise<ContactMessage[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db
      .collection(COLLECTION)
      .orderBy("createdAt", "desc")
      .limit(500)
      .get();
    return snap.docs.map((doc) => doc.data() as ContactMessage);
  } catch {
    return [];
  }
}

export type CreateContactInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  topic: ContactTopic;
  message: string;
  source?: string;
};

export async function createContactMessage(input: CreateContactInput) {
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const email = input.email.trim().toLowerCase();
  const message = input.message.trim();
  const phone = input.phone.trim();

  if (!firstName || !lastName) throw new Error("Indiquez votre prénom et votre nom.");
  if (!email.includes("@")) throw new Error("Courriel invalide.");
  if (phone.length < 7) throw new Error("Indiquez un numéro de téléphone.");
  if (message.length < 4) throw new Error("Écrivez un court message.");

  const row: ContactMessage = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    firstName,
    lastName,
    email,
    phone,
    topic: input.topic,
    message,
    read: false,
    source: input.source,
  };

  const cloud = await persistCloud(row).catch(() => false);
  await load();
  const store = mem();
  store.rows = [row, ...store.rows].slice(0, 1000);
  if (!cloud) {
    try {
      await persist(store.rows);
    } catch {
      // memory only on read-only without Firestore
    }
  }
  return row;
}

export async function listContactMessages() {
  const cloud = await listCloud();
  await load();
  const local = mem().rows;
  const byId = new Map<string, ContactMessage>();
  for (const row of [...local, ...cloud]) byId.set(row.id, row);
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function setContactRead(id: string, read: boolean) {
  await load();
  const store = mem();
  const index = store.rows.findIndex((row) => row.id === id);
  if (index >= 0) {
    store.rows[index] = { ...store.rows[index], read };
    await persist(store.rows).catch(() => undefined);
  }
  const db = getAdminDb();
  if (db) {
    await db.collection(COLLECTION).doc(id).set({ read }, { merge: true }).catch(() => undefined);
  }
  return store.rows[index] ?? null;
}
