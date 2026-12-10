"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { LanguageDropdown } from "@/components/LanguageDropdown";
import { MenuShowcase } from "@/components/MenuShowcase";
import { BubbleButton } from "@/components/ui/BubbleButton";
import type { MenuShowcaseItem } from "@/data/menu-showcase";
import type { MessageKey } from "@/lib/i18n/messages";

type MenuItem =
  | {
      type: "link";
      id: string;
      label: string;
      href: string;
      badge?: string;
    }
  | {
      type: "dropdown";
      id: string;
      label: string;
      defaultOpen?: boolean;
      items: { label: string; href: string }[];
    };

function menuItems(t: (key: MessageKey) => string): MenuItem[] {
  return [
    { type: "link", id: "home", label: t("nav.home"), href: "/" },
    { type: "link", id: "projets", label: t("nav.projects"), href: "/projets" },
    {
      type: "dropdown",
      id: "services",
      label: t("nav.services"),
      defaultOpen: true,
      items: [
        { label: t("nav.ppf"), href: "/services/ppf" },
        { label: t("nav.ceramic"), href: "/services/nano-ceramique" },
        { label: t("nav.polish"), href: "/services/polissage" },
        { label: t("nav.detailing"), href: "/services/nettoyage-detailing" },
        { label: t("nav.headlight"), href: "/services/restauration-de-phare" },
        { label: t("nav.dsp"), href: "/services/dsp" },
        { label: t("nav.tint"), href: "/services/vitres-teintees" },
        { label: t("nav.ozone"), href: "/services/traitement-ozone" },
      ],
    },
    { type: "link", id: "formations", label: t("nav.training"), href: "/formations" },
    { type: "link", id: "events", label: t("nav.events"), href: "/events" },
    {
      type: "dropdown",
      id: "company",
      label: t("nav.company"),
      items: [
        { label: t("nav.about"), href: "/company/about" },
        { label: t("nav.contact"), href: "/company/contact" },
        { label: t("nav.careers"), href: "/company/careers" },
      ],
    },
    {
      type: "dropdown",
      id: "legal",
      label: t("nav.legal"),
      items: [
        { label: t("nav.privacy"), href: "/legal/privacy" },
        { label: t("nav.terms"), href: "/legal/terms" },
        { label: t("nav.cookies"), href: "/legal/cookies" },
      ],
    },
  ];
}

function MenuToggleIcon({ open }: { open: boolean }) {
  return (
    <span className="relative inline-flex h-4 w-4 items-center justify-center">
      <svg
        width="16"
        height="16"
        viewBox="0 0 22 22"
        fill="currentColor"
        aria-hidden
        className={`absolute transition-all duration-300 ease-out ${
          open
            ? "scale-75 opacity-0"
            : "scale-100 opacity-100 group-hover:scale-110"
        }`}
      >
        {Array.from({ length: 9 }, (_, i) => {
          const x = (i % 3) * 8 + 2;
          const y = Math.floor(i / 3) * 8 + 2;
          return <circle key={i} cx={x} cy={y} r="1.75" />;
        })}
      </svg>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden
        className={`absolute transition-all duration-300 ease-out ${
          open
            ? "scale-100 opacity-100"
            : "scale-75 opacity-0 group-hover:scale-90"
        }`}
      >
        <path d="M4 4l8 8M12 4l-8 8" />
      </svg>
    </span>
  );
}

function MenuDropdownChevron({ open }: { open: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
      className={`ml-3 shrink-0 transition-transform duration-300 ease-out ${
        open ? "rotate-180" : "rotate-0"
      }`}
    >
      <path d="M3 4.5 6 7.5 9 4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function menuRevealClass(open: boolean) {
  return `transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
    open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
  }`;
}

function menuRevealDelay(open: boolean, step: number) {
  // Fond d’abord (~280ms), puis chaîne du haut vers le bas.
  return { transitionDelay: open ? `${280 + step * 55}ms` : "0ms" };
}

export function SiteHeader({
  projects,
  events,
  formations = [],
}: {
  projects: MenuShowcaseItem[];
  events: MenuShowcaseItem[];
  formations?: MenuShowcaseItem[];
}) {
  const { locale, t, setLocale } = useI18n();
  const pathname = usePathname();
  const items = menuItems(t);
  const [hasAccount, setHasAccount] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [menuBtnHovered, setMenuBtnHovered] = useState(false);
  const lastScrollY = useRef(0);
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({
    services: true,
  });

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      void fetch("/api/account", { cache: "no-store" })
        .then((response) => response.json())
        .then((data: { account: unknown }) => {
          if (!cancelled) setHasAccount(Boolean(data.account));
        })
        .catch(() => {
          if (!cancelled) setHasAccount(false);
        });
    };
    load();
    function onFocus() {
      load();
    }
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setNavHidden(false);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    lastScrollY.current =
      window.scrollY || document.documentElement.scrollTop;

    function onScroll() {
      const y = window.scrollY || document.documentElement.scrollTop;
      const delta = y - lastScrollY.current;

      if (menuOpen || y < 24) {
        setNavHidden(false);
      } else if (delta > 4) {
        setNavHidden(true);
      } else if (delta < -4) {
        setNavHidden(false);
      }

      lastScrollY.current = y;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll);
    };
  }, [menuOpen]);

  function toggleDropdown(id: string) {
    setOpenDropdowns((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const accountHref = hasAccount ? "/compte" : "/login";
  const accountLabel = hasAccount ? t("nav.account") : t("nav.login");
  const showcaseStep = items.length + 1;

  return (
    <>
      {navHidden && !menuOpen ? (
        <div
          aria-hidden
          className="fixed inset-x-0 top-0 z-[60] h-3"
          onMouseEnter={() => setNavHidden(false)}
        />
      ) : null}

      <div
        id="site-menu"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-40 bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          menuOpen
            ? "translate-y-0"
            : "pointer-events-none -translate-y-full"
        }`}
      >
        <nav
          aria-label="Menu principal"
          className="flex h-full flex-col pt-14 text-black sm:pt-16"
        >
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="flex flex-col lg:h-full lg:flex-row">
              <div className="w-full shrink-0 px-3 pb-6 pt-8 sm:px-5 sm:pt-10 lg:h-full lg:w-[calc(max(0px,(100vw-1400px)/2)+1.25rem+20.5rem)] lg:overflow-y-auto lg:overscroll-contain lg:pb-16 lg:pl-[max(1.25rem,calc((100vw-1400px)/2+1.25rem))] lg:pr-10 lg:pt-14">
                <div
                  className={`mb-5 lg:hidden ${menuRevealClass(menuOpen)}`}
                  style={menuRevealDelay(menuOpen, 0)}
                >
                  <LanguageDropdown
                    locale={locale}
                    onChange={(code) => void setLocale(code)}
                    tone="light"
                  />
                </div>

                <ul className="flex w-full flex-col gap-3.5 sm:gap-4">
                  {items.map((item, index) => {
                    const step = index + 1;

                    if (item.type === "link") {
                      return (
                        <li
                          key={item.id}
                          className={menuRevealClass(menuOpen)}
                          style={menuRevealDelay(menuOpen, step)}
                        >
                          <Link
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            className="inline-flex items-center gap-2 text-[2.05rem] font-semibold leading-none tracking-[-0.025em] text-black transition-opacity duration-200 hover:opacity-55 sm:text-[2.55rem]"
                          >
                            <span>{item.label}</span>
                            {item.badge ? (
                              <span className="shrink-0 rounded-full bg-black/8 px-2.5 py-1 text-[9px] font-semibold tracking-[0.06em] text-black/70 uppercase">
                                {item.badge}
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      );
                    }

                    const open = Boolean(openDropdowns[item.id]);

                    return (
                      <li
                        key={item.id}
                        className={menuRevealClass(menuOpen)}
                        style={menuRevealDelay(menuOpen, step)}
                      >
                        <button
                          type="button"
                          aria-expanded={open}
                          onClick={() => toggleDropdown(item.id)}
                          className="inline-flex items-center text-[2.05rem] font-semibold leading-none tracking-[-0.025em] text-black transition-opacity duration-200 hover:opacity-55 sm:text-[2.55rem]"
                        >
                          {item.label}
                          <MenuDropdownChevron open={open} />
                        </button>
                        <div
                          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                          }`}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <ul className="flex flex-col gap-1 py-3 sm:py-3.5">
                              {item.items.map((sub) => (
                                <li key={sub.href}>
                                  <Link
                                    href={sub.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="inline-flex w-fit max-w-full rounded-full px-3 py-1.5 text-[17px] font-medium leading-snug tracking-[-0.01em] text-black/50 transition-colors duration-200 hover:bg-black/6 hover:text-black"
                                  >
                                    {sub.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div
                className={`min-h-0 min-w-0 flex-1 px-3 pt-2 pb-8 sm:px-5 sm:pt-4 lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:px-0 lg:pr-0 lg:pt-14 lg:pb-16 ${menuRevealClass(menuOpen)}`}
                style={menuRevealDelay(menuOpen, showcaseStep)}
              >
                <div className="lg:pr-5">
                  <MenuShowcase
                    projects={projects}
                    events={events}
                    formations={formations}
                    onNavigate={() => setMenuOpen(false)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            className={`shrink-0 border-t border-black/6 bg-white px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 lg:hidden ${menuRevealClass(menuOpen)}`}
            style={menuRevealDelay(menuOpen, showcaseStep + 1)}
          >
            <div className="flex items-center gap-2">
              <BubbleButton
                href={accountHref}
                variant="soft"
                className="min-w-0 flex-1"
                onClick={() => setMenuOpen(false)}
              >
                {accountLabel}
              </BubbleButton>
              <BubbleButton
                href="/soumission"
                variant="primary"
                className="min-w-0 flex-1"
                onClick={() => setMenuOpen(false)}
              >
                {t("nav.quote")}
              </BubbleButton>
            </div>
          </div>
        </nav>
      </div>

      <header
        className={`fixed inset-x-0 top-0 z-50 w-full bg-white text-black transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          navHidden ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-3 sm:h-16 sm:px-5">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              aria-label={menuOpen ? t("nav.menuClose") : t("nav.menuOpen")}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen((v) => !v)}
              onMouseEnter={() => setMenuBtnHovered(true)}
              onMouseLeave={() => setMenuBtnHovered(false)}
              className={`group hidden h-9 w-9 items-center justify-center rounded-full text-black transition-colors duration-200 lg:inline-flex ${
                menuOpen || menuBtnHovered ? "bg-black/6" : "bg-transparent"
              }`}
            >
              <MenuToggleIcon open={menuOpen} />
            </button>
            <BrandLogo height={42} priority />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 sm:gap-3 lg:flex">
              <LanguageDropdown
                locale={locale}
                onChange={(code) => void setLocale(code)}
                tone="light"
              />

              <BubbleButton href={accountHref} variant="soft">
                {accountLabel}
              </BubbleButton>

              <BubbleButton href="/soumission" variant="primary">
                {t("nav.quote")}
              </BubbleButton>
            </div>

            <button
              type="button"
              aria-label={menuOpen ? t("nav.menuClose") : t("nav.menuOpen")}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen((v) => !v)}
              onMouseEnter={() => setMenuBtnHovered(true)}
              onMouseLeave={() => setMenuBtnHovered(false)}
              className={`group inline-flex h-9 w-9 items-center justify-center rounded-full text-black transition-colors duration-200 lg:hidden ${
                menuOpen || menuBtnHovered ? "bg-black/6" : "bg-transparent"
              }`}
            >
              <MenuToggleIcon open={menuOpen} />
            </button>
          </div>
        </div>
      </header>
      <div aria-hidden className="h-14 shrink-0 sm:h-16" />
    </>
  );
}
