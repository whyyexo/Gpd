"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";

export type Testimonial = {
  name: string;
  title: string;
  description: string;
  imageUrl: string;
};

export function TestimonialCarousel({
  testimonials,
  className,
  locale = "fr",
}: {
  testimonials: Testimonial[];
  className?: string;
  locale?: "fr" | "en";
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const count = testimonials.length;
  const current = testimonials[currentIndex];

  if (!current || count === 0) return null;

  const handleNext = () => setCurrentIndex((index) => (index + 1) % count);
  const handlePrevious = () =>
    setCurrentIndex((index) => (index - 1 + count) % count);

  return (
    <div className={cn("mx-auto w-full max-w-5xl px-4", className)}>
      <div className="relative hidden items-center md:flex">
        <div className="h-[340px] w-[340px] shrink-0 overflow-hidden rounded-3xl bg-[#e4e4e7] lg:h-[420px] lg:w-[420px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.imageUrl}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="h-full w-full"
            >
              <Image
                src={current.imageUrl}
                alt={current.name}
                width={420}
                height={420}
                draggable={false}
                className="h-full w-full object-cover"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="z-10 -ml-16 max-w-xl flex-1 rounded-3xl bg-white p-8 text-black shadow-[0_12px_40px_rgba(0,0,0,0.18)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.name}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            >
              <h3 className="mb-2 text-[1.7rem] font-semibold tracking-[-0.03em] sm:text-[2rem]">
                {current.name}
              </h3>
              <p className="mb-6 text-sm font-medium text-black/55">{current.title}</p>
              <p className="text-base leading-relaxed">{current.description}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mx-auto max-w-sm text-center md:hidden">
        <div className="mb-6 aspect-square overflow-hidden rounded-3xl bg-[#e4e4e7]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.imageUrl}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="h-full w-full"
            >
              <Image
                src={current.imageUrl}
                alt={current.name}
                width={400}
                height={400}
                draggable={false}
                className="h-full w-full object-cover"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="px-2"
          >
            <h3 className="mb-2 text-[1.7rem] font-semibold tracking-[-0.03em] text-black">
              {current.name}
            </h3>
            <p className="mb-4 text-sm font-medium text-black/55">{current.title}</p>
            <p className="text-sm leading-relaxed text-black">{current.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-8 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={handlePrevious}
          aria-label={locale === "en" ? "Previous review" : "Avis précédent"}
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#ebebed] text-black transition-colors hover:bg-white"
        >
          <Chevron direction="left" />
        </button>

        <div className="flex gap-2">
          {testimonials.map((item, index) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={locale === "en" ? `Review ${index + 1}` : `Avis ${index + 1}`}
              className={cn(
                "h-2.5 w-2.5 cursor-pointer rounded-full transition-colors",
                index === currentIndex ? "bg-black" : "bg-black/20",
              )}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label={locale === "en" ? "Next review" : "Avis suivant"}
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#ebebed] text-black transition-colors hover:bg-white"
        >
          <Chevron direction="right" />
        </button>
      </div>
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden
    >
      <path
        d={direction === "left" ? "M14.5 6 8.5 12 14.5 18" : "M9.5 6 15.5 12 9.5 18"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
