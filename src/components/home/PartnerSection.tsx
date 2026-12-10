"use client";

import { useI18n } from "@/components/i18n/LocaleProvider";
import { BubbleButton } from "@/components/ui/BubbleButton";
import type { MessageKey } from "@/lib/i18n/messages";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import { useRef, type ReactNode } from "react";

const ADVANTAGES: { title: MessageKey; text: MessageKey }[] = [
  { title: "partner.a1", text: "partner.a1t" },
  { title: "partner.a2", text: "partner.a2t" },
  { title: "partner.a3", text: "partner.a3t" },
  { title: "partner.a4", text: "partner.a4t" },
];

function RevealFromLeft({
  progress,
  from,
  to,
  children,
  className,
}: {
  progress: MotionValue<number>;
  from: number;
  to: number;
  children: ReactNode;
  className?: string;
}) {
  const opacity = useTransform(progress, [from, to], [0, 1]);
  const x = useTransform(progress, [from, to], [-80, 0]);

  return (
    <motion.div style={{ opacity, x }} className={className}>
      {children}
    </motion.div>
  );
}

function FadeUp({
  progress,
  from,
  to,
  children,
  className,
}: {
  progress: MotionValue<number>;
  from: number;
  to: number;
  children: ReactNode;
  className?: string;
}) {
  const opacity = useTransform(progress, [from, to], [0, 1]);
  const y = useTransform(progress, [from, to], [28, 0]);

  return (
    <motion.div style={{ opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

export function PartnerSection() {
  const { t } = useI18n();
  const rootRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: rootRef,
    offset: ["start start", "end end"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.32], [0.72, 1]);
  const borderRadius = useTransform(scrollYProgress, [0, 0.32], [32, 0]);

  const leftShift = useTransform(scrollYProgress, [0.52, 0.72], [0, -36]);
  const rightOpacity = useTransform(scrollYProgress, [0.52, 0.68], [0, 1]);
  const rightX = useTransform(scrollYProgress, [0.52, 0.72], [90, 0]);

  return (
    <div data-reveal-ignore>
      <section
        ref={rootRef}
        className="relative h-[340vh] bg-[var(--surface-pale)]"
      >
        <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden bg-[var(--surface-pale)]">
          <motion.div
            style={{ scale, borderRadius }}
            className="absolute inset-0 origin-center overflow-hidden will-change-transform"
          >
            <Image
              src="/hero.jpg"
              alt="Devenir partenaire Passiondynamik"
              fill
              quality={70}
              sizes="100vw"
              className="object-cover object-center"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/35"
            />
          </motion.div>

          <div className="relative z-10 mx-auto flex h-full w-full max-w-[1400px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-10">
            <motion.div
              style={{ x: leftShift }}
              className="flex w-full max-w-xl flex-col items-start text-left text-white lg:max-w-[48%]"
            >
              <RevealFromLeft progress={scrollYProgress} from={0.28} to={0.42}>
                <h2
                  className="max-w-[12ch] text-[2.8rem] leading-[0.88] font-black uppercase tracking-[-0.02em] sm:text-[4.5rem] md:text-[5.75rem] lg:text-[6.5rem]"
                  style={{ fontFamily: "var(--font-impact)" }}
                >
                  {t("partner.title")}
                </h2>
              </RevealFromLeft>

              <FadeUp
                progress={scrollYProgress}
                from={0.36}
                to={0.48}
                className="mt-5 max-w-md sm:mt-6"
              >
                <p className="text-[15px] leading-relaxed tracking-[-0.01em] text-white/80 sm:text-[17px]">
                  {t("partner.text")}
                </p>
              </FadeUp>

              <FadeUp
                progress={scrollYProgress}
                from={0.42}
                to={0.54}
                className="mt-7 sm:mt-8"
              >
                <BubbleButton href="/dealership" variant="inverse">
                  {t("partner.cta")}
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" />
                  </svg>
                </BubbleButton>
              </FadeUp>
            </motion.div>

            <motion.aside
              style={{ opacity: rightOpacity, x: rightX }}
              className="pointer-events-none absolute top-1/2 right-5 hidden w-[min(100%,22rem)] -translate-y-1/2 sm:right-8 lg:pointer-events-auto lg:right-10 lg:block xl:w-[24rem]"
            >
              <h3 className="mb-4 text-[1.35rem] font-semibold tracking-[-0.02em] text-white sm:text-[1.6rem]">
                {t("partner.advantages")}
              </h3>
              <ul className="grid gap-3">
                {ADVANTAGES.map((item) => (
                  <li
                    key={item.title}
                    className="rounded-lg bg-white px-4 py-3.5"
                  >
                    <p className="text-[15px] font-semibold tracking-[-0.02em] text-black">
                      {t(item.title)}
                    </p>
                    <p className="mt-1 text-[13px] leading-snug text-black/55">
                      {t(item.text)}
                    </p>
                  </li>
                ))}
              </ul>
            </motion.aside>
          </div>
        </div>
      </section>

      <PartnerImageParade />
    </div>
  );
}

const GALLERY = [
  { src: "/hero.jpg", pos: "object-[center_28%]" },
  { src: "/ppf/ppf-platine.jpg", pos: "object-center" },
  { src: "/ppf/ppf-track-pack.jpg", pos: "object-[center_62%]" },
  { src: "/ppf/ppf-complet.jpg", pos: "object-center" },
  { src: "/ppf/ppf-argent.jpg", pos: "object-[center_40%]" },
  { src: "/hero.jpg", pos: "object-[68%_center]" },
] as const;

function GalleryShot({
  index,
  progress,
  src,
  pos,
}: {
  index: number;
  progress: MotionValue<number>;
  src: string;
  pos: string;
}) {
  const start = 0.12 + index * 0.1;
  const end = start + 0.14;
  const opacity = useTransform(progress, [start, end], [0, 1]);
  const y = useTransform(progress, [start, end], [48, 0]);

  return (
    <motion.li
      style={{ opacity, y }}
      className="relative h-[22vh] min-h-[132px] max-h-[210px] overflow-hidden rounded-2xl bg-[#e4e4e7]"
    >
      <Image src={src} alt="" fill sizes="(max-width: 640px) 50vw, 30vw" className={`object-cover ${pos}`} />
    </motion.li>
  );
}

function PartnerImageParade() {
  const { t } = useI18n();
  const rootRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: rootRef,
    offset: ["start start", "end end"],
  });

  const titleOpacity = useTransform(scrollYProgress, [0.02, 0.12], [0, 1]);
  const titleY = useTransform(scrollYProgress, [0.02, 0.12], [24, 0]);

  return (
    <section ref={rootRef} className="relative h-[240vh] bg-[var(--surface-pale)]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-16">
        <motion.div
          style={{ opacity: titleOpacity, y: titleY }}
          className="mx-auto mb-8 w-full max-w-[1100px] px-5 sm:px-8"
        >
          <h2 className="text-[1.55rem] font-semibold tracking-[-0.025em] text-black sm:text-[1.85rem]">
            {t("partner.life")}
          </h2>
        </motion.div>

        <ul className="mx-auto grid w-full max-w-[1100px] grid-cols-2 gap-3 px-5 sm:grid-cols-3 sm:gap-4 sm:px-8">
          {GALLERY.map((shot, index) => (
            <GalleryShot
              key={`${shot.src}-${index}`}
              index={index}
              progress={scrollYProgress}
              src={shot.src}
              pos={shot.pos}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
