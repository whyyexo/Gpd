import { accountSigningSecret } from "@/lib/security/secrets";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "pd_client";
const MAX_AGE = 60 * 60 * 24 * 30;

function secret() {
  return accountSigningSecret();
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

type ClientSession = {
  id: string;
  refresh: string;
};

export function createClientToken(accountId: string, refreshToken: string) {
  const body = Buffer.from(
    JSON.stringify({
      id: accountId,
      refresh: refreshToken,
      exp: Date.now() + MAX_AGE * 1000,
    }),
    "utf8",
  ).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readClientSession(token: string | undefined): ClientSession | null {
  if (!token) return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const mac = token.slice(dot + 1);

  let expected: string;
  try {
    expected = sign(body);
  } catch {
    return null;
  }

  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
      id?: string;
      refresh?: string;
      exp?: number;
    };
    if (!parsed.id || !parsed.refresh || typeof parsed.exp !== "number") return null;
    if (parsed.exp < Date.now()) return null;
    return { id: parsed.id, refresh: parsed.refresh };
  } catch {
    return null;
  }
}

export async function getClientSession() {
  const jar = await cookies();
  return readClientSession(jar.get(COOKIE)?.value);
}

export async function getClientId() {
  const session = await getClientSession();
  return session?.id ?? null;
}

export async function setClientCookie(accountId: string, refreshToken: string) {
  const jar = await cookies();
  jar.set(COOKIE, createClientToken(accountId, refreshToken), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearClientCookie() {
  const jar = await cookies();
  jar.set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}
