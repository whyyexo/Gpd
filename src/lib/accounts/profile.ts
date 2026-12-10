import { randomUUID } from "node:crypto";
import type { AccountEvent, AccountProfile, PublicAccount } from "@/lib/accounts/types";
import { readStoredJson, writeStoredJson } from "@/lib/storage/persist";

const STORE = { file: "accounts.json", doc: "accounts" };

let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>) {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

const MAX_EVENTS = 60;

async function readAll(): Promise<AccountProfile[]> {
  const parsed = (await readStoredJson(STORE).catch(() => undefined)) as
    | AccountProfile[]
    | undefined;
  if (!Array.isArray(parsed)) return [];
  return parsed.map((account) => ({
    ...account,
    forfaits: Array.isArray(account.forfaits) ? account.forfaits : [],
    events: Array.isArray(account.events) ? account.events : [],
  }));
}

async function writeAll(accounts: AccountProfile[]) {
  for (const account of accounts) {
    if (account.events.length > MAX_EVENTS) {
      account.events = account.events.slice(-MAX_EVENTS);
    }
  }
  // Login must never fail because the profile log could not be saved.
  await writeStoredJson(STORE, accounts).catch(() => undefined);
}

function event(type: AccountEvent["type"], label: string): AccountEvent {
  return { id: randomUUID(), at: new Date().toISOString(), type, label };
}

export function toPublic(account: AccountProfile): PublicAccount {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    createdAt: account.createdAt,
    forfaits: account.forfaits,
    events: account.events,
  };
}

export async function ensureProfile(input: { id: string; name: string; email: string }) {
  return enqueue(async () => {
    const accounts = await readAll();
    let profile = accounts.find((account) => account.id === input.id);
    if (!profile) {
      profile = {
        id: input.id,
        name: input.name,
        email: input.email,
        createdAt: new Date().toISOString(),
        forfaits: [],
        events: [event("signup", "Compte enregistré")],
      };
      accounts.push(profile);
      await writeAll(accounts);
    } else if (input.name || input.email) {
      const changed = profile.name !== input.name || profile.email !== input.email;
      if (input.name) profile.name = input.name;
      if (input.email) profile.email = input.email;
      if (changed) await writeAll(accounts);
    }
    return toPublic(profile);
  });
}

export async function rememberAccount(
  input: { id: string; name: string; email: string },
  reason: "signup" | "login" | "google",
) {
  return enqueue(async () => {
    const accounts = await readAll();
    const now = new Date().toISOString();
    let profile = accounts.find((account) => account.id === input.id);

    if (!profile) {
      profile = {
        id: input.id,
        name: input.name,
        email: input.email,
        createdAt: now,
        forfaits: [],
        events: [
          event(
            "signup",
            reason === "google" ? "Compte créé avec Google" : "Compte créé",
          ),
        ],
      };
      accounts.push(profile);
    } else {
      if (input.name) profile.name = input.name;
      if (input.email) profile.email = input.email;
      const last = profile.events.at(-1);
      const recentLogin =
        last?.type === "login" && Date.now() - Date.parse(last.at) < 60 * 60 * 1000;
      if (reason !== "signup" && !recentLogin) {
        profile.events.push(
          event("login", reason === "google" ? "Connexion Google" : "Connexion"),
        );
      }
    }

    await writeAll(accounts);
    return toPublic(profile);
  });
}

export async function recordAccountEvent(
  accountId: string,
  type: AccountEvent["type"],
  label: string,
) {
  return enqueue(async () => {
    const accounts = await readAll();
    const profile = accounts.find((account) => account.id === accountId);
    if (!profile) return null;
    profile.events.push(event(type, label));
    await writeAll(accounts);
    return toPublic(profile);
  });
}

export async function addForfait(
  accountId: string,
  input: { name: string; note?: string },
) {
  return enqueue(async () => {
    const name = input.name.trim();
    if (!name) throw new Error("Le forfait a besoin d'un nom.");
    const accounts = await readAll();
    const profile = accounts.find((account) => account.id === accountId);
    if (!profile) return null;
    const purchasedAt = new Date().toISOString();
    profile.forfaits.push({
      id: randomUUID(),
      name,
      note: input.note?.trim() ?? "",
      purchasedAt,
    });
    profile.events.push(event("forfait", `Forfait · ${name}`));
    await writeAll(accounts);
    return toPublic(profile);
  });
}
