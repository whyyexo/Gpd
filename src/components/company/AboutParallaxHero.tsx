"use client";

import { BubbleButton } from "@/components/ui/BubbleButton";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useLayoutEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  title: string;
  titleLine2: string;
  ctaLabel: string;
  ctaHref?: string;
  imageSrc?: string;
  imageAlt?: string;
  /** Soft overlay + no forced zoom (about). */
  tone?: "default" | "soft";
};

export function AboutParallaxHero({
  title,
  titleLine2,
  ctaLabel,
  ctaHref = "/company/contact",
  imageSrc = "/hero.jpg",
  imageAlt = "Passiondynamik",
  tone = "default",
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const soft = tone === "soft";

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const media = mediaRef.current;
    if (!section || !media) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      if (soft) {
        gsap.fromTo(
          media,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          },
        );
        return;
      }

      gsap.fromTo(
        media,
        { yPercent: -12, scale: 1.18 },
        {
          yPercent: 12,
          scale: 1.05,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, [soft]);

  return (
    <section
      ref={sectionRef}
      className="relative isolate -mt-14 h-[100svh] w-full overflow-hidden bg-black text-white sm:-mt-16"
    >
      <div
        ref={mediaRef}
        className={`absolute will-change-transform ${soft ? "inset-0" : "inset-[-12%]"}`}
      >
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
      <div
        aria-hidden
        className={`absolute inset-0 ${soft ? "bg-black/20" : "bg-black/45"}`}
      />
      <div
        aria-hidden
        className={`absolute inset-0 bg-gradient-to-t ${
          soft
            ? "from-black/45 via-black/10 to-black/15"
            : "from-black/70 via-black/20 to-black/30"
        }`}
      />

      <div
        data-reveal-stagger
        className="relative z-10 flex h-full flex-col items-center justify-center px-5 pb-8 pt-14 text-center sm:px-8 sm:pt-16"
      >
        <h1
          data-reveal-item
          className="max-w-[14em] text-[clamp(2.15rem,6.5vw,4.6rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance drop-shadow-[0_2px_24px_rgba(0,0,0,0.35)]"
        >
          {title}
          <span className="mt-1 block">{titleLine2}</span>
        </h1>
        <div data-reveal-item className="mt-8">
          <BubbleButton href={ctaHref} variant="inverse">
            {ctaLabel}
          </BubbleButton>
        </div>
      </div>
    </section>
  );
}
