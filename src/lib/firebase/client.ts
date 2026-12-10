import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
  type Auth,
} from "firebase/auth";

const measurementId = process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID;

/** Live hosts that serve the /__/auth rewrite (same-origin Google redirect). */
const SAME_ORIGIN_AUTH_HOSTS = new Set([
  "www.groupepassiondynamik.ca",
  "groupepassiondynamik.ca",
  "passiondynamik.vercel.app",
]);

/**
 * Same-origin authDomain on the live site (needs next.config `/__/auth` rewrite).
 * Keep firebaseapp.com on localhost / unknown hosts so Google OAuth URIs stay valid.
 */
function resolveAuthDomain() {
  const fallback =
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    "passiondynamik.firebaseapp.com";
  if (typeof window === "undefined") return fallback;
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") return fallback;
  if (SAME_ORIGIN_AUTH_HOSTS.has(host)) return host;
  return fallback;
}

function firebaseConfig() {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: resolveAuthDomain(),
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    ...(measurementId ? { measurementId } : {}),
  };
}

export function getFirebaseApp(): FirebaseApp | null {
  const config = firebaseConfig();
  if (!config.apiKey || !config.appId) return null;
  return getApps().length > 0 ? getApp() : initializeApp(config);
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  if (!app) return null;
  try {
    return initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    // Already initialized in this runtime (HMR / second call).
    return getAuth(app);
  }
}
