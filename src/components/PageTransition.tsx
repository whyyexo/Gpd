"use client";

import { scrollPageToTop } from "@/lib/scroll-to-top";
import { animate } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

const DURATION = 0.6;
/** Rapide au début, un peu plus lent à la fin */
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function PageTransition({ children }: { children: ReactNode }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const busyRef = useRef(false);
  const pendingPathRef = useRef<string | null>(null);
  const isFirstPathRef = useRef(true);
  const animRef = useRef<ReturnType<typeof animate> | null>(null);

  const unlock = useCallback(() => {
    busyRef.current = false;
    pendingPathRef.current = null;
  }, []);

  const setY = useCallback((yPercent: number) => {
    const el = overlayRef.current;
    if (!el) return;
    el.style.transform = `translate3d(0, ${yPercent}%, 0)`;
  }, []);

  const cover = useCallback(async () => {
    const el = overlayRef.current;
    if (!el) return;
    animRef.current?.stop();
    setY(100);
    animRef.current = animate(
      el,
      { y: ["100%", "0%"] },
      { duration: DURATION, ease: EASE },
    );
    await animRef.current;
  }, [setY]);

  const reveal = useCallback(async () => {
    const el = overlayRef.current;
    if (!el) return;
    animRef.current?.stop();
    animRef.current = animate(
      el,
      { y: ["0%", "-100%"] },
      { duration: DURATION, ease: EASE },
    );
    await animRef.current;
    setY(100);
  }, [setY]);

  const transitionTo = useCallback(
    async (href: string) => {
      if (busyRef.current) return;

      const url = new URL(href, window.location.origin);
      const nextPath = `${url.pathname}${url.search}${url.hash}`;
      const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (nextPath === current) {
        if (!url.hash) scrollPageToTop();
        return;
      }

      busyRef.current = true;
      pendingPathRef.current = url.pathname;

      try {
        await cover();
        scrollPageToTop();
        router.push(nextPath);
      } catch {
        setY(100);
        unlock();
      }
    },
    [cover, router, setY, unlock],
  );

  useEffect(() => {
    setY(100);
    unlock();
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
  }, [setY, unlock]);

  useEffect(() => {
    if (isFirstPathRef.current) {
      isFirstPathRef.current = false;
      scrollPageToTop();
      return;
    }

    scrollPageToTop();

    const pending = pendingPathRef.current;

    if (pending && pathname === pending) {
      pendingPathRef.current = null;
      void reveal().finally(() => {
        scrollPageToTop();
        unlock();
      });
      return;
    }

    if (pending && pathname !== pending) return;

    busyRef.current = true;
    setY(0);
    void reveal().finally(() => {
      scrollPageToTop();
      unlock();
    });
  }, [pathname, reveal, setY, unlock]);

  useEffect(() => {
    function isModifiedClick(event: MouseEvent) {
      return (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      );
    }

    function onClick(event: MouseEvent) {
      if (busyRef.current || isModifiedClick(event)) return;

      const target = event.target as Element | null;
      const anchor = target?.closest?.("a");
      if (!anchor) return;

      if (
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        anchor.getAttribute("rel")?.includes("external")
      ) {
        return;
      }

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:")) return;

      let url: URL;
      try {
        url = new URL(href, window.location.origin);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;

      // Ancres same-page : scroll natif, pas de wipe
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search &&
        url.hash
      ) {
        return;
      }

      event.preventDefault();
      void transitionTo(url.href);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [transitionTo]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {children}
      {/* Sous la navbar uniquement — elle reste toujours au-dessus */}
      <div
        ref={overlayRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[80] bg-black will-change-transform"
        style={{ transform: "translate3d(0, 100%, 0)" }}
      />
    </div>
  );
}
