import { getFirebaseAuth } from "@/lib/firebase/client";
import {
  GoogleAuthProvider,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type UserCredential,
} from "firebase/auth";

function provider() {
  const google = new GoogleAuthProvider();
  google.setCustomParameters({ prompt: "select_account" });
  google.addScope("email");
  google.addScope("profile");
  return google;
}

/** One shared promise so React Strict Mode doesn't consume the redirect twice. */
let redirectCompletion: Promise<string | null> | null = null;

async function refreshFromCredential(result: UserCredential) {
  const refreshToken = result.user.refreshToken;
  const auth = getFirebaseAuth();
  if (auth) await signOut(auth).catch(() => undefined);
  return refreshToken;
}

/**
 * Mobile / touch / in-app browsers: popup Google is unreliable.
 * Prefer a full-page redirect there.
 */
export function shouldUseGoogleRedirect() {
  if (typeof window === "undefined") return true;
  const ua = navigator.userAgent || "";
  if (/Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    return true;
  }
  try {
    if (window.matchMedia("(pointer: coarse)").matches) return true;
    if (window.matchMedia("(hover: none)").matches) return true;
  } catch {
    /* ignore */
  }
  const nav = navigator as Navigator & { standalone?: boolean };
  if (nav.standalone) return true;
  if (window.innerWidth < 768) return true;
  return false;
}

/**
 * Completes a pending Google redirect, if any. Returns the refresh token or null.
 */
export function completeGoogleRedirect() {
  if (!redirectCompletion) {
    redirectCompletion = (async () => {
      const auth = getFirebaseAuth();
      if (!auth) return null;
      const result = await getRedirectResult(auth);
      if (!result) return null;
      return refreshFromCredential(result);
    })().catch((error) => {
      redirectCompletion = null;
      throw error;
    });
  }
  return redirectCompletion;
}

/**
 * Google sign-in.
 * Mobile → redirect. Desktop → popup, with redirect fallback if blocked.
 */
export async function startGoogleSignIn(): Promise<string | null> {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase indisponible.");

  redirectCompletion = null;

  if (shouldUseGoogleRedirect()) {
    await signInWithRedirect(auth, provider());
    return null;
  }

  try {
    const result = await signInWithPopup(auth, provider());
    return refreshFromCredential(result);
  } catch (error) {
    const code =
      typeof error === "object" && error && "code" in error
        ? String((error as { code?: string }).code)
        : "";

    // Domain / provider misconfig — surface immediately, don't redirect into a loop.
    if (
      code === "auth/unauthorized-domain" ||
      code === "auth/operation-not-allowed" ||
      code === "auth/invalid-api-key" ||
      code === "auth/api-key-not-valid.-please-pass-a-valid-api-key."
    ) {
      throw error;
    }

    // Popup blocked / closed / flaky browser → full-page redirect.
    if (
      code === "auth/popup-blocked" ||
      code === "auth/popup-closed-by-user" ||
      code === "auth/cancelled-popup-request" ||
      code === "auth/internal-error" ||
      code === "auth/argument-error" ||
      code === "auth/web-storage-unsupported" ||
      code === "auth/network-request-failed"
    ) {
      await signInWithRedirect(auth, provider());
      return null;
    }

    // Last resort on unknown popup failures: try redirect once.
    try {
      await signInWithRedirect(auth, provider());
      return null;
    } catch {
      throw error;
    }
  }
}
