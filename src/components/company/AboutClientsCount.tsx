"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  value?: number;
  label: string;
  suffix?: string;
};

function formatFr(n: number) {
  return new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 0 }).format(
    Math.round(n),
  );
}

export function AboutClientsCount({
  value = 10_000,
  label,
  suffix = "+",
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const numberRef = useRef<HTMLParagraphElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const numberEl = numberRef.current;
    const labelEl = labelRef.current;
    if (!section || !numberEl || !labelEl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      numberEl.textContent = `${formatFr(value)}${suffix}`;
      return;
    }

    const state = { n: 0 };
    const ctx = gsap.context(() => {
      gsap.set([numberEl, labelEl], { autoAlpha: 0, y: 48 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 72%",
          once: true,
        },
      });

      tl.to(numberEl, {
        autoAlpha: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
      })
        .to(
          state,
          {
            n: value,
            duration: 2.5,
            ease: "power2.out",
            onUpdate: () => {
              numberEl.textContent = `${formatFr(state.n)}${suffix}`;
            },
          },
          "-=0.4",
        )
        .to(
          labelEl,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
          },
          "-=1.7",
        );
    }, section);

    return () => ctx.revert();
  }, [value, suffix]);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[70svh] flex-col items-center justify-center px-5 py-24 text-center sm:min-h-[75svh] sm:px-8 sm:py-32"
    >
      <p
        ref={numberRef}
        className="font-semibold tracking-[-0.06em] text-black tabular-nums leading-none"
        style={{ fontSize: "clamp(4.5rem, 18vw, 11rem)" }}
        aria-label={`${formatFr(value)}${suffix}`}
      >
        0{suffix}
      </p>
      <p
        ref={labelRef}
        className="mt-6 max-w-[16em] text-[clamp(1.15rem,3vw,1.75rem)] font-medium tracking-[-0.025em] text-black/55 sm:mt-8"
      >
        {label}
      </p>
    </section>
  );
}
