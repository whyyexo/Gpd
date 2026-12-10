"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  MENU_SHOWCASE_STAGES,
  type MenuShowcaseItem,
  type MenuShowcaseStage,
} from "@/data/menu-showcase";
import {
  builderHrefForPromotion,
  getActivePromotions,
  type PromotionBanner,
} from "@/data/promotions";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { BubbleButton } from "@/components/ui/BubbleButton";

function ArrowIcon({ dir }: { dir: "left" | "right" }) {
  return (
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
      className={dir === "left" ? "rotate-180" : undefined}
    >
      <path d="M5 2.5 9.5 7 5 11.5" />
    </svg>
  );
}

function StageCarousel({
  stage,
  onNavigate,
}: {
  stage: MenuShowcaseStage;
  onNavigate: () => void;
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [scrollable, setScrollable] = useState(false);
  const items = stage.items ?? [];

  function updateArrows() {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const canScroll = max > 4;
    setScrollable(canScroll);
    setCanPrev(canScroll && el.scrollLeft > 4);
    setCanNext(canScroll && el.scrollLeft < max - 4);
  }

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      ro.disconnect();
    };
  }, [items.length]);

  function scrollByDir(dir: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = Math.min(el.clientWidth * 0.72, 320);
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  }

  const empty = items.length === 0;

  return (
    <section className="min-w-0">
      <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
        <h2 className="text-[1.35rem] font-semibold tracking-[-0.02em] text-black sm:text-[1.6rem]">
          {en && stage.titleEn ? stage.titleEn : stage.title}
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          {scrollable ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={en ? "Previous" : "Précédent"}
                disabled={!canPrev}
                onClick={() => scrollByDir(-1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/8 text-black transition-opacity disabled:opacity-30"
              >
                <ArrowIcon dir="left" />
              </button>
              <button
                type="button"
                aria-label={en ? "Next" : "Suivant"}
                disabled={!canNext}
                onClick={() => scrollByDir(1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/8 text-black transition-opacity disabled:opacity-30"
              >
                <ArrowIcon dir="right" />
              </button>
            </div>
          ) : null}
          {!stage.hideCta ? (
            <BubbleButton
              href={stage.viewAllHref}
              onClick={onNavigate}
              variant="soft"
            >
              {en && stage.ctaLabelEn ? stage.ctaLabelEn : stage.ctaLabel}
            </BubbleButton>
          ) : null}
        </div>
      </div>

      {empty ? (
        <div className="flex min-h-[9.5rem] items-center justify-center rounded-lg border border-dashed border-black/12 bg-black/[0.03] px-6 sm:min-h-[11rem]">
          <p className="text-[15px] font-medium text-black/40">
            {(en && stage.emptyLabelEn ? stage.emptyLabelEn : stage.emptyLabel) ??
              (en ? "Nothing to show" : "Rien à afficher")}
          </p>
        </div>
      ) : (
        <div className="relative max-w-none lg:w-[calc(100%+1.25rem)]">
          <ul
            ref={scrollerRef}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pr-3 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-4 sm:pr-5 lg:pr-5 [&::-webkit-scrollbar]:hidden"
          >
            {items.map((item) => (
              <li
                key={item.id}
                className="w-[46%] max-w-[240px] shrink-0 snap-start sm:w-[40%] sm:max-w-[280px] lg:w-[32%] lg:max-w-[300px]"
              >
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className="group block overflow-hidden rounded-lg bg-black/5"
                >
                  <div className="relative aspect-[5/4] overflow-hidden bg-[#e4e4e7] sm:aspect-[4/3]">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={en && item.titleEn ? item.titleEn : item.title}
                        fill
                        quality={65}
                        sizes="300px"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : null}
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-3.5">
                      <p className="truncate text-[14px] font-semibold tracking-[-0.015em] text-white sm:text-[15px]">
                        {en && item.titleEn ? item.titleEn : item.title}
                      </p>
                      {item.subtitle ? (
                        <p className="truncate text-[12px] font-medium text-white/55">
                          {en && item.subtitleEn ? item.subtitleEn : item.subtitle}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function PromotionBannerCard({
  promo,
  onNavigate,
}: {
  promo: PromotionBanner;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={builderHrefForPromotion(promo)}
      onClick={onNavigate}
      className="group relative block w-full overflow-hidden rounded-xl bg-black"
    >
      {/* Image 5:1 — texte overlay impactant (i18n). Photoshop : 1600×320 */}
      <div className="relative aspect-[5/1] w-full overflow-hidden">
        <Image
          src={promo.image}
          alt=""
          fill
          sizes="(max-width: 1400px) 70vw, 900px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-black/10"
        />

        <div className="absolute inset-0 flex items-center px-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[1.75rem] font-semibold leading-none tracking-[-0.035em] text-white sm:text-[2.25rem]">
              {promo.discountLabel}
            </p>
            <p className="mt-1 truncate text-[14px] font-semibold tracking-[-0.02em] text-white sm:text-[16px]">
              {promo.serviceName}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}

function PromotionsStage({ onNavigate }: { onNavigate: () => void }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const promos = getActivePromotions();
  const [index, setIndex] = useState(0);
  const current = promos[index] ?? null;
  const hasMultiple = promos.length > 1;

  useEffect(() => {
    if (index > promos.length - 1) setIndex(0);
  }, [index, promos.length]);

  if (promos.length === 0) {
    return (
      <section className="min-w-0">
        <h2 className="mb-4 text-[1.35rem] font-semibold tracking-[-0.02em] text-black sm:mb-5 sm:text-[1.6rem]">
          {en ? "Promotions" : "Promotions"}
        </h2>
        <div className="flex min-h-[9.5rem] items-center justify-center rounded-lg border border-dashed border-black/12 bg-black/[0.03] px-6 sm:min-h-[11rem]">
          <p className="text-[15px] font-medium text-black/40">
            {en ? "No promotions" : "Pas de promotions"}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="min-w-0">
      <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
        <h2 className="text-[1.35rem] font-semibold tracking-[-0.02em] text-black sm:text-[1.6rem]">
          {en ? "Promotions" : "Promotions"}
        </h2>
        {hasMultiple ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={en ? "Previous promotion" : "Promotion précédente"}
              disabled={index === 0}
              onClick={() => setIndex((v) => Math.max(0, v - 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/8 text-black transition-opacity disabled:opacity-30"
            >
              <ArrowIcon dir="left" />
            </button>
            <button
              type="button"
              aria-label={en ? "Next promotion" : "Promotion suivante"}
              disabled={index >= promos.length - 1}
              onClick={() => setIndex((v) => Math.min(promos.length - 1, v + 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/8 text-black transition-opacity disabled:opacity-30"
            >
              <ArrowIcon dir="right" />
            </button>
          </div>
        ) : null}
      </div>

      {current ? (
        <PromotionBannerCard promo={current} onNavigate={onNavigate} />
      ) : null}
    </section>
  );
}

export function MenuShowcase({
  onNavigate,
  projects,
  events = [],
  formations = [],
}: {
  onNavigate: () => void;
  projects: MenuShowcaseItem[];
  events?: MenuShowcaseItem[];
  formations?: MenuShowcaseItem[];
}) {
  const promos = getActivePromotions();
  const promotionsEmpty = promos.length === 0;
  const stages = MENU_SHOWCASE_STAGES.map((stage) => {
    if (stage.id === "realisations") return { ...stage, items: projects };
    if (stage.id === "events") return { ...stage, items: events };
    if (stage.id === "formations") return { ...stage, items: formations };
    return stage;
  });
  const eventStage = stages.find((stage) => stage.id === "events");
  const formationStage = stages.find((stage) => stage.id === "formations");
  if (
    eventStage &&
    formationStage &&
    eventStage.items.length === 0 &&
    formationStage.items.length > 0
  ) {
    const eventIndex = stages.indexOf(eventStage);
    const formationIndex = stages.indexOf(formationStage);
    if (eventIndex !== -1 && formationIndex > eventIndex) {
      stages.splice(formationIndex, 1);
      stages.splice(eventIndex, 0, formationStage);
    }
  }

  return (
    <div className="flex flex-col gap-10 pb-16 lg:gap-12">
      {!promotionsEmpty ? <PromotionsStage onNavigate={onNavigate} /> : null}

      {stages.map((stage) => (
        <StageCarousel key={stage.id} stage={stage} onNavigate={onNavigate} />
      ))}

      {promotionsEmpty ? <PromotionsStage onNavigate={onNavigate} /> : null}
    </div>
  );
}
