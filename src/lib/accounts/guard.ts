import { getAccountById } from "@/lib/accounts/store";
import type { PublicAccount } from "@/lib/accounts/types";
import { getClientId } from "@/lib/accounts/session";
import { NextResponse } from "next/server";

export type AuthedUser = {
  account: PublicAccount;
};

/**
 * Requires a signed cookie whose refresh token still validates with Firebase.
 */
export async function requireUser(): Promise<AuthedUser | NextResponse> {
  const id = await getClientId();
  if (!id) {
    return NextResponse.json({ error: "Connectez-vous pour continuer." }, { status: 401 });
  }
  const account = await getAccountById(id);
  if (!account) {
    return NextResponse.json({ error: "Session expirée. Reconnectez-vous." }, { status: 401 });
  }
  return { account };
}

export function isAuthedUser(
  value: AuthedUser | NextResponse,
): value is AuthedUser {
  return !(value instanceof NextResponse) && "account" in value;
}
