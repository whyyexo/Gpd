"use client";

import {
  AdminPhotoLightbox,
  type AdminPhoto,
} from "@/components/admin/AdminPhotoLightbox";
import { scrollAdminToTop } from "@/components/admin/AdminMobileBack";
import { BubbleButton } from "@/components/ui/BubbleButton";
import {
  CLIENT_STATUSES,
  type Client,
  type ClientStatus,
  type PreferredContact,
} from "@/lib/clients/types";
import { useCallback, useEffect, useMemo, useState } from "react";

function preferredLabel(value: PreferredContact) {
  if (value === "courriel") return "Courriel";
  if (value === "texto") return "Texto";
  return "Téléphone";
}

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("fr-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function vehiclesOf(client: Client) {
  const seen = new Set<string>();
  const list: Array<{ year: string; brand: string; model: string }> = [];
  for (const message of client.messages) {
    const key = `${message.vehicle.year}|${message.vehicle.brand}|${message.vehicle.model}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    list.push(message.vehicle);
  }
  return list;
}

function latestVehicle(client: Client) {
  const vehicle = client.messages[0]?.vehicle;
  if (!vehicle) return "—";
  return `${vehicle.year} ${vehicle.brand} ${vehicle.model}`;
}

function requestAt(client: Client) {
  return client.messages[0]?.createdAt || client.createdAt;
}

function statusMeta(status: ClientStatus) {
  return CLIENT_STATUSES.find((item) => item.id === status) ?? CLIENT_STATUSES[0];
}

function statusToneClass(tone: (typeof CLIENT_STATUSES)[number]["tone"]) {
  if (tone === "green") return "bg-[#cdfee1] text-[#0c5132]";
  if (tone === "blue") return "bg-[#e0f0ff] text-[#00527c]";
  if (tone === "amber") return "bg-[#fff1c2] text-[#5e4200]";
  if (tone === "orange") return "bg-[#ffd6a4] text-[#5c2100]";
  if (tone === "red") return "bg-[#fedad9] text-[#8e1b13]";
  return "bg-[#e3e3e3] text-[#4a4a4a]";
}

export function ClientAdmin() {
  const [query, setQuery] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<ClientStatus | "all">("all");
  const [noteDraft, setNoteDraft] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxPhotos, setLightboxPhotos] = useState<AdminPhoto[]>([]);

  const load = useCallback(async (q: string) => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    const response = await fetch(`/api/admin/clients?${params.toString()}`);
    const data = (await response.json().catch(() => null)) as {
      clients?: Client[];
      error?: string;
    } | null;
    setLoading(false);
    if (!response.ok) {
      setError(data?.error ?? "Chargement impossible.");
      return;
    }
    setClients(data?.clients ?? []);
  }, []);

  useEffect(() => {
    void load("");
  }, [load]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      void load(query);
    }, 220);
    return () => window.clearTimeout(handle);
  }, [query, load]);

  const selected = useMemo(
    () => clients.find((client) => client.id === selectedId) ?? null,
    [clients, selectedId],
  );

  const statusCounts = useMemo(() => {
    const counts = new Map<ClientStatus, number>();
    for (const client of clients) {
      counts.set(client.status, (counts.get(client.status) ?? 0) + 1);
    }
    return counts;
  }, [clients]);

  const visible = useMemo(
    () =>
      statusFilter === "all"
        ? clients
        : clients.filter((client) => client.status === statusFilter),
    [clients, statusFilter],
  );

  useEffect(() => {
    setLightboxIndex(null);
    setLightboxPhotos([]);
    setNoteDraft("");
    scrollAdminToTop();
  }, [selected?.id]);

  async function setStatus(id: string, status: ClientStatus) {
    setSavingId(id);
    setError("");
    const response = await fetch("/api/admin/clients", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = (await response.json().catch(() => null)) as {
      client?: Client;
      error?: string;
    } | null;
    setSavingId(null);
    if (!response.ok || !data?.client) {
      setError(data?.error ?? "Mise à jour impossible.");
      return;
    }
    setClients((prev) =>
      prev.map((client) => (client.id === id ? data.client! : client)),
    );
  }

  async function addNote(id: string) {
    const text = noteDraft.trim();
    if (!text) return;
    setNoteSaving(true);
    setError("");
    const response = await fetch("/api/admin/clients", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, note: text }),
    });
    const data = (await response.json().catch(() => null)) as {
      client?: Client;
      error?: string;
    } | null;
    setNoteSaving(false);
    if (!response.ok || !data?.client) {
      setError(data?.error ?? "Note impossible.");
      return;
    }
    setNoteDraft("");
    setClients((prev) =>
      prev.map((client) => (client.id === id ? data.client! : client)),
    );
  }

  function openMessagePhotos(photos: string[], startSrc: string) {
    const list = photos.map((src) => ({ src }));
    const index = list.findIndex((photo) => photo.src === startSrc);
    setLightboxPhotos(list);
    setLightboxIndex(index >= 0 ? index : 0);
  }

  return (
    <>
      {!selected ? (
        <div className="flex h-full min-h-[60vh] flex-col">
          <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
            <div className="relative min-w-[220px] flex-1">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-black/35">
                ⌕
              </span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher des clients"
                className="h-9 w-full rounded-full border-0 bg-[#f2f2f2] pr-3 pl-9 text-[14px] tracking-[-0.1px] outline-none transition-[background-color] duration-[120ms] hover:bg-[#e8e8e8] focus:bg-[#e8e8e8] focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
              />
            </div>
            <p className="text-[12px] text-black/40 max-sm:hidden">
              {loading ? "Chargement…" : `${visible.length} client${visible.length > 1 ? "s" : ""}`}
            </p>
          </div>

          <div className="flex gap-1.5 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:px-5">
            {[{ id: "all" as const, label: "Tous", count: clients.length }, ...CLIENT_STATUSES.map((item) => ({
              id: item.id,
              label: item.label,
              count: statusCounts.get(item.id) ?? 0,
            }))].map((item) => {
              const active = statusFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStatusFilter(item.id)}
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium tracking-[-0.1px] transition-[background-color] duration-[120ms] ${
                    active ? "bg-black text-white" : "bg-[#f2f2f2] text-black/70 hover:bg-[#e8e8e8]"
                  }`}
                >
                  {item.label}
                  <span className={active ? "text-white/60" : "text-black/35"}>{item.count}</span>
                </button>
              );
            })}
          </div>

          {error ? (
            <p className="px-4 py-2 text-[13px] text-[#9b1c1c] sm:px-5">{error}</p>
          ) : null}

          <ul className="border-t border-black/6 md:hidden">
            {loading && clients.length === 0 ? (
              <li className="px-4 py-12 text-center text-[13px] text-black/40">Chargement…</li>
            ) : visible.length === 0 ? (
              <li className="px-4 py-12 text-center text-[13px] text-black/40">Aucun client.</li>
            ) : (
              visible.map((client) => {
                const meta = statusMeta(client.status);
                return (
                  <li key={client.id} className="border-b border-black/5">
                    <button
                      type="button"
                      onClick={() => setSelectedId(client.id)}
                      className="flex w-full flex-col gap-1.5 px-4 py-3.5 text-left active:bg-[#fafafa]"
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate text-[15px] font-medium tracking-[-0.1px]">
                          {client.name}
                        </span>
                        <span className="shrink-0 text-[12px] text-black/40">
                          {formatWhen(requestAt(client))}
                        </span>
                      </span>
                      <span className="flex items-center justify-between gap-3">
                        <span className="truncate text-[13px] text-black/55">
                          {latestVehicle(client)}
                        </span>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-[12px] font-medium ${statusToneClass(meta.tone)}`}
                        >
                          {meta.label}
                        </span>
                      </span>
                      {(client.notes?.length ?? 0) > 0 ? (
                        <span className="truncate text-[12px] text-black/40">
                          Note : {client.notes[0].text}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })
            )}
          </ul>

          <div className="min-h-0 flex-1 overflow-x-auto max-md:hidden">
            <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-y border-black/6 text-[12px] text-black/45">
                  <th className="px-4 py-2.5 font-medium sm:px-5">Nom</th>
                  <th className="px-4 py-2.5 font-medium">État</th>
                  <th className="px-4 py-2.5 font-medium">Véhicule</th>
                  <th className="px-4 py-2.5 font-medium">Demande</th>
                  <th className="px-4 py-2.5 font-medium sm:px-5">Compte</th>
                </tr>
              </thead>
              <tbody>
                {loading && clients.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-black/40">
                      Chargement…
                    </td>
                  </tr>
                ) : visible.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-black/40">
                      Aucun client.
                    </td>
                  </tr>
                ) : (
                  visible.map((client) => {
                    const meta = statusMeta(client.status);
                    return (
                      <tr
                        key={client.id}
                        onClick={() => setSelectedId(client.id)}
                        className="cursor-pointer border-b border-black/5 transition-[background-color] duration-[120ms] hover:bg-[#fafafa]"
                      >
                        <td className="px-4 py-3 sm:px-5">
                          <p className="font-medium tracking-[-0.1px] text-black">{client.name}</p>
                          <p className="mt-0.5 text-[12px] text-black/45">{client.email}</p>
                        </td>
                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={client.status}
                            disabled={savingId === client.id}
                            onChange={(e) =>
                              void setStatus(client.id, e.target.value as ClientStatus)
                            }
                            className={`h-8 max-w-[11.5rem] rounded-md border-0 px-2 text-[12px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] ${statusToneClass(meta.tone)}`}
                          >
                            {CLIENT_STATUSES.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-black/70">{latestVehicle(client)}</td>
                        <td className="px-4 py-3 text-black/55">
                          {formatWhen(requestAt(client))}
                        </td>
                        <td className="px-4 py-3 sm:px-5">
                          <span
                            className={`inline-flex rounded-md px-2 py-0.5 text-[12px] font-medium ${
                              client.accountId
                                ? "bg-[#cdfee1] text-[#0c5132]"
                                : "bg-[#e3e3e3] text-[#4a4a4a]"
                            }`}
                          >
                            {client.accountId ? "Oui" : "Non"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex min-h-full flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/6 px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-3 max-lg:w-full max-lg:flex-col max-lg:items-start">
              <BubbleButton
                type="button"
                variant="secondary"
                size="compact"
                onClick={() => setSelectedId(null)}
              >
                ← Clients
              </BubbleButton>
              <div className="min-w-0 max-lg:w-full">
                <h2 className="truncate text-[1.05rem] font-semibold tracking-[-0.02em] max-lg:text-[1.3rem]">
                  {selected.name}
                </h2>
                <p className="truncate text-[12px] text-black/45">
                  {selected.email} · {selected.phone}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 max-lg:grid max-lg:w-full max-lg:grid-cols-3">
              <BubbleButton href={`mailto:${selected.email}`} variant="secondary" size="compact" className="max-lg:h-11">
                Courriel
              </BubbleButton>
              <BubbleButton
                href={`sms:${selected.phone.replace(/[^\d+]/g, "")}`}
                variant="secondary"
                size="compact"
                className="max-lg:h-11"
              >
                Texto
              </BubbleButton>
              <BubbleButton
                href={`tel:${selected.phone.replace(/[^\d+]/g, "")}`}
                variant="primary"
                size="compact"
                className="max-lg:h-11"
              >
                Appeler
              </BubbleButton>
            </div>
            <div className="w-full lg:hidden">
              <label className="text-[12px] text-black/40" htmlFor="client-status-mobile">
                État · Préfère {preferredLabel(selected.preferredContact).toLowerCase()}
              </label>
              <select
                id="client-status-mobile"
                value={selected.status}
                disabled={savingId === selected.id}
                onChange={(e) => void setStatus(selected.id, e.target.value as ClientStatus)}
                className={`mt-1 h-11 w-full rounded-xl border-0 px-3 font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] ${statusToneClass(statusMeta(selected.status).tone)}`}
              >
                {CLIENT_STATUSES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error ? (
            <p className="px-4 py-2 text-[13px] text-[#9b1c1c] sm:px-5">{error}</p>
          ) : null}

          <div className="grid flex-1 gap-0 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="min-w-0 border-b border-black/6 p-4 sm:p-5 lg:border-r lg:border-b-0">
              <h3 className="mb-3 text-[13px] font-semibold tracking-[-0.1px]">Demandes</h3>
              <ul className="grid gap-2">
                {selected.messages.map((item) => (
                  <li key={item.id} className="border-b border-black/6 py-3 last:border-b-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-[13px] font-medium">
                        {item.vehicle.year} {item.vehicle.brand} {item.vehicle.model}
                      </p>
                      <p className="text-[12px] text-black/40">{formatWhen(item.createdAt)}</p>
                    </div>
                    <p className="mt-1 text-[12px] text-black/50">
                      {(item.services?.length ?? 0) > 0
                        ? item.services.join(" · ")
                        : "Pas sûr"}
                    </p>
                    <p className="mt-2 text-[14px] leading-relaxed whitespace-pre-wrap">
                      {item.text}
                    </p>
                    {item.photos.length > 0 ? (
                      <ul className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-5">
                        {item.photos.map((src) => (
                          <li key={src}>
                            <button
                              type="button"
                              onClick={() => openMessagePhotos(item.photos, src)}
                              className="aspect-square w-full overflow-hidden rounded-md bg-[#f2f2f2]"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={src} alt="" className="h-full w-full object-cover" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>

            <aside className="bg-[#fafafa] p-4 sm:p-5 max-lg:order-first max-lg:border-b max-lg:border-black/6">
              <h3 className="text-[13px] font-semibold tracking-[-0.1px] max-lg:hidden">État</h3>
              <select
                value={selected.status}
                disabled={savingId === selected.id}
                onChange={(e) =>
                  void setStatus(selected.id, e.target.value as ClientStatus)
                }
                className={`mt-2 h-9 max-lg:hidden w-full rounded-md border-0 px-2.5 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] ${statusToneClass(statusMeta(selected.status).tone)}`}
              >
                {CLIENT_STATUSES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>

              <h3 className="mt-6 text-[13px] font-semibold tracking-[-0.1px] max-lg:mt-0">Notes</h3>
              <p className="mt-1 text-[12px] text-black/40">Internes — le client ne les voit pas.</p>
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                rows={3}
                placeholder="Ex. rappelé le client, devis envoyé…"
                className="mt-2 w-full resize-y rounded-md border border-black/10 bg-white px-2.5 py-2 text-[13px] outline-none placeholder:text-black/30 focus-visible:ring-2 focus-visible:ring-[#007AFF]"
              />
              <BubbleButton
                type="button"
                variant="secondary"
                size="compact"
                className="mt-2 max-lg:h-11 max-lg:w-full"
                disabled={noteSaving || !noteDraft.trim()}
                onClick={() => void addNote(selected.id)}
              >
                {noteSaving ? "Enregistrement…" : "Ajouter"}
              </BubbleButton>
              {(selected.notes?.length ?? 0) === 0 ? (
                <p className="mt-3 text-[13px] text-black/40">Aucune note.</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {selected.notes.map((note) => (
                    <li key={note.id} className="border-b border-black/6 pb-3 last:border-b-0 last:pb-0">
                      <p className="text-[12px] text-black/40">{formatWhen(note.createdAt)}</p>
                      <p className="mt-1 text-[13px] leading-relaxed whitespace-pre-wrap">
                        {note.text}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              <h3 className="mt-6 text-[13px] font-semibold tracking-[-0.1px] max-lg:hidden">Coordonnées</h3>
              <dl className="mt-3 space-y-3 text-[13px] max-lg:hidden">
                <div>
                  <dt className="text-black/40">Courriel</dt>
                  <dd className="mt-0.5 break-all font-medium">{selected.email}</dd>
                </div>
                <div>
                  <dt className="text-black/40">Téléphone</dt>
                  <dd className="mt-0.5 font-medium">{selected.phone}</dd>
                </div>
                <div>
                  <dt className="text-black/40">Préférence</dt>
                  <dd className="mt-0.5 font-medium">
                    {preferredLabel(selected.preferredContact)}
                  </dd>
                </div>
                <div>
                  <dt className="text-black/40">Demande</dt>
                  <dd className="mt-0.5 font-medium">{formatWhen(requestAt(selected))}</dd>
                </div>
                <div>
                  <dt className="text-black/40">Compte</dt>
                  <dd className="mt-1">
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-[12px] font-medium ${
                        selected.accountId
                          ? "bg-[#cdfee1] text-[#0c5132]"
                          : "bg-[#e3e3e3] text-[#4a4a4a]"
                      }`}
                    >
                      {selected.accountId ? "Oui" : "Non"}
                    </span>
                  </dd>
                </div>
              </dl>

              <h3 className="mt-6 text-[13px] font-semibold tracking-[-0.1px]">Voitures</h3>
              {vehiclesOf(selected).length === 0 ? (
                <p className="mt-2 text-[13px] text-black/40">Aucune.</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {vehiclesOf(selected).map((vehicle) => (
                    <li
                      key={`${vehicle.year}-${vehicle.brand}-${vehicle.model}`}
                      className="text-[13px]"
                    >
                      {vehicle.year} {vehicle.brand} {vehicle.model}
                    </li>
                  ))}
                </ul>
              )}
            </aside>
          </div>
        </div>
      )}

      {lightboxIndex != null && lightboxPhotos.length > 0 ? (
        <AdminPhotoLightbox
          photos={lightboxPhotos}
          index={lightboxIndex}
          onClose={() => {
            setLightboxIndex(null);
            setLightboxPhotos([]);
          }}
          onIndexChange={setLightboxIndex}
        />
      ) : null}
    </>
  );
}
