"use client";

import {
  messages,
  translate,
  type Locale,
  type MessageKey,
} from "@/lib/i18n/messages";
import { useRouter } from "next/navigation";
import { createContext, useContext, useMemo, type ReactNode } from "react";

type I18n = {
  locale: Locale;
  t: (key: MessageKey) => string;
  setLocale: (locale: Locale) => Promise<void>;
};

const LocaleContext = createContext<I18n | null>(null);

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const router = useRouter();
  const value = useMemo<I18n>(
    () => ({
      locale,
      t: (key) => translate(locale, key),
      setLocale: async (next) => {
        await fetch("/api/locale", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale: next }),
        });
        router.refresh();
      },
    }),
    [locale, router],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    return {
      locale: "fr" as Locale,
      t: (key: MessageKey) => messages.fr[key],
      setLocale: async () => {},
    };
  }
  return ctx;
}
