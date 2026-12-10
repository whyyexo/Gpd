"use client";

import { cn } from "@/lib/utils";
import { animate, motion, useMotionValue } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type Ref } from "react";

export type MarqueeLogo = {
  src?: string;
  alt: string;
};

function LogoRow({
  items,
  tone,
  rowRef,
  ariaHidden,
}: {
  items: MarqueeLogo[];
  tone: "dark" | "light";
  rowRef?: Ref<HTMLUListElement>;
  ariaHidden?: boolean;
}) {
  return (
    <ul
      ref={rowRef}
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 items-center gap-12 px-6 sm:gap-16 sm:px-8"
    >
      {items.map((logo) => (
        <li
          key={logo.alt}
          className="flex items-center justify-center whitespace-nowrap"
        >
          {logo.src ? (
            logo.src.endsWith(".svg") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo.src}
                alt={ariaHidden ? "" : logo.alt}
                className={cn(
                  "h-4 w-auto max-w-none object-contain opacity-60 sm:h-5",
                  tone === "dark" ? "brightness-0 invert" : "brightness-0",
                )}
              />
            ) : (
              <Image
                src={logo.src}
                alt={logo.alt}
                width={160}
                height={32}
                className={cn(
                  "h-4 w-auto object-contain opacity-60 sm:h-5",
                  tone === "dark" ? "brightness-0 invert" : "brightness-0",
                )}
              />
            )
          ) : (
            <span
              className={cn(
                "text-[14px] font-bold tracking-[0.04em] uppercase sm:text-[15px]",
                tone === "dark" ? "text-white/60" : "text-black/55",
              )}
            >
              {logo.alt}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function LogoMarquee({
  items,
  tone = "light",
  duration = 45,
}: {
  items: MarqueeLogo[];
  tone?: "dark" | "light";
  duration?: number;
}) {
  const rowRef = useRef<HTMLUListElement>(null);
  const [width, setWidth] = useState(0);
  const x = useMotionValue(0);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    const update = () => setWidth(row.offsetWidth);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return;

    x.set(0);
    const controls = animate(x, -width, {
      ease: "linear",
      duration,
      repeat: Infinity,
      repeatType: "loop",
      repeatDelay: 0,
    });

    return () => controls.stop();
  }, [width, x, duration]);

  return (
    <div className="mx-auto w-full max-w-[1400px] overflow-hidden">
      <motion.div style={{ x }} className="flex w-max">
        <LogoRow items={items} tone={tone} rowRef={rowRef} />
        {width > 0 ? <LogoRow items={items} tone={tone} ariaHidden /> : null}
      </motion.div>
    </div>
  );
}
