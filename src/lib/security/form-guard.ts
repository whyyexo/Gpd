/**
 * Anti-spam léger pour formulaires publics (contact / soumission).
 * Honeypot + délai minimum + rate limit mémoire par IP.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const MIN_DWELL_MS = 1200;

function prune(now: number) {
  if (buckets.size < 500) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim() ||
    "unknown"
  );
}

export function assertNotBot(input: {
  honeypot?: string | null;
  openedAt?: string | number | null;
  ip: string;
  scope: string;
}): { ok: true } | { ok: false; status: number; error: string } {
  if (String(input.honeypot || "").trim()) {
    // Silence bots that fill honeypot — look like success to the client.
    return { ok: false, status: 204, error: "" };
  }

  const openedRaw = input.openedAt;
  const opened =
    typeof openedRaw === "number"
      ? openedRaw
      : typeof openedRaw === "string" && openedRaw.trim()
        ? Number(openedRaw)
        : NaN;

  // openedAt manquant / invalide : on laisse passer (honeypot + rate limit restent).
  if (Number.isFinite(opened) && opened > 0) {
    const dwell = Date.now() - opened;
    if (dwell < MIN_DWELL_MS) {
      return { ok: false, status: 400, error: "Réessayez dans un instant." };
    }
    if (dwell > 1000 * 60 * 60 * 12) {
      return { ok: false, status: 400, error: "Session expirée. Rechargez la page." };
    }
  }

  const now = Date.now();
  prune(now);
  const key = `${input.scope}:${input.ip}`;
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true };
  }
  if (existing.count >= MAX_PER_WINDOW) {
    return {
      ok: false,
      status: 429,
      error: "Trop de demandes. Réessayez plus tard.",
    };
  }
  existing.count += 1;
  return { ok: true };
}
