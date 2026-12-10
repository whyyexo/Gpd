"use client";

import { cn } from "@/lib/utils";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import Image from "next/image";
import { useRef, useState, type ComponentProps } from "react";

export interface ItemContent {
  title: string;
  description: string;
  image: {
    url: string;
    width: number;
    height: number;
    alt: string;
  };
}

interface Props extends ComponentProps<"div"> {
  items: ItemContent[];
  label?: string;
}

export default function ScrollRevealContentA({ items, label, className, ...props }: Props) {
  const reduce = useReducedMotion();
  const [scrollProgress, setScrollProgress] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setScrollProgress(value);
  });

  if (items.length === 0) return null;

  if (reduce) {
    return (
      <div className={cn("mx-auto w-full max-w-[1400px] px-5 py-14 sm:px-8 sm:py-20 lg:px-10", className)} {...props}>
        {label ? (
          <h2 className="text-[1.55rem] font-semibold tracking-[-0.04em] sm:text-[2rem]">{label}</h2>
        ) : null}
        <div className="mt-8 grid gap-10">
          {items.map((item, index) => (
            <article key={item.title} className="grid items-center gap-5 lg:grid-cols-2">
              <div>
                <p className="text-[13px] font-medium text-black/35">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-[1.35rem] font-semibold tracking-[-0.03em]">{item.title}</h3>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-black/60">{item.description}</p>
              </div>
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#e4e4e7]">
                <Image src={item.image.url} alt={item.image.alt} fill className="object-cover" sizes="50vw" />
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={cn("relative", className)} {...props}>
      {/* Mobile et tablette : étapes en flux normal, photo au-dessus du texte.
          L'ancien panneau sticky (hauteur fixe 100svh) débordait sur les
          petits écrans et les photos recouvraient les textes. */}
      <div className="mx-auto w-full max-w-[1400px] px-5 py-14 sm:px-8 sm:py-16 lg:hidden">
        {label ? (
          <h2 className="text-[1.55rem] font-semibold tracking-[-0.04em] sm:text-[2rem]">{label}</h2>
        ) : null}
        <div className="mt-8 grid gap-12 sm:mt-10">
          {items.map((item, index) => (
            <article key={item.title}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#e4e4e7]">
                <Image
                  src={item.image.url}
                  alt={item.image.alt}
                  fill
                  className="object-cover"
                  sizes="100vw"
                />
              </div>
              <div className="mt-5">
                <p className="text-[12px] font-medium tracking-[0.08em] text-black/40">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-1 text-[1.25rem] font-semibold tracking-[-0.03em]">{item.title}</h3>
                <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-black/60">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Desktop : panneau sticky avec révélation au défilement. */}
      <div className="sticky top-14 z-10 hidden h-[calc(100svh-3.5rem)] items-center sm:top-16 sm:h-[calc(100svh-4rem)] lg:flex">
        <div className="mx-auto grid h-full w-full max-w-[1400px] items-center gap-6 px-5 py-6 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-8">
          <div className="flex min-h-0 flex-col justify-center gap-4 sm:gap-6">
            {label ? (
              <h2 className="text-[1.35rem] font-semibold tracking-[-0.04em] sm:text-[1.7rem]">{label}</h2>
            ) : null}
            {items.map((item, index) => (
              <PointItem
                key={item.title}
                number={String(index + 1).padStart(2, "0")}
                title={item.title}
                description={item.description}
                thresholdStart={index / items.length}
                thresholdEnd={(index + 1) / items.length}
                scrollProgress={scrollProgress}
              />
            ))}
          </div>
          <div className="relative hidden h-[min(72vh,640px)] overflow-hidden rounded-2xl bg-[#e4e4e7] lg:block">
            {items.map((item, index) => (
              <Image
                key={item.image.url + item.title}
                src={item.image.url}
                alt={item.image.alt}
                fill
                sizes="45vw"
                className={cn(
                  "object-cover transition-opacity duration-300",
                  scrollProgress >= index / items.length || index === 0 ? "opacity-100" : "opacity-0",
                )}
              />
            ))}
          </div>
        </div>
      </div>
      <div
        aria-hidden
        className="hidden lg:block"
        style={{ height: `${Math.max(items.length, 1) * 70}vh` }}
      />
    </div>
  );
}

function getBarPercentageHeight(scrollProgress: number, thresholdStart: number, thresholdEnd: number) {
  if (scrollProgress < thresholdStart) return 0;
  if (scrollProgress > thresholdEnd) return 100;
  return ((scrollProgress - thresholdStart) / (thresholdEnd - thresholdStart)) * 100;
}

function PointItem({
  number,
  title,
  description,
  thresholdStart,
  thresholdEnd,
  scrollProgress,
}: {
  number: string;
  title: string;
  description: string;
  thresholdStart: number;
  thresholdEnd: number;
  scrollProgress: number;
}) {
  const barHeightPercentage = getBarPercentageHeight(scrollProgress, thresholdStart, thresholdEnd);
  const isActive = barHeightPercentage > 0;

  return (
    <div className="flex gap-4">
      <div className="relative flex w-8 shrink-0 justify-center">
        <div className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-black/10" />
        <div
          className="absolute top-0 left-1/2 w-[2px] -translate-x-1/2 bg-black"
          style={{ height: `${barHeightPercentage}%` }}
        />
      </div>
      <div className={cn("min-w-0 pb-1 transition-opacity duration-300", isActive ? "opacity-100" : "opacity-40")}>
        <p className="text-[12px] font-medium tracking-[0.08em] text-black/40">{number}</p>
        <h3 className="mt-1 text-[1.05rem] font-semibold tracking-[-0.03em] sm:text-[1.25rem]">{title}</h3>
        <p className="mt-1 max-w-md text-[14px] leading-relaxed text-black/60">{description}</p>
      </div>
    </div>
  );
}
