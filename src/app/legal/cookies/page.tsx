import { LegalDocument } from "@/components/legal/LegalDocument";
import { getLegalDoc } from "@/data/legal";
import { getLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Témoins",
  description: "Politique relative aux témoins (cookies) de Passiondynamik.",
  robots: { index: true, follow: true },
};

export default async function CookiesPage() {
  const locale = await getLocale();
  return <LegalDocument doc={getLegalDoc("cookies", locale)} locale={locale} />;
}
