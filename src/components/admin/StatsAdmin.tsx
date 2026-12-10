"use client";

import type { StatsCardId, StatsSnapshot } from "@/lib/helios/types";
import { useCallback, useEffect, useMemo, useState } from "react";

const LAYOUT_KEY = "pd_stats_layout_v3";
const DEFAULT_LAYOUT: StatsCardId[] = [
  "kpis",
  "channels",
  "conversions",
  "services",
  "activity",
  "funnel",
  "pages",
  "events",
  "sources",
  "devices",
  "geo",
  "coverage",
  "recent",
];

const CARD_META: Record<StatsCardId, { title: string; span?: "full" | "half" }> = {
  kpis: { title: "Vue d’ensemble", span: "full" },
  channels: { title: "Réseaux", span: "full" },
  conversions: { title: "Conversions", span: "full" },
  services: { title: "Services", span: "full" },
  activity: { title: "Activité", span: "full" },
  funnel: { title: "Parcours", span: "half" },
  pages: { title: "Pages", span: "half" },
  events: { title: "Événements", span: "half" },
  sources: { title: "Sources", span: "half" },
  devices: { title: "Appareils", span: "half" },
  geo: { title: "Langue & fuseau", span: "half" },
  coverage: { title: "Ce qui est mesuré", span: "full" },
  recent: { title: "Historique", span: "full" },
};

function formatDay(day: string) {
  const d = new Date(`${day}T12:00:00`);
  return new Intl.DateTimeFormat("fr-CA", { month: "short", day: "numeric" }).format(d);
}

function formatWhen(ts: number) {
  return new Intl.DateTimeFormat("fr-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(ts));
}

function formatNumber(n: number) {
  return new Intl.NumberFormat("fr-CA").format(n);
}

function formatPercent(n: number) {
  return `${n.toLocaleString("fr-CA", { maximumFractionDigits: 1 })} %`;
}

function GripIcon() {
  return (
    <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden>
      <circle cx="2.5" cy="2.5" r="1.2" />
      <circle cx="7.5" cy="2.5" r="1.2" />
      <circle cx="2.5" cy="8" r="1.2" />
      <circle cx="7.5" cy="8" r="1.2" />
      <circle cx="2.5" cy="13.5" r="1.2" />
      <circle cx="7.5" cy="13.5" r="1.2" />
    </svg>
  );
}

function BarRow({
  label,
  value,
  max,
  suffix,
  sub,
}: {
  label: string;
  value: number;
  max: number;
  suffix?: string;
  sub?: string;
}) {
  const width = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="py-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[13px] font-medium tracking-[-0.1px] text-black/80">
          {label}
        </p>
        <p className="shrink-0 text-[12px] tabular-nums text-black/45">
          {formatNumber(value)}
          {suffix || ""}
        </p>
      </div>
      {sub ? <p className="mt-0.5 text-[11px] text-black/35">{sub}</p> : null}
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/[0.05]">
        <div
          className="h-full rounded-full bg-black transition-[width] duration-300 ease-out"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function EmptyHint({ text }: { text: string }) {
  return <p className="py-6 text-[13px] text-black/40">{text}</p>;
}

function Kpi({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-black/40">
        {label}
      </p>
      <p className="mt-1 text-[1.55rem] font-semibold leading-none tracking-[-0.04em] tabular-nums text-black">
        {formatNumber(value)}
      </p>
      {hint ? <p className="mt-1 text-[11px] text-black/35">{hint}</p> : null}
    </div>
  );
}

const filterBtn =
  "inline-flex h-8 items-center justify-center rounded-[8px] px-2.5 text-[12px] font-medium leading-none tracking-[-0.1px] transition-[background-color,color] duration-[120ms]";

/** Bouton dans un groupe segmenté (le groupe fait déjà h-8). */
const filterSeg =
  "inline-flex h-full items-center justify-center whitespace-nowrap rounded-[6px] px-2.5 text-[12px] font-medium leading-none tracking-[-0.1px] transition-[background-color,color] duration-[120ms]";

export function StatsAdmin() {
  const [data, setData] = useState<StatsSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [rangeDays, setRangeDays] = useState(30);
  const [rangeMode, setRangeMode] = useState<"preset" | "custom">("preset");
  const [customFrom, setCustomFrom] = useState<string | null>(null);
  const [customTo, setCustomTo] = useState<string | null>(null);
  const [fromDraft, setFromDraft] = useState("");
  const [toDraft, setToDraft] = useState("");
  const [device, setDevice] = useState<"all" | "mobile" | "desktop">("all");
  const [account, setAccount] = useState<"all" | "yes" | "no">("all");
  const [channel, setChannel] = useState<"all" | "fb" | "ig" | "tk" | "organic">("all");
  const [event, setEvent] = useState("all");
  const [path, setPath] = useState("");
  const [pathDraft, setPathDraft] = useState("");
  const [layout, setLayout] = useState<StatsCardId[]>(DEFAULT_LAYOUT);
  const [dragging, setDragging] = useState<StatsCardId | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LAYOUT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as StatsCardId[];
      if (
        Array.isArray(parsed) &&
        parsed.length === DEFAULT_LAYOUT.length &&
        DEFAULT_LAYOUT.every((id) => parsed.includes(id))
      ) {
        setLayout(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const persistLayout = useCallback((next: StatsCardId[]) => {
    setLayout(next);
    try {
      localStorage.setItem(LAYOUT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({
      device,
      account,
      channel,
      event,
    });
    if (rangeMode === "custom" && customFrom && customTo) {
      params.set("from", customFrom);
      params.set("to", customTo);
    } else {
      params.set("days", String(rangeDays));
    }
    if (path.trim()) params.set("path", path.trim());

    const load = () => {
      void fetch(`/api/admin/stats?${params.toString()}`, { cache: "no-store" })
        .then(async (res) => {
          const json = (await res.json().catch(() => null)) as StatsSnapshot | null;
          if (cancelled) return;
          if (!res.ok || !json || !("ok" in json) || !json.ok) {
            setError("Impossible de charger les statistiques.");
            return;
          }
          setData(json);
          setError(null);
        })
        .catch(() => {
          if (!cancelled) setError("Impossible de charger les statistiques.");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };
    setLoading(true);
    load();
    const timer = window.setInterval(load, 12_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [rangeDays, rangeMode, customFrom, customTo, device, account, channel, event, path]);

  function applyPreset(days: number) {
    setRangeMode("preset");
    setRangeDays(days);
    setCustomFrom(null);
    setCustomTo(null);
  }

  function applyCustomRange() {
    if (!fromDraft || !toDraft) return;
    let from = fromDraft;
    let to = toDraft;
    if (from > to) [from, to] = [to, from];
    setRangeMode("custom");
    setCustomFrom(from);
    setCustomTo(to);
    setFromDraft(from);
    setToDraft(to);
  }

  const maxDay = useMemo(() => {
    if (!data) return 1;
    return Math.max(1, ...data.byDay.map((d) => Math.max(d.pageViews, d.visitors, d.events)));
  }, [data]);

  function onDragStart(id: StatsCardId) {
    setDragging(id);
  }

  function onDragOver(e: React.DragEvent, overId: StatsCardId) {
    e.preventDefault();
    if (!dragging || dragging === overId) return;
    const from = layout.indexOf(dragging);
    const to = layout.indexOf(overId);
    if (from < 0 || to < 0) return;
    const next = [...layout];
    next.splice(from, 1);
    next.splice(to, 0, dragging);
    persistLayout(next);
  }

  function onDragEnd() {
    setDragging(null);
  }

  function renderCard(id: StatsCardId) {
    if (!data) return null;

    if (id === "kpis") {
      return (
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
          <Kpi label="Visiteurs" value={data.kpis.visitors} />
          <Kpi label="Sessions" value={data.kpis.sessions} />
          <Kpi label="Pages vues" value={data.kpis.pageViews} />
          <Kpi
            label="Avec compte"
            value={data.kpis.identified}
            hint={`${formatNumber(data.kpis.anonymous)} anonymes`}
          />
          <Kpi label="Soumissions" value={data.kpis.soumissions} />
          <Kpi label="Formations" value={data.kpis.formationSignups} />
          <Kpi label="Inscr. événements" value={data.kpis.eventSignups} />
          <Kpi label="Événements trackés" value={data.kpis.events} />
        </div>
      );
    }

    if (id === "channels") {
      if (!data.channels.some((row) => row.visitors > 0 || row.pageViews > 0)) {
        return (
          <EmptyHint text="Aucun trafic attribué. Utilise /fb, /ig ou /tk dans tes pubs." />
        );
      }
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-black/8 text-[11px] uppercase tracking-[0.04em] text-black/40">
                <th className="pb-2 pr-3 font-medium">Canal</th>
                <th className="pb-2 pr-3 font-medium">Visiteurs</th>
                <th className="pb-2 pr-3 font-medium">Pages</th>
                <th className="pb-2 pr-3 font-medium">Soumissions</th>
                <th className="pb-2 pr-3 font-medium">Taux</th>
                <th className="pb-2 pr-3 font-medium">Comptes</th>
                <th className="pb-2 font-medium">Form. / Évén.</th>
              </tr>
            </thead>
            <tbody>
              {data.channels.map((row) => (
                <tr key={row.slug} className="border-b border-black/[0.04]">
                  <td className="py-2.5 pr-3 font-medium text-black">{row.label}</td>
                  <td className="py-2.5 pr-3 tabular-nums text-black/70">
                    {formatNumber(row.visitors)}
                  </td>
                  <td className="py-2.5 pr-3 tabular-nums text-black/70">
                    {formatNumber(row.pageViews)}
                  </td>
                  <td className="py-2.5 pr-3 tabular-nums text-black/70">
                    {formatNumber(row.soumissions)}
                  </td>
                  <td className="py-2.5 pr-3 tabular-nums text-black/70">
                    {formatPercent(row.soumissionRate)}
                  </td>
                  <td className="py-2.5 pr-3 tabular-nums text-black/70">
                    {formatNumber(row.accounts)}
                  </td>
                  <td className="py-2.5 tabular-nums text-black/70">
                    {formatNumber(row.formationSignups)} / {formatNumber(row.eventSignups)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (id === "conversions") {
      if (!data.conversions.some((row) => row.from > 0)) {
        return <EmptyHint text="Pas assez de trafic pour calculer des taux." />;
      }
      return (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.conversions.map((row) => (
            <div key={row.id} className="rounded-[12px] bg-white/70 px-3.5 py-3">
              <p className="text-[12px] font-medium text-black/45">{row.label}</p>
              <p className="mt-1.5 text-[1.55rem] font-semibold leading-none tracking-[-0.04em] tabular-nums text-black">
                {formatPercent(row.rate)}
              </p>
              <p className="mt-2 text-[12px] tabular-nums text-black/50">
                {formatNumber(row.to)} / {formatNumber(row.from)}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-black/35">{row.detail}</p>
            </div>
          ))}
        </div>
      );
    }

    if (id === "services") {
      if (!data.services.some((row) => row.views > 0 || row.visitors > 0)) {
        return <EmptyHint text="Aucune visite de page service pour l’instant." />;
      }
      const max = Math.max(1, ...data.services.map((row) => row.visitors));
      return (
        <div className="space-y-1">
          {data.services.map((row) => (
            <BarRow
              key={row.slug}
              label={row.label}
              value={row.visitors}
              max={max}
              sub={`${formatNumber(row.views)} vues · ${formatPercent(row.soumissionRate)} → soumission (${formatNumber(row.toSoumission)})`}
            />
          ))}
        </div>
      );
    }

    if (id === "activity") {
      if (!data.byDay.some((d) => d.events > 0 || d.pageViews > 0)) {
        return <EmptyHint text="Aucune activité sur cette période." />;
      }
      return (
        <div className="flex h-[140px] items-end gap-1 sm:gap-1.5">
          {data.byDay.map((day) => {
            const h = Math.max(
              day.pageViews || day.events ? 6 : 0,
              Math.round((Math.max(day.pageViews, day.events, day.visitors) / maxDay) * 120)
            );
            return (
              <div key={day.day} className="group flex min-w-0 flex-1 flex-col items-center justify-end">
                <div
                  className="w-full max-w-[18px] rounded-[6px] bg-black/85 transition-[height,background-color] duration-200 group-hover:bg-black"
                  style={{ height: h }}
                  title={`${formatDay(day.day)} · ${day.pageViews} pages · ${day.visitors} visiteurs`}
                />
                <span className="mt-2 hidden text-[10px] text-black/35 sm:block">
                  {formatDay(day.day).split(" ")[0]}
                </span>
              </div>
            );
          })}
        </div>
      );
    }

    if (id === "funnel") {
      const max = Math.max(1, ...data.funnel.map((s) => s.count));
      if (!data.funnel.some((s) => s.count > 0)) {
        return <EmptyHint text="Le parcours se remplira avec le trafic." />;
      }
      return (
        <div className="space-y-1">
          {data.funnel.map((step) => (
            <BarRow
              key={step.id}
              label={step.label}
              value={step.count}
              max={max}
              sub={formatPercent(step.rate)}
            />
          ))}
        </div>
      );
    }

    if (id === "pages") {
      const max = Math.max(1, ...data.topPages.map((p) => p.views));
      if (!data.topPages.length) return <EmptyHint text="Pas encore de pages vues." />;
      return (
        <div className="space-y-0.5">
          {data.topPages.map((page) => (
            <BarRow
              key={page.path}
              label={page.path}
              value={page.views}
              max={max}
              sub={`${formatNumber(page.visitors)} visiteurs`}
            />
          ))}
        </div>
      );
    }

    if (id === "events") {
      const max = Math.max(1, ...data.eventBreakdown.map((e) => e.count));
      if (!data.eventBreakdown.length) {
        return <EmptyHint text="Aucun événement enregistré." />;
      }
      return (
        <div className="space-y-0.5">
          {data.eventBreakdown.map((row) => (
            <BarRow key={row.name} label={row.label} value={row.count} max={max} />
          ))}
        </div>
      );
    }

    if (id === "sources") {
      const max = Math.max(1, ...data.sources.map((s) => s.visitors));
      if (!data.sources.length) return <EmptyHint text="Sources indisponibles." />;
      return (
        <div className="space-y-0.5">
          {data.sources.map((row) => (
            <BarRow key={row.label} label={row.label} value={row.visitors} max={max} />
          ))}
        </div>
      );
    }

    if (id === "devices") {
      const max = Math.max(1, ...data.devices.map((d) => d.count));
      if (!data.devices.length) return <EmptyHint text="Pas encore de signal appareil." />;
      return (
        <div className="space-y-0.5">
          {data.devices.map((row) => (
            <BarRow key={row.label} label={row.label} value={row.count} max={max} />
          ))}
        </div>
      );
    }

    if (id === "geo") {
      const langs = data.languages;
      const zones = data.timezones;
      if (!langs.length && !zones.length) {
        return <EmptyHint text="Langue et fuseau apparaîtront avec le trafic." />;
      }
      const maxL = Math.max(1, ...langs.map((l) => l.count), 1);
      const maxZ = Math.max(1, ...zones.map((z) => z.count), 1);
      return (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.04em] text-black/40">
              Langues
            </p>
            {langs.map((row) => (
              <BarRow key={row.label} label={row.label} value={row.count} max={maxL} />
            ))}
          </div>
          <div>
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.04em] text-black/40">
              Fuseaux
            </p>
            {zones.map((row) => (
              <BarRow key={row.label} label={row.label} value={row.count} max={maxZ} />
            ))}
          </div>
        </div>
      );
    }

    if (id === "recent") {
      if (!data.recent.length) return <EmptyHint text="Aucun historique pour ces filtres." />;
      return (
        <div className="divide-y divide-black/[0.05]">
          {data.recent.map((row) => (
            <div
              key={row.id}
              className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 py-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[13px] font-medium tracking-[-0.1px] text-black">
                    {row.label}
                  </p>
                  <span
                    className={`rounded-[6px] px-1.5 py-0.5 text-[10px] font-medium ${
                      row.hasAccount
                        ? "bg-black text-white"
                        : "bg-black/[0.06] text-black/50"
                    }`}
                  >
                    {row.hasAccount ? "Compte" : "Anonyme"}
                  </span>
                  <span className="rounded-[6px] bg-black/[0.04] px-1.5 py-0.5 text-[10px] text-black/45">
                    {row.device}
                  </span>
                  {row.channel ? (
                    <span className="rounded-[6px] bg-black/[0.04] px-1.5 py-0.5 text-[10px] uppercase text-black/45">
                      {row.channel}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 truncate text-[12px] text-black/45">
                  {row.path || "—"}
                  {row.title ? ` · ${row.title}` : ""}
                </p>
                <p className="mt-1 text-[11px] text-black/35">
                  {row.email || "sans courriel"}
                  {row.userId ? ` · uid ${row.userId}…` : ""}
                  {" · "}visiteur {row.visitorId.slice(0, 14)}…
                  {" · "}session {row.sessionId}…
                  {" · "}{row.source}
                </p>
              </div>
              <p className="shrink-0 text-[12px] tabular-nums text-black/40">
                {formatWhen(row.ts)}
              </p>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {data.coverage.map((item) => (
          <div key={item.id} className="rounded-[12px] bg-black/[0.03] px-3.5 py-3">
            <div className="flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  item.active ? "bg-[#34c759]" : "bg-black/20"
                }`}
              />
              <p className="text-[13px] font-medium tracking-[-0.1px] text-black">
                {item.label}
              </p>
            </div>
            <p className="mt-1 text-[12px] leading-snug text-black/45">{item.detail}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="px-4 pb-8 pt-3 sm:px-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-black/45">
          {data
            ? `Mis à jour ${formatWhen(Date.parse(data.generatedAt))}${
                rangeMode === "custom" && customFrom && customTo
                  ? ` · ${customFrom} → ${customTo}`
                  : ` · ${rangeDays}j`
              }`
            : loading
              ? "Chargement…"
              : "—"}
        </p>
        <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
          <div className="flex h-8 items-center gap-0.5 rounded-[8px] bg-black/[0.04] p-0.5">
            {[1, 7, 14, 30].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => applyPreset(days)}
                className={`${filterSeg} ${
                  rangeMode === "preset" && rangeDays === days
                    ? "bg-black text-white"
                    : "text-black/55 hover:bg-black/[0.06] hover:text-black"
                }`}
              >
                {days}j
              </button>
            ))}
          </div>
          <div className="flex h-8 items-center gap-1 rounded-[8px] bg-black/[0.04] px-1.5 max-sm:h-10 max-sm:w-full">
            <input
              type="date"
              value={fromDraft}
              onChange={(e) => setFromDraft(e.target.value)}
              className="h-7 min-w-0 rounded-[6px] border-0 bg-transparent px-1.5 text-[12px] text-black/70 outline-none max-sm:flex-1"
              aria-label="Du"
            />
            <span className="text-[11px] text-black/35">→</span>
            <input
              type="date"
              value={toDraft}
              onChange={(e) => setToDraft(e.target.value)}
              className="h-7 min-w-0 rounded-[6px] border-0 bg-transparent px-1.5 text-[12px] text-black/70 outline-none max-sm:flex-1"
              aria-label="Au"
            />
            <button
              type="button"
              disabled={!fromDraft || !toDraft}
              onClick={applyCustomRange}
              className={`${filterSeg} ${
                rangeMode === "custom"
                  ? "bg-black text-white"
                  : "text-black/55 hover:bg-black/[0.06] hover:text-black"
              } disabled:opacity-40`}
            >
              Perso
            </button>
          </div>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2 max-sm:-mx-4 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1 max-sm:[scrollbar-width:none] [&>*]:shrink-0">
        <div className="flex h-8 items-center gap-0.5 rounded-[8px] bg-black/[0.04] p-0.5">
          {(
            [
              ["all", "Tous"],
              ["mobile", "Mobile"],
              ["desktop", "Desktop"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setDevice(value)}
              className={`${filterSeg} ${
                device === value
                  ? "bg-black text-white"
                  : "text-black/55 hover:bg-black/[0.06] hover:text-black"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex h-8 items-center gap-0.5 rounded-[8px] bg-black/[0.04] p-0.5">
          {(
            [
              ["all", "Tous comptes"],
              ["yes", "Avec compte"],
              ["no", "Anonymes"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setAccount(value)}
              className={`${filterSeg} ${
                account === value
                  ? "bg-black text-white"
                  : "text-black/55 hover:bg-black/[0.06] hover:text-black"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex h-8 items-center gap-0.5 rounded-[8px] bg-black/[0.04] p-0.5">
          {(
            [
              ["all", "Tous canaux"],
              ["fb", "Facebook"],
              ["ig", "Instagram"],
              ["tk", "TikTok"],
              ["organic", "Organique"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setChannel(value)}
              className={`${filterSeg} ${
                channel === value
                  ? "bg-black text-white"
                  : "text-black/55 hover:bg-black/[0.06] hover:text-black"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <select
          value={event}
          onChange={(e) => setEvent(e.target.value)}
          className="h-8 rounded-[8px] border-0 bg-black/[0.04] px-2.5 text-[12px] font-medium text-black/70 outline-none"
        >
          <option value="all">Tous les événements</option>
          {(data?.eventOptions || []).map((opt) => (
            <option key={opt.name} value={opt.name}>
              {opt.label} ({opt.count})
            </option>
          ))}
        </select>

        <form
          className="flex items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault();
            setPath(pathDraft.trim());
          }}
        >
          <input
            value={pathDraft}
            onChange={(e) => setPathDraft(e.target.value)}
            placeholder="Filtrer path…"
            className="h-8 w-[140px] rounded-[8px] border-0 bg-black/[0.04] px-2.5 text-[12px] text-black outline-none placeholder:text-black/35 sm:w-[180px]"
          />
          <button
            type="submit"
            className={`${filterBtn} bg-black text-white`}
          >
            OK
          </button>
          {path ? (
            <button
              type="button"
              onClick={() => {
                setPath("");
                setPathDraft("");
              }}
              className={`${filterBtn} text-black/55 hover:bg-black/[0.06]`}
            >
              Reset
            </button>
          ) : null}
        </form>
      </div>

      {error ? (
        <p className="mb-4 text-[13px] text-[#9b1c1c]">{error}</p>
      ) : null}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {layout.map((id) => {
          const meta = CARD_META[id];
          const full = meta.span === "full";
          return (
            <section
              key={id}
              draggable
              onDragStart={() => onDragStart(id)}
              onDragOver={(e) => onDragOver(e, id)}
              onDragEnd={onDragEnd}
              className={`rounded-[14px] bg-[#f7f7f7] p-4 sm:p-5 ${
                full ? "lg:col-span-2" : ""
              } ${dragging === id ? "opacity-60" : ""}`}
            >
              <div className="mb-3 flex items-center gap-2">
                <span
                  className="inline-flex cursor-grab text-black/25 active:cursor-grabbing"
                  title="Réorganiser"
                  aria-hidden
                >
                  <GripIcon />
                </span>
                <h2 className="text-[13px] font-semibold tracking-[-0.02em] text-black">
                  {meta.title}
                </h2>
              </div>
              {loading && !data ? (
                <div className="h-16 animate-pulse rounded-[10px] bg-black/[0.04]" />
              ) : (
                renderCard(id)
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
