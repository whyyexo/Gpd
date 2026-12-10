"use client";

import ScrollRevealContentA from "@/components/ui/scroll-reveal-content-a";
import { ProjectCard } from "@/components/projects/ProjectCard";
import type { CarProject } from "@/lib/projects/types";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";

type Step = { title: string; text: string };

type NextFormation = {
  title: string;
  date: string;
  endDate: string;
};

function calendarBits(date: string, endDate: string, locale: "fr" | "en") {
  const start = new Date(`${date}T12:00:00`);
  const end = new Date(`${endDate}T12:00:00`);
  const loc = locale === "en" ? "en-CA" : "fr-CA";
  const month = new Intl.DateTimeFormat(loc, { month: "short" })
    .format(start)
    .replace(".", "")
    .toUpperCase();
  const day = String(start.getDate());
  const same = date === endDate;
  const sameYear = start.getFullYear() === end.getFullYear();
  let label: string;
  if (locale === "en") {
    const monthName = new Intl.DateTimeFormat("en-CA", { month: "long" }).format(start);
    label = same
      ? `${monthName} ${start.getDate()}, ${start.getFullYear()}`
      : sameYear
        ? `${monthName} ${start.getDate()} – ${end.getDate()}, ${end.getFullYear()}`
        : `${monthName} ${start.getDate()}, ${start.getFullYear()} – ${new Intl.DateTimeFormat("en-CA", { month: "long" }).format(end)} ${end.getDate()}, ${end.getFullYear()}`;
  } else {
    const long = new Intl.DateTimeFormat("fr-CA", { day: "numeric", month: "long", year: "numeric" });
    label = same
      ? long.format(start)
      : sameYear
        ? `${start.getDate()} – ${end.getDate()} ${new Intl.DateTimeFormat("fr-CA", { month: "long" }).format(end)} ${end.getFullYear()}`
        : `${long.format(start)} – ${long.format(end)}`;
  }
  return { month, day, label };
}

export function ServiceStory({
  title,
  lead,
  intro,
  steps,
  image,
  processImages,
  locale,
  nextFormation,
  projects,
}: {
  title: string;
  lead: string;
  intro?: string;
  steps: Step[];
  image: string;
  processImages: string[];
  locale: "fr" | "en";
  nextFormation: NextFormation | null;
  projects: CarProject[];
}) {
  const reduce = useReducedMotion();
  const en = locale === "en";
  const calendar = nextFormation
    ? calendarBits(nextFormation.date, nextFormation.endDate, locale)
    : null;

  function scrollNext() {
    document.getElementById("suite")?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
    });
  }

  return (
    <>
      <article className="relative isolate h-[calc(100svh-3.5rem)] overflow-hidden bg-black text-white sm:h-[calc(100svh-4rem)]">
        <motion.div
          className="absolute inset-0 overflow-hidden"
          initial={reduce ? false : { scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image
            src={image}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_40%]"
          />
        </motion.div>
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 via-40% to-transparent"
        />

        <div className="absolute inset-x-0 bottom-24 z-10 mx-auto w-full max-w-[1400px] px-5 sm:bottom-28 sm:px-8 lg:px-10">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="max-w-3xl text-[2.35rem] font-semibold tracking-[-0.045em] text-white sm:text-[3.15rem]">
              {title}
            </h1>
            <p className="mt-3 max-w-md text-[15px] leading-snug text-white/65">{lead}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-9">
              <BubbleButton href="/soumission" variant="inverse">
                {en ? "Request a quote" : "Demander une soumission"}
              </BubbleButton>

              {calendar && nextFormation ? (
                <Link
                  href="/formations"
                  aria-label={
                    en
                      ? `Next training, ${nextFormation.title}, ${calendar.label}`
                      : `Prochaine formation, ${nextFormation.title}, ${calendar.label}`
                  }
                  className="inline-flex items-center gap-2"
                >
                  <span className="flex w-8 shrink-0 flex-col overflow-hidden rounded bg-white text-black">
                    <span className="bg-[var(--brand-red)] py-px text-center text-[8px] font-bold tracking-[0.06em] text-white uppercase">
                      {calendar.month}
                    </span>
                    <span className="py-1 text-center text-[13px] font-semibold leading-none tracking-[-0.04em]">
                      {calendar.day}
                    </span>
                  </span>
                  <span>
                    <span className="block text-[12px] font-medium whitespace-nowrap text-white">
                      {en ? "Next training" : "Prochaine formation"}
                    </span>
                    <span className="block text-[11px] whitespace-nowrap text-white/55">
                      {calendar.label}
                    </span>
                  </span>
                </Link>
              ) : null}
            </div>
          </motion.div>
        </div>

        <button
          type="button"
          onClick={scrollNext}
          className="absolute bottom-11 left-1/2 z-10 flex -translate-x-1/2 text-white/80 transition hover:text-white sm:bottom-12"
          aria-label={en ? "Scroll down" : "Défiler vers la suite"}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className={reduce ? undefined : "animate-bounce"}
            aria-hidden
          >
            <path d="M6 9.5 12 15.5 18 9.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </article>

      <section
        id="suite"
        className="relative z-20 -mt-8 rounded-t-[1.75rem] bg-[var(--surface-pale)] text-black sm:-mt-10 sm:rounded-t-[2.25rem]"
      >
        {intro ? (
          <div className="mx-auto w-full max-w-[1400px] px-5 pt-12 sm:px-8 sm:pt-16 lg:px-10">
            <p className="max-w-3xl text-[16px] leading-relaxed text-black/65 sm:text-[17px]">
              {intro}
            </p>
          </div>
        ) : null}
        <ScrollRevealContentA
          label={en ? "Our process" : "Notre processus"}
          items={steps.map((step, index) => {
            const url = processImages[index] ?? processImages[0] ?? image;
            return {
              title: step.title,
              description: step.text,
              image: { url, width: 1200, height: 900, alt: step.title },
            };
          })}
        />
      </section>

      {projects.length > 0 ? (
        <section className="bg-[var(--surface-pale)] py-14 text-black sm:py-16">
          <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10">
            <h2 className="text-[1.55rem] font-semibold tracking-[-0.025em] text-black sm:text-[1.85rem]">
              {en ? "Our recent projects" : "Nos récents projets"}
            </h2>
            <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {projects.map((project) => (
                <li key={project.id}>
                  <ProjectCard project={{ ...project, photos: [] }} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
