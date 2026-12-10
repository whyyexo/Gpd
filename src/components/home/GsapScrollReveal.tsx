"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isIgnored(el: Element) {
  return Boolean(el.closest("[data-reveal-ignore], header, [data-reveal-skip]"));
}

/** Titre de section : sortie du sol. */
function revealTitle(el: HTMLElement) {
  gsap.fromTo(
    el,
    {
      autoAlpha: 0,
      y: 56,
      clipPath: "inset(100% 0 0 0)",
    },
    {
      autoAlpha: 1,
      y: 0,
      clipPath: "inset(0% 0 0 0)",
      duration: 0.85,
      ease: "power3.out",
      immediateRender: true,
      scrollTrigger: {
        trigger: el,
        start: "top 90%",
        once: true,
      },
    },
  );
}

/** Reveal normal : fade + léger rise. */
function revealSoft(el: HTMLElement | HTMLElement[], trigger?: HTMLElement) {
  const targets = Array.isArray(el) ? el : [el];
  if (!targets.length) return;

  gsap.fromTo(
    targets,
    { autoAlpha: 0, y: 24 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.7,
      stagger: targets.length > 1 ? 0.07 : 0,
      ease: "power2.out",
      immediateRender: true,
      scrollTrigger: {
        trigger: trigger ?? targets[0],
        start: "top 90%",
        once: true,
      },
    },
  );
}

export function GsapScrollReveal() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const marked = new Set<HTMLElement>();

      // Titres de section uniquement : effet sol
      const titles = gsap.utils
        .toArray<HTMLElement>(
          '[data-reveal] > h2, [data-reveal-title], [data-reveal="ground"]',
        )
        .filter((el) => !isIgnored(el));

      titles.forEach((el) => {
        marked.add(el);
        revealTitle(el);
      });

      // Blocs data-reveal (hors titres déjà traités)
      gsap.utils
        .toArray<HTMLElement>("[data-reveal]")
        .filter((el) => !isIgnored(el) && !marked.has(el) && el.dataset.reveal !== "ground")
        .forEach((el) => {
          // Si le bloc contient un h2 déjà animé, on anime le reste sans rejouer le titre
          const title = el.querySelector<HTMLElement>("h2");
          if (title && marked.has(title)) {
            const others = Array.from(el.children).filter(
              (child): child is HTMLElement =>
                child instanceof HTMLElement && child !== title,
            );
            if (others.length) revealSoft(others, el);
            marked.add(el);
            return;
          }
          marked.add(el);
          revealSoft(el);
        });

      // Staggers : reveal normal
      gsap.utils
        .toArray<HTMLElement>("[data-reveal-stagger]")
        .filter((el) => !isIgnored(el))
        .forEach((parent) => {
          const markedKids = parent.querySelectorAll<HTMLElement>(
            ":scope > [data-reveal-item]",
          );
          const kids =
            markedKids.length > 0
              ? Array.from(markedKids)
              : Array.from(parent.querySelectorAll<HTMLElement>(":scope > *"));
          if (!kids.length) return;
          kids.forEach((kid) => marked.add(kid));
          revealSoft(kids, parent);
        });
    });

    const refresh = () => ScrollTrigger.refresh();
    const raf = window.requestAnimationFrame(refresh);
    const t = window.setTimeout(refresh, 100);
    window.addEventListener("load", refresh);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
