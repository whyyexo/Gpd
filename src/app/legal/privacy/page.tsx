import { LegalDocument } from "@/components/legal/LegalDocument";
import { getLegalDoc } from "@/data/legal";
import { getLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Confidentialité",
  description: "Politique de confidentialité de Passiondynamik.",
  robots: { index: true, follow: true },
};

export default async function PrivacyPage() {
  const locale = await getLocale();
  return <LegalDocument doc={getLegalDoc("privacy", locale)} locale={locale} />;
}
