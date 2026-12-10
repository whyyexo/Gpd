"use client";

import { useI18n } from "@/components/i18n/LocaleProvider";
import { completeGoogleRedirect, startGoogleSignIn } from "@/lib/firebase/google";
import type { MessageKey } from "@/lib/i18n/messages";
import { track, trackIdentify } from "@/lib/helios/track";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";

type Mode = "login" | "signup";

const fieldClass =
  "mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-[#f4f4f5] px-3.5 text-[15px] text-black outline-none transition placeholder:text-black/35 focus:border-black/25 focus:bg-white";

const NEXT_KEY = "pd_auth_next";

function rememberNext(path: string) {
  try {
    sessionStorage.setItem(NEXT_KEY, path);
    localStorage.setItem(NEXT_KEY, path);
  } catch {
    /* ignore */
  }
}

function consumeNext(fallback: string) {
  try {
    const fromSession = sessionStorage.getItem(NEXT_KEY);
    const fromLocal = localStorage.getItem(NEXT_KEY);
    sessionStorage.removeItem(NEXT_KEY);
    localStorage.removeItem(NEXT_KEY);
    const next = fromSession || fromLocal;
    if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  } catch {
    /* ignore */
  }
  return fallback;
}

function redirectAfterAuth(searchParams: URLSearchParams) {
  const next = searchParams.get("next");
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  const intent = searchParams.get("intent");
  if (intent === "builder" || intent === "soumission") return "/soumission";
  return "/compte";
}

function mapGoogleError(err: unknown, t: (key: MessageKey) => string) {
  const code =
    typeof err === "object" && err && "code" in err ? String(err.code) : "";
  const message =
    typeof err === "object" && err && "message" in err
      ? String((err as { message?: string }).message)
      : "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return null;
  }
  if (code === "auth/popup-blocked") return t("auth.googleBlocked");
  if (code === "auth/unauthorized-domain") return t("auth.googleDomain");
  if (code === "auth/operation-not-allowed") return t("auth.googleOff");
  if (
    code === "auth/invalid-credential" ||
    code === "auth/internal-error" ||
    /requested action is invalid/i.test(message)
  ) {
    return t("auth.googleSetup");
  }
  return t("auth.fail");
}

export function AuthForm({ initialMode = "login" }: { initialMode?: Mode }) {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const finishGoogle = useCallback(
    async (refreshToken: string) => {
      const response = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "google", refreshToken }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        account?: { id?: string; email?: string };
      } | null;
      if (!response.ok) {
        track("login_failure", { method: "google" });
        setError(data?.error ?? t("auth.fail"));
        return;
      }
      track("login_success", { method: "google" });
      if (data?.account?.id) {
        trackIdentify(data.account.id, { email: data.account.email });
      }
      const next = consumeNext(redirectAfterAuth(searchParams));
      router.replace(next);
      router.refresh();
    },
    [router, searchParams, t],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const refreshToken = await completeGoogleRedirect();
        if (!refreshToken || cancelled) return;
        setLoading(true);
        setError(null);
        await finishGoogle(refreshToken);
      } catch (err) {
        if (cancelled) return;
        const mapped = mapGoogleError(err, t);
        if (mapped) setError(mapped);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [finishGoogle, t]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError(t("auth.needEmail"));
      return;
    }

    if (mode === "signup") {
      if (!name.trim()) {
        setError(t("auth.needName"));
        return;
      }
      if (password.length < 8) {
        setError(t("auth.short"));
        return;
      }
      if (password !== confirm) {
        setError(t("auth.mismatch"));
        return;
      }
    }

    setLoading(true);
    try {
      const next = redirectAfterAuth(searchParams);
      const response = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        account?: { id?: string; email?: string };
      } | null;
      if (!response.ok) {
        track(mode === "signup" ? "signup_attempt" : "login_failure", {
          method: "password",
        });
        setError(data?.error ?? t("auth.fail"));
        return;
      }
      if (mode === "signup") {
        track("account_created", { method: "password" });
      } else {
        track("login_success", { method: "password" });
      }
      if (data?.account?.id) {
        trackIdentify(data.account.id, {
          email: data.account.email || email.trim(),
        });
      }
      router.replace(next);
      router.refresh();
    } catch {
      setError(t("auth.fail"));
    } finally {
      setLoading(false);
    }
  }

  async function onGoogle() {
    setError(null);
    setLoading(true);
    try {
      rememberNext(redirectAfterAuth(searchParams));
      const refreshToken = await startGoogleSignIn();
      // null = full-page redirect in progress (page will unload).
      if (!refreshToken) return;
      await finishGoogle(refreshToken);
    } catch (err) {
      const mapped = mapGoogleError(err, t);
      if (mapped) setError(mapped);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <h1 className="text-[1.85rem] font-semibold tracking-[-0.035em] text-black sm:text-[2.1rem]">
        {mode === "login" ? t("auth.login") : t("auth.signup")}
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-black/55">
        {mode === "login" ? t("auth.loginLead") : t("auth.signupLead")}
      </p>

      <div
        role="tablist"
        aria-label="Mode"
        className="mt-8 flex rounded-full bg-[#ececf1] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => {
            setMode("login");
            setError(null);
          }}
          className={`h-9 flex-1 rounded-full text-[13px] font-medium transition ${
            mode === "login" ? "bg-white text-black shadow-sm" : "text-black/50 hover:text-black/70"
          }`}
        >
          {t("auth.login")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => {
            setMode("signup");
            setError(null);
          }}
          className={`h-9 flex-1 rounded-full text-[13px] font-medium transition ${
            mode === "signup" ? "bg-white text-black shadow-sm" : "text-black/50 hover:text-black/70"
          }`}
        >
          {t("auth.signup")}
        </button>
      </div>

      <button
        type="button"
        onClick={() => void onGoogle()}
        disabled={loading}
        className="mt-7 flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-black/10 bg-white text-[14px] font-medium text-black transition hover:bg-black/[0.02] disabled:opacity-45"
      >
        <GoogleMark />
        {t("auth.google")}
      </button>

      <div className="my-6 flex items-center gap-3" aria-hidden>
        <div className="h-px flex-1 bg-black/10" />
        <span className="text-[12px] text-black/40">{t("auth.or")}</span>
        <div className="h-px flex-1 bg-black/10" />
      </div>

      <form onSubmit={onSubmit} className="space-y-3.5">
        {mode === "signup" ? (
          <label htmlFor="name" className="block">
            <span className="text-[13px] font-medium text-black/60">{t("auth.name")}</span>
            <input
              id="name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={fieldClass}
            />
          </label>
        ) : null}

        <label htmlFor="email" className="block">
          <span className="text-[13px] font-medium text-black/60">{t("auth.email")}</span>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass}
          />
        </label>

        <label htmlFor="password" className="block">
          <span className="text-[13px] font-medium text-black/60">{t("auth.password")}</span>
          <input
            id="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldClass}
          />
        </label>

        {mode === "signup" ? (
          <label htmlFor="confirm" className="block">
            <span className="text-[13px] font-medium text-black/60">{t("auth.confirm")}</span>
            <input
              id="confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={fieldClass}
            />
          </label>
        ) : null}

        {error ? (
          <p role="alert" className="text-[13px] font-medium text-[#9b1c1c]">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-1 flex h-11 w-full items-center justify-center rounded-full bg-black text-[14px] font-medium text-white transition hover:bg-black/85 disabled:opacity-45"
        >
          {loading
            ? t("auth.wait")
            : mode === "login"
              ? t("auth.submitLogin")
              : t("auth.submitSignup")}
        </button>
      </form>

      <p className="mt-8 text-center text-[12px] leading-relaxed text-black/40">
        {t("auth.legalBefore")}{" "}
        <Link
          href="/legal/terms"
          className="text-black/55 underline underline-offset-2 transition hover:text-black"
        >
          {t("auth.legalTerms")}
        </Link>{" "}
        {t("auth.legalAnd")}{" "}
        <Link
          href="/legal/privacy"
          className="text-black/55 underline underline-offset-2 transition hover:text-black"
        >
          {t("auth.legalPrivacy")}
        </Link>
        {t("auth.legalAfter")}
      </p>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.5 5.7-6.7 7.1l6.3 5.3C37.4 38.4 44 33 44 24c0-1.2-.1-2.3-.4-3.5z" />
    </svg>
  );
}
