import { cookies } from "next/headers";
import { LOCALES, type Locale } from "@/lib/i18n/messages";

export const LOCALE_COOKIE = "pd_locale";

export function parseLocale(value: string | undefined): Locale {
  return value === "en" ? "en" : "fr";
}

export async function getLocale(): Promise<Locale> {
  const jar = await cookies();
  const value = jar.get(LOCALE_COOKIE)?.value;
  return LOCALES.includes(value as Locale) ? (value as Locale) : "fr";
}
