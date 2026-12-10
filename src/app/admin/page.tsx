import { AdminDesk } from "@/components/admin/AdminDesk";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { getAccountById } from "@/lib/accounts/store";
import { getClientId } from "@/lib/accounts/session";
import { seedAdminEmails } from "@/lib/admin/access";
import { nameFromEmail, shortAdminName } from "@/lib/admin/display-name";
import { isAdminRequest } from "@/lib/admin/session";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false },
};

async function resolveAdminName() {
  const id = await getClientId();
  if (id) {
    const account = await getAccountById(id);
    if (account?.name?.trim()) return shortAdminName(account.name);
    if (account?.email) return shortAdminName(nameFromEmail(account.email));
  }
  const seed = seedAdminEmails()[0];
  if (seed) return shortAdminName(nameFromEmail(seed));
  return "Admin";
}

export default async function AdminPage() {
  const allowed = await isAdminRequest();

  if (allowed) {
    const adminName = await resolveAdminName();
    return <AdminDesk adminName={adminName} />;
  }

  return (
    <main className="flex-1 bg-[var(--surface-pale)] px-3 py-10 text-black sm:px-5 sm:py-14">
      <div className="mx-auto w-full max-w-sm">
        <AdminLogin />
      </div>
    </main>
  );
}
