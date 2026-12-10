/**
 * Secrets used to sign session cookies. Defaults exist only for local
 * development; production must set real values or auth is refused.
 */

const ACCOUNT_DEV_FALLBACK = "passiondynamik-clients";
const ADMIN_DEV_FALLBACK = "passiondynamik-dev";

export function isProductionRuntime() {
  return process.env.NODE_ENV === "production";
}

export function accountSigningSecret() {
  const value = process.env.ACCOUNT_SECRET?.trim();
  if (value) return value;
  if (isProductionRuntime()) {
    throw new Error("ACCOUNT_SECRET manquant en production.");
  }
  return ACCOUNT_DEV_FALLBACK;
}

export function adminSigningSecret() {
  const value = process.env.ADMIN_PASSWORD?.trim();
  if (value) return value;
  if (isProductionRuntime()) {
    throw new Error("ADMIN_PASSWORD manquant en production.");
  }
  return ADMIN_DEV_FALLBACK;
}

export function adminPasswordConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

export function accountSecretConfigured() {
  return Boolean(process.env.ACCOUNT_SECRET?.trim());
}
