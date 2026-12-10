import { isCurrentAccountAdmin } from "@/lib/admin/access";
import {
  adminPasswordConfigured,
  adminSigningSecret,
  isProductionRuntime,
} from "@/lib/security/secrets";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "pd_admin";
const MAX_AGE = 60 * 60 * 24 * 14;

function secret() {
  return adminSigningSecret();
}

export function adminPasswordRequired() {
  return adminPasswordConfigured();
}

function sign(exp: string) {
  return createHmac("sha256", secret()).update(exp).digest("hex");
}

export function createAdminToken() {
  const exp = String(Date.now() + MAX_AGE * 1000);
  return `${exp}.${sign(exp)}`;
}

export function verifyAdminToken(token: string | undefined) {
  if (!token) return false;
  // Never accept forged cookies signed with a missing/default secret in prod.
  if (isProductionRuntime() && !adminPasswordConfigured()) return false;

  const [exp, mac] = token.split(".");
  if (!exp || !mac) return false;
  if (Number(exp) < Date.now()) return false;

  let expected: string;
  try {
    expected = sign(exp);
  } catch {
    return false;
  }

  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function isAdminRequest() {
  const jar = await cookies();
  if (verifyAdminToken(jar.get(COOKIE)?.value)) return true;
  if (await isCurrentAccountAdmin()) return true;
  // Open panel only in local development when no password is configured.
  if (!adminPasswordRequired() && !isProductionRuntime()) {
    return true;
  }
  return false;
}

export async function setAdminCookie() {
  if (!adminPasswordConfigured()) {
    throw new Error("ADMIN_PASSWORD requis pour ouvrir une session admin.");
  }
  const jar = await cookies();
  jar.set(COOKIE, createAdminToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearAdminCookie() {
  const jar = await cookies();
  jar.set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export const ADMIN_COOKIE = COOKIE;
