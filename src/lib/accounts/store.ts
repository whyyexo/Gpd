import { ensureProfile, rememberAccount } from "@/lib/accounts/profile";
import { accountFromRefresh, signInWithEmail, signUpWithEmail } from "@/lib/firebase/identity";
import type { PublicAccount } from "@/lib/accounts/types";
import { getClientSession } from "@/lib/accounts/session";

export async function getAccountById(id: string): Promise<PublicAccount | null> {
  const session = await getClientSession();
  if (!session || session.id !== id) return null;
  const account = await accountFromRefresh(session.refresh);
  if (!account || account.id !== id) return null;
  return ensureProfile(account);
}

export async function registerAccount(input: { name: string; email: string; password: string }) {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  if (!name) throw new Error("Indiquez votre nom.");
  if (!email.includes("@")) throw new Error("Courriel invalide.");
  if (input.password.length < 8) {
    throw new Error("Le mot de passe doit contenir au moins 8 caractères.");
  }
  const signed = await signUpWithEmail({ name, email, password: input.password });
  const profile = await rememberAccount(signed, "signup");
  return { ...profile, refreshToken: signed.refreshToken };
}

export async function loginAccount(email: string, password: string) {
  const signed = await signInWithEmail(email.trim().toLowerCase(), password);
  if (!signed) return null;
  const profile = await rememberAccount(signed, "login");
  return { ...profile, refreshToken: signed.refreshToken };
}
