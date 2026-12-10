/**
 * Portfolio stub — Firebase Admin / Firestore / Storage wiring is omitted.
 * Client-side Firebase Auth UI remains for craft demonstration.
 */
import type { App } from "firebase-admin/app";
import type { Firestore } from "firebase-admin/firestore";

type AdminBucket = {
  // Opaque in the portfolio cut — production uses firebase-admin/storage.
  name?: string;
};

export function getFirebaseAdminApp(): App | null {
  return null;
}

export function getAdminDb(): Firestore | null {
  return null;
}

export function getAdminBucket(): AdminBucket | null {
  return null;
}

export function hasFirebaseAdmin(): boolean {
  return false;
}

/** Vercel / Lambda : le disque du projet est en lecture seule. */
export function isReadonlyRuntime(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
}
