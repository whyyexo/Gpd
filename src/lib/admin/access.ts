import { isAdminEmail, listAllAdminEmails, seedAdminEmails } from "@/lib/admin/store";

export { isAdminEmail, seedAdminEmails };

/** @deprecated Prefer listAllAdminEmails — kept for sync env-only checks. */
export function adminEmails() {
  return seedAdminEmails();
}

export async function isCurrentAccountAdmin() {
  const { getClientId } = await import("@/lib/accounts/session");
  const { getAccountById } = await import("@/lib/accounts/store");
  const id = await getClientId();
  if (!id) return false;
  const account = await getAccountById(id);
  return await isAdminEmail(account?.email);
}

export async function listAdminsForPanel() {
  const { listManagedAdmins } = await import("@/lib/admin/store");
  const seed = seedAdminEmails();
  const managed = await listManagedAdmins();
  return {
    seed,
    managed,
    all: await listAllAdminEmails(),
  };
}
