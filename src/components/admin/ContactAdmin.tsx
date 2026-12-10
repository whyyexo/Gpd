"use client";

import { AdminMobileBack, scrollAdminToTop } from "@/components/admin/AdminMobileBack";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { CONTACT_TOPICS, type ContactMessage } from "@/lib/contact/types";
import { useCallback, useEffect, useMemo, useState } from "react";

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("fr-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function topicLabel(topic: ContactMessage["topic"]) {
  return CONTACT_TOPICS.find((item) => item.id === topic)?.label || topic;
}

export function ContactAdmin() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const response = await fetch("/api/admin/contact");
    const data = (await response.json().catch(() => null)) as {
      messages?: ContactMessage[];
      error?: string;
    } | null;
    setLoading(false);
    if (!response.ok) {
      setError(data?.error ?? "Chargement impossible.");
      return;
    }
    setMessages(data?.messages ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    if (filter === "unread") return messages.filter((row) => !row.read);
    return messages;
  }, [filter, messages]);

  const selected = useMemo(
    () => messages.find((row) => row.id === selectedId) ?? null,
    [messages, selectedId],
  );

  async function markRead(id: string, read: boolean) {
    const response = await fetch("/api/admin/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, read }),
    });
    if (!response.ok) return;
    setMessages((prev) =>
      prev.map((row) => (row.id === id ? { ...row, read } : row)),
    );
  }

  const unread = messages.filter((row) => !row.read).length;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b border-black/6 px-4 py-3 sm:px-5 ${
          selected ? "max-lg:hidden" : ""
        }`}
      >
        <div>
          <h2 className="text-[1.05rem] font-semibold tracking-[-0.02em]">Messages</h2>
          <p className="mt-0.5 text-[12px] text-black/45">
            {unread > 0 ? `${unread} non lu${unread > 1 ? "s" : ""}` : "Tous lus"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <BubbleButton
            type="button"
            variant={filter === "all" ? "primary" : "secondary"}
            size="compact"
            onClick={() => setFilter("all")}
          >
            Tous
          </BubbleButton>
          <BubbleButton
            type="button"
            variant={filter === "unread" ? "primary" : "secondary"}
            size="compact"
            onClick={() => setFilter("unread")}
          >
            Non lus
          </BubbleButton>
          <BubbleButton type="button" variant="secondary" size="compact" onClick={() => void load()}>
            Actualiser
          </BubbleButton>
        </div>
      </div>

      {error ? (
        <p className="px-5 py-4 text-[13px] text-[#C1443A]">{error}</p>
      ) : null}

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div
          className={`min-h-0 overflow-y-auto border-b border-black/6 lg:border-r lg:border-b-0 ${
            selected ? "max-lg:hidden" : ""
          }`}
        >
          {loading ? (
            <p className="px-5 py-8 text-[13px] text-black/40">Chargement…</p>
          ) : visible.length === 0 ? (
            <p className="px-5 py-8 text-[13px] text-black/40">Aucun message.</p>
          ) : (
            <ul>
              {visible.map((row) => {
                const active = row.id === selectedId;
                return (
                  <li key={row.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(row.id);
                        scrollAdminToTop();
                        if (!row.read) void markRead(row.id, true);
                      }}
                      className={`flex w-full flex-col gap-1 border-b border-black/5 px-4 py-3.5 text-left transition-colors sm:px-5 ${
                        active ? "bg-[#f5f5f5]" : "hover:bg-[#fafafa]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[13px] font-medium tracking-[-0.1px]">
                          {row.firstName} {row.lastName}
                          {!row.read ? (
                            <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-[#007AFF]" />
                          ) : null}
                        </span>
                        <span className="shrink-0 text-[11px] text-black/35">
                          {formatWhen(row.createdAt)}
                        </span>
                      </div>
                      <span className="truncate text-[12px] text-black/45">
                        {topicLabel(row.topic)} · {row.email}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div
          className={`min-h-0 overflow-y-auto px-4 py-5 sm:px-6 ${
            selected ? "" : "max-lg:hidden"
          }`}
        >
          {!selected ? (
            <p className="text-[13px] text-black/40">Sélectionnez un message.</p>
          ) : (
            <div>
              <AdminMobileBack
                label="Messages"
                onClick={() => setSelectedId(null)}
                className="mb-4"
              />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-[1.15rem] font-semibold tracking-[-0.02em]">
                    {selected.firstName} {selected.lastName}
                  </h3>
                  <p className="mt-1 text-[13px] text-black/50">
                    {topicLabel(selected.topic)} · {formatWhen(selected.createdAt)}
                  </p>
                </div>
                <BubbleButton
                  type="button"
                  variant="secondary"
                  size="compact"
                  onClick={() => void markRead(selected.id, !selected.read)}
                >
                  {selected.read ? "Marquer non lu" : "Marquer lu"}
                </BubbleButton>
              </div>

              <dl className="mt-6 space-y-2 text-[13px]">
                <div className="flex gap-2">
                  <dt className="w-24 shrink-0 text-black/40">Courriel</dt>
                  <dd>
                    <a href={`mailto:${selected.email}`} className="underline underline-offset-2">
                      {selected.email}
                    </a>
                  </dd>
                </div>
                {selected.phone ? (
                  <div className="flex gap-2">
                    <dt className="w-24 shrink-0 text-black/40">Téléphone</dt>
                    <dd>
                      <a href={`tel:${selected.phone}`} className="underline underline-offset-2">
                        {selected.phone}
                      </a>
                    </dd>
                  </div>
                ) : null}
                {selected.source ? (
                  <div className="flex gap-2">
                    <dt className="w-24 shrink-0 text-black/40">Source</dt>
                    <dd>{selected.source}</dd>
                  </div>
                ) : null}
              </dl>

              <p className="mt-6 whitespace-pre-wrap text-[14px] leading-relaxed text-black/80">
                {selected.message}
              </p>

              <div className="mt-6 flex flex-wrap gap-2 max-lg:grid max-lg:grid-cols-2">
                <BubbleButton
                  href={`mailto:${selected.email}`}
                  variant="primary"
                  size="compact"
                  className="max-lg:h-11"
                >
                  Répondre
                </BubbleButton>
                {selected.phone ? (
                  <BubbleButton
                    href={`tel:${selected.phone.replace(/[^\d+]/g, "")}`}
                    variant="secondary"
                    size="compact"
                    className="max-lg:h-11"
                  >
                    Appeler
                  </BubbleButton>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
