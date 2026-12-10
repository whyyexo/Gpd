import { LegalDocument } from "@/components/legal/LegalDocument";
import { getLegalDoc } from "@/data/legal";
import { getLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions",
  description: "Conditions d’utilisation et de service de Passiondynamik.",
  robots: { index: true, follow: true },
};

export default async function TermsPage() {
  const locale = await getLocale();
  return <LegalDocument doc={getLegalDoc("terms", locale)} locale={locale} />;
}
