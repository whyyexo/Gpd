import { SoumissionForm } from "@/components/soumission/SoumissionForm";
import { getClientId } from "@/lib/accounts/session";
import { getAccountById } from "@/lib/accounts/store";
import { getLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Soumission",
  description: "Soumission Passiondynamik.",
};

export default async function SoumissionPage() {
  const locale = await getLocale();
  const accountId = await getClientId();
  const account = accountId ? await getAccountById(accountId) : null;

  return (
    <main className="min-h-[100svh] flex-1 bg-white text-black">
      <div className="mx-auto w-full max-w-[980px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <SoumissionForm
          locale={locale}
          initialAccount={
            account
              ? { id: account.id, name: account.name, email: account.email }
              : null
          }
        />
      </div>
    </main>
  );
}
