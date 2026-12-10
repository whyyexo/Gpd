import { LogoutButton } from "@/components/account/LogoutButton";
import { IllosQueueEmptyState } from "@/components/ui/illos-queue-empty-state";
import { isAdminEmail } from "@/lib/admin/access";
import { getClientId } from "@/lib/accounts/session";
import { getAccountById } from "@/lib/accounts/store";
import { getLocale } from "@/lib/i18n/locale";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compte",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const accountId = await getClientId();
  if (!accountId) redirect("/login?next=/compte");
  const account = await getAccountById(accountId);
  if (!account) redirect("/login?next=/compte");

  const locale = await getLocale();
  const en = locale === "en";
  const admin = await isAdminEmail(account.email);

  return (
    <main className="flex min-h-[calc(100dvh-3.5rem)] flex-1 flex-col bg-[var(--surface-pale)] text-black sm:min-h-[calc(100dvh-4rem)]">
      <div className="mx-auto flex w-full max-w-[920px] flex-1 flex-col px-5 pt-6 pb-8 sm:px-8 sm:pt-8">
        <header className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-medium tracking-[-0.01em] text-black">
              {account.name}
            </h1>
            <p className="truncate text-[12px] text-black/40">{account.email}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {admin ? (
              <Link
                href="/admin"
                className="text-[12px] text-black/35 underline-offset-2 hover:text-black/55 hover:underline"
              >
                Admin
              </Link>
            ) : null}
            <LogoutButton />
          </div>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center py-6">
          <IllosQueueEmptyState
            className="w-full max-w-2xl"
            artClassName="max-w-[560px] bg-[var(--surface-pale)] sm:max-w-[640px]"
            title={en ? "Coming soon" : "Bientôt disponible"}
            description={
              en
                ? "Manage your account, rewards and follow-ups here."
                : "Gère ton compte, tes récompenses et tes suivis ici."
            }
          />
        </div>
      </div>
    </main>
  );
}
