"use client";

import { ADMIN_SCROLL_ID, scrollAdminToTop } from "@/components/admin/AdminMobileBack";
import { AdminsAdmin } from "@/components/admin/AdminsAdmin";
import { CareersAdmin } from "@/components/admin/CareersAdmin";
import { ClientAdmin } from "@/components/admin/ClientAdmin";
import { ContactAdmin } from "@/components/admin/ContactAdmin";
import { EventAdmin } from "@/components/admin/EventAdmin";
import { FormationAdmin } from "@/components/admin/FormationAdmin";
import { ProjectAdmin } from "@/components/admin/ProjectAdmin";
import { StatsAdmin } from "@/components/admin/StatsAdmin";
import { BrandLogo } from "@/components/BrandLogo";
import { scrollPageToTop } from "@/lib/scroll-to-top";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "clients", label: "Clients" },
  { id: "messages", label: "Messages" },
  { id: "projets", label: "Projets" },
  { id: "formations", label: "Formations" },
  { id: "events", label: "Événements" },
  { id: "carrieres", label: "Carrières" },
  { id: "statistique", label: "Statistique" },
  { id: "promotions", label: "Promotions" },
  { id: "admins", label: "Admins" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const MOBILE_TABS: SectionId[] = ["clients", "messages", "projets", "formations"];
const MOBILE_MORE = SECTIONS.filter((item) => !MOBILE_TABS.includes(item.id));

function MoreIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="19" cy="12" r="1.8" />
    </svg>
  );
}

function NavIcon({ id }: { id: SectionId }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  if (id === "clients") {
    return (
      <svg {...common}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  if (id === "messages") {
    return (
      <svg {...common}>
        <path d="M4 5h16v12H7l-3 3V5Z" />
        <path d="M8 9h8M8 13h5" />
      </svg>
    );
  }
  if (id === "projets") {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (id === "formations") {
    return (
      <svg {...common}>
        <path d="M22 10 12 5 2 10l10 5 10-5Z" />
        <path d="M6 12.5v4.5c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
      </svg>
    );
  }
  if (id === "events") {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </svg>
    );
  }
  if (id === "carrieres") {
    return (
      <svg {...common}>
        <path d="M20 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2Z" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        <path d="M12 12v4" />
        <path d="M10 14h4" />
      </svg>
    );
  }
  if (id === "statistique") {
    return (
      <svg {...common}>
        <path d="M4 19V5" />
        <path d="M4 19h16" />
        <path d="M8 16v-5" />
        <path d="M12 16V8" />
        <path d="M16 16v-3" />
      </svg>
    );
  }
  if (id === "promotions") {
    return (
      <svg {...common}>
        <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3.4 13.4a2 2 0 0 1 0-2.8L10.6 3.4a2 2 0 0 1 2.8 0l7.2 7.2a2 2 0 0 1 0 2.8Z" />
        <circle cx="9.5" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20a8 8 0 0 1 16 0" />
    </svg>
  );
}

function PlaceholderPanel({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex h-full min-h-[280px] flex-col items-start justify-center px-5 py-8 sm:px-6">
      <h2 className="text-[1.05rem] font-semibold tracking-[-0.02em] text-black">{title}</h2>
      <p className="mt-2 max-w-md text-[13px] leading-relaxed text-black/50">{description}</p>
    </div>
  );
}

export function AdminDesk({ adminName }: { adminName: string }) {
  const router = useRouter();
  const [section, setSection] = useState<SectionId>("clients");
  const [moreOpen, setMoreOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [resets, setResets] = useState<Partial<Record<SectionId, number>>>({});
  const moreActive = MOBILE_MORE.some((item) => item.id === section);

  useEffect(() => {
    scrollPageToTop();
  }, []);

  function go(id: SectionId) {
    if (id === section) {
      setResets((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    }
    setSection(id);
    setMoreOpen(false);
    scrollAdminToTop();
  }

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/session", { method: "DELETE" });
      await fetch("/api/account", { method: "DELETE" }).catch(() => null);
      scrollPageToTop();
      router.replace("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="admin-desk fixed inset-0 z-[60] flex bg-[#1a1a1a] text-black max-lg:bg-white">
      {/* Sidebar sombre — hover reste à l’écart du panneau blanc */}
      <aside className="hidden w-[220px] shrink-0 flex-col text-white lg:flex">
        <div className="px-4 pt-5 pb-4">
          <BrandLogo href={null} height={34} />
        </div>

        <nav className="flex-1 space-y-0.5 px-3 pr-4 pb-3" aria-label="Navigation admin">
          {SECTIONS.map((item) => {
            const isActive = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-[8px] text-left text-[13px] font-medium leading-none tracking-[-0.1px] transition-[background-color] duration-[120ms] ease-out ${
                  isActive
                    ? "bg-white/12 text-white"
                    : "text-white/65 hover:bg-white/8 hover:text-white"
                }`}
              >
                <span className={isActive ? "text-white" : "text-white/45"}>
                  <NavIcon id={item.id} />
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-white/8 px-3 pr-4 py-3">
          <div className="flex items-center gap-2 rounded-[10px] px-2 py-1.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium tracking-[-0.1px] text-white">
                {adminName}
              </p>
              <p className="truncate text-[11px] text-white/40">Admin</p>
            </div>
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => void logout()}
              title="Se déconnecter"
              aria-label="Se déconnecter"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-white/70 transition-[background-color,color] duration-[120ms] ease-out hover:bg-[#ff3b30]/[0.08] hover:text-[#ff8a84] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a1a1a] disabled:opacity-50"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="M16 17l5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Panneau flottant : arrondi complet, inset quelques px (plein écran sur mobile) */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col p-2.5 max-lg:p-0">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.28)] max-lg:rounded-none max-lg:shadow-none">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-black/6 px-3 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] lg:hidden">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1 rounded-full bg-[#f2f2f4] pr-3.5 pl-2.5 text-[14px] font-medium tracking-[-0.1px] text-black"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M15 18l-6-6 6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Site
            </Link>
            <p className="truncate text-[12px] text-black/40">{adminName}</p>
          </div>

          <div
            id={ADMIN_SCROLL_ID}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2 max-lg:pt-1"
          >
            <div className={section === "clients" ? "h-full" : "hidden"}>
              <ClientAdmin key={resets.clients ?? 0} />
            </div>
            <div className={section === "messages" ? "h-full" : "hidden"}>
              <ContactAdmin key={resets.messages ?? 0} />
            </div>
            <div className={section === "projets" ? "p-4 sm:p-5" : "hidden"}>
              <ProjectAdmin key={resets.projets ?? 0} />
            </div>
            <div className={section === "formations" ? "p-4 sm:p-5" : "hidden"}>
              <FormationAdmin key={resets.formations ?? 0} />
            </div>
            <div className={section === "events" ? "p-4 sm:p-5" : "hidden"}>
              <EventAdmin key={resets.events ?? 0} />
            </div>
            <div className={section === "carrieres" ? "p-4 sm:p-5" : "hidden"}>
              <CareersAdmin key={resets.carrieres ?? 0} />
            </div>
            <div className={section === "statistique" ? "h-full" : "hidden"}>
              <StatsAdmin />
            </div>
            <div className={section === "promotions" ? "h-full" : "hidden"}>
              <PlaceholderPanel
                title="Promotions"
                description="Gérez vos offres et codes promo ici bientôt."
              />
            </div>
            <div className={section === "admins" ? "p-4 sm:p-5" : "hidden"}>
              <AdminsAdmin />
            </div>
          </div>

          <nav
            aria-label="Navigation admin"
            className="grid shrink-0 grid-cols-5 border-t border-black/8 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
          >
            {MOBILE_TABS.map((id) => {
              const item = SECTIONS.find((entry) => entry.id === id)!;
              const isActive = section === id && !moreOpen;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => go(id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-14 flex-col items-center justify-center gap-1 text-[10.5px] font-medium tracking-[-0.1px] ${
                    isActive ? "text-black" : "text-black/40"
                  }`}
                >
                  <NavIcon id={id} />
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              aria-expanded={moreOpen}
              className={`flex h-14 flex-col items-center justify-center gap-1 text-[10.5px] font-medium tracking-[-0.1px] ${
                moreOpen || moreActive ? "text-black" : "text-black/40"
              }`}
            >
              <MoreIcon />
              {moreActive && !moreOpen
                ? SECTIONS.find((entry) => entry.id === section)?.label
                : "Plus"}
            </button>
          </nav>
        </div>
      </div>

      {moreOpen ? (
        <div className="fixed inset-0 z-30 lg:hidden">
          <button
            type="button"
            aria-label="Fermer"
            className="absolute inset-0 bg-black/35"
            onClick={() => setMoreOpen(false)}
          />
          <div
            role="dialog"
            aria-label="Plus de sections"
            className="absolute inset-x-0 bottom-0 rounded-t-[20px] bg-white px-3 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-8px_32px_rgba(0,0,0,0.18)]"
          >
            <div className="mx-auto mb-2 h-1 w-9 rounded-full bg-black/15" aria-hidden />
            <ul className="grid grid-cols-3 gap-2 py-2">
              {MOBILE_MORE.map((item) => {
                const isActive = section === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => go(item.id)}
                      className={`flex h-[4.5rem] w-full flex-col items-center justify-center gap-1.5 rounded-[14px] text-[12px] font-medium tracking-[-0.1px] ${
                        isActive ? "bg-black text-white" : "bg-[#f2f2f4] text-black"
                      }`}
                    >
                      <NavIcon id={item.id} />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-2 space-y-2 border-t border-black/8 px-1 pt-3">
              <Link
                href="/"
                onClick={() => setMoreOpen(false)}
                className="flex h-11 w-full items-center justify-center rounded-full bg-black text-[14px] font-medium text-white"
              >
                Retour au site
              </Link>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium">{adminName}</p>
                  <p className="text-[12px] text-black/40">Admin</p>
                </div>
                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={() => void logout()}
                  className="inline-flex h-10 shrink-0 items-center rounded-full bg-[#fedad9] px-4 text-[13px] font-medium text-[#8e1b13] disabled:opacity-50"
                >
                  Se déconnecter
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
