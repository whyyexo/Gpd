"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  label: string;
  badgeLabel: string;
};

function Star({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M12 2.5l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.8 6.1 20.7l1.2-6.6L2.4 9.5l6.7-.9L12 2.5z" />
    </svg>
  );
}

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.5 5.7-6.7 7.1l6.3 5.3C37.4 38.4 44 33 44 24c0-1.2-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}

export function AboutRatingStars({ label, badgeLabel }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stars = starsRef.current;
    const labelEl = labelRef.current;
    const badgeEl = badgeRef.current;
    if (!section || !stars || !labelEl || !badgeEl) return;

    const icons = stars.querySelectorAll<SVGElement>("svg");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      gsap.set([icons, labelEl, badgeEl], { autoAlpha: 1, y: 0, scale: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(icons, { autoAlpha: 0, y: 36, scale: 0.6 });
      gsap.set([labelEl, badgeEl], { autoAlpha: 0, y: 28 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 72%",
          once: true,
        },
      });

      tl.to(icons, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.55,
        stagger: 0.12,
        ease: "back.out(1.6)",
      })
        .to(
          labelEl,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.75,
            ease: "power2.out",
          },
          "-=0.15",
        )
        .to(
          badgeEl,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.65,
            ease: "power2.out",
          },
          "-=0.35",
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[60svh] flex-col items-center justify-center px-5 py-20 text-center sm:min-h-[65svh] sm:px-8 sm:py-28"
      aria-label={label}
    >
      <div
        ref={starsRef}
        className="flex items-center justify-center gap-2 text-[#f5c518] sm:gap-3"
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className="h-[clamp(2.75rem,9vw,5.5rem)] w-[clamp(2.75rem,9vw,5.5rem)]"
          />
        ))}
      </div>
      <p
        ref={labelRef}
        className="mt-7 max-w-[16em] text-[clamp(1.15rem,3vw,1.75rem)] font-medium tracking-[-0.025em] text-black/55 sm:mt-9"
      >
        {label}
      </p>
      <div
        ref={badgeRef}
        className="mt-5 inline-flex items-center gap-2 rounded-full border border-black/8 bg-white px-3 py-1.5 text-[12px] font-medium text-black/60 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <GoogleMark className="h-4 w-4 shrink-0" />
        <span>{badgeLabel}</span>
      </div>
    </section>
  );
}
