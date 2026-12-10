"use client";

import { useEffect, useState, type ComponentType } from "react";

function connectionIsConstrained() {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const c = nav.connection;
  if (!c) return false;
  if (c.saveData) return true;
  return c.effectiveType === "slow-2g" || c.effectiveType === "2g";
}

function useAfterIdle<T>(
  load: () => Promise<T>,
  delayMs: number,
  opts?: { skipWhenConstrained?: boolean },
): T | null {
  const [value, setValue] = useState<T | null>(null);

  useEffect(() => {
    let cancelled = false;
    let idleId = 0;
    let timeoutId = 0;

    if (opts?.skipWhenConstrained && connectionIsConstrained()) {
      return () => {
        cancelled = true;
      };
    }

    const delay = connectionIsConstrained() ? delayMs + 4000 : delayMs;

    const run = () => {
      void load()
        .then((next) => {
          if (!cancelled) setValue(() => next);
        })
        .catch(() => {
          /* ignore chunk load errors */
        });
    };

    timeoutId = window.setTimeout(() => {
      if (typeof window !== "undefined" && "requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(() => run(), { timeout: 3500 });
      } else {
        run();
      }
    }, delay);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      if (idleId && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
    };
    // Intentionally once per mount — load/delay are fixed per call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return value;
}

function HeliosLazy({ projectId }: { projectId?: string }) {
  const Boot = useAfterIdle(
    () =>
      import("@/components/helios/HeliosBoot").then(
        (m) => m.HeliosBoot as ComponentType<{ projectId?: string }>,
      ),
    4500,
  );
  if (!Boot) return null;
  return <Boot projectId={projectId} />;
}

function FirebaseLazy() {
  const Comp = useAfterIdle(
    () =>
      import("@/components/firebase/FirebaseAnalytics").then(
        (m) => m.FirebaseAnalytics as ComponentType,
      ),
    7000,
    { skipWhenConstrained: true },
  );
  if (!Comp) return null;
  return <Comp />;
}

function GsapLazy() {
  const Comp = useAfterIdle(
    () =>
      import("@/components/home/GsapScrollReveal").then(
        (m) => m.GsapScrollReveal as ComponentType,
      ),
    3200,
  );
  if (!Comp) return null;
  return <Comp />;
}

/** Deferred analytics + GSAP — keeps them off the critical mobile path. */
export function DeferredBoot({ projectId }: { projectId?: string }) {
  return (
    <>
      <HeliosLazy projectId={projectId} />
      <FirebaseLazy />
      <GsapLazy />
    </>
  );
}
