"use client";

import { useEffect, useId, useRef, useState } from "react";

const LOCALES = [
  {
    code: "fr",
    label: "FR",
    name: "Français",
    flag: "/flags/fr.svg",
  },
  {
    code: "en",
    label: "EN",
    name: "English",
    flag: "/flags/gb.svg",
  },
] as const;

export type LocaleCode = (typeof LOCALES)[number]["code"];

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="9"
      height="9"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden
      className={`opacity-50 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
    >
      <path d="M3 4.5 6 7.5 9 4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Flag({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={16}
      height={16}
      className="h-4 w-4 shrink-0 rounded-full"
      draggable={false}
    />
  );
}

export function LanguageDropdown({
  locale,
  onChange,
  tone = "dark",
}: {
  locale: LocaleCode;
  onChange: (code: LocaleCode) => void;
  tone?: "dark" | "light";
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const current = LOCALES.find((l) => l.code === locale) ?? LOCALES[0];
  const isLight = tone === "light";

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Langue : ${current.name}`}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex h-9 items-center gap-1.5 text-[13px] font-medium tracking-[-0.01em] transition-colors ${
          isLight
            ? "text-black/60 hover:text-black"
            : "text-white/70 hover:text-white"
        }`}
      >
        <Flag src={current.flag} />
        <span>{current.label}</span>
        <ChevronIcon open={open} />
      </button>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="Langue"
          className={`absolute right-0 top-[calc(100%+0.4rem)] w-[10.5rem] rounded-2xl p-1.5 ${
            isLight
              ? "border border-black/10 bg-white shadow-[0_16px_48px_rgba(0,0,0,0.12)]"
              : "border border-white/10 bg-[#141414] shadow-[0_16px_48px_rgba(0,0,0,0.55)]"
          }`}
        >
          {LOCALES.map((item) => {
            const selected = item.code === locale;
            return (
              <li key={item.code} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(item.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] font-medium tracking-[-0.01em] transition-colors ${
                    isLight
                      ? selected
                        ? "bg-black/5 text-black"
                        : "text-black/55 hover:bg-black/[0.04] hover:text-black"
                      : selected
                        ? "bg-white/10 text-white"
                        : "text-white/60 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <Flag src={item.flag} />
                  <span>{item.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
