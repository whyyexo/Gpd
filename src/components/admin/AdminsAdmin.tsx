"use client";

import { useCallback, useEffect, useState } from "react";

type ManagedAdmin = {
  email: string;
  addedAt: string;
  addedBy: string;
};

type AdminsPayload = {
  seed: string[];
  managed: ManagedAdmin[];
  all: string[];
};

export function AdminsAdmin() {
  const [data, setData] = useState<AdminsPayload | null>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const response = await fetch("/api/admin/admins");
    if (!response.ok) {
      setError("Impossible de charger les admins.");
      return;
    }
    setData((await response.json()) as AdminsPayload);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onAdd(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = (await response.json()) as AdminsPayload & {
        error?: string;
        already?: boolean;
        seed?: boolean;
      };
      if (!response.ok) {
        setError(body.error || "Ajout impossible.");
        return;
      }
      setData(body);
      setEmail("");
      if (body.already) {
        setMessage(
          body.seed
            ? "Ce courriel est déjà admin principal."
            : "Ce courriel est déjà dans la liste.",
        );
      } else {
        setMessage("Admin ajouté. La personne doit avoir un compte (même courriel).");
      }
    } catch {
      setError("Ajout impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function onRemove(target: string) {
    if (!confirm(`Retirer l’accès admin de ${target} ?`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/admins", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: target }),
      });
      const body = (await response.json()) as AdminsPayload & { error?: string };
      if (!response.ok) {
        setError(body.error || "Retrait impossible.");
        return;
      }
      setData(body);
      setMessage("Admin retiré.");
    } catch {
      setError("Retrait impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="text-[1.45rem] font-semibold tracking-[-0.03em]">Admins</h2>
      <p className="mt-2 text-[14px] text-black/50">
        Ajoute un courriel : la personne doit créer / avoir un compte Passiondynamik avec
        exactement ce courriel. Elle verra le bouton Admin et pourra entrer dans le panel.
      </p>

      <form onSubmit={onAdd} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1 text-[13px] font-medium text-black/70">
          Courriel
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="collegue@exemple.com"
            className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-black px-5 text-[13px] font-medium text-white disabled:opacity-45"
        >
          Ajouter
        </button>
      </form>

      {error ? <p className="mt-3 text-[13px] text-red-600">{error}</p> : null}
      {message ? <p className="mt-3 text-[13px] text-black/55">{message}</p> : null}

      <section className="mt-8">
        <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-black/40">
          Principaux (env)
        </h3>
        <ul className="mt-3 divide-y divide-black/6 rounded-2xl border border-black/8 bg-white">
          {(data?.seed ?? []).length === 0 ? (
            <li className="px-4 py-3 text-[14px] text-black/40">
              Aucun ADMIN_EMAILS configuré.
            </li>
          ) : (
            data?.seed.map((item) => (
              <li key={item} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="truncate text-[14px] font-medium">{item}</span>
                <span className="shrink-0 text-[12px] text-black/35">Protégé</span>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="mt-6">
        <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-black/40">
          Ajoutés
        </h3>
        <ul className="mt-3 divide-y divide-black/6 rounded-2xl border border-black/8 bg-white">
          {(data?.managed ?? []).length === 0 ? (
            <li className="px-4 py-3 text-[14px] text-black/40">Aucun admin ajouté.</li>
          ) : (
            data?.managed.map((item) => (
              <li key={item.email} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium">{item.email}</p>
                  <p className="truncate text-[12px] text-black/40">
                    Ajouté par {item.addedBy}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onRemove(item.email)}
                  className="shrink-0 text-[13px] font-medium text-black/45 hover:text-black disabled:opacity-45"
                >
                  Retirer
                </button>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
