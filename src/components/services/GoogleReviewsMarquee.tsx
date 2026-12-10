"use client";

import { BubbleButton } from "@/components/ui/BubbleButton";
import type { GoogleReviewsPayload } from "@/lib/google/reviews";
import { cn } from "@/lib/utils";

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("h-3.5 w-3.5", className)}
      aria-hidden
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
      />
    </svg>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-black/85" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill={i < Math.round(rating) ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M12 2.5l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.8 6.1 20.7l1.2-6.6L2.4 9.5l6.7-.9L12 2.5z" />
        </svg>
      ))}
    </span>
  );
}

function ReviewCard({
  author,
  rating,
  text,
  relativeTime,
  mapsUrl,
}: {
  author: string;
  rating: number;
  text: string;
  relativeTime: string;
  mapsUrl: string;
}) {
  return (
    <a
      href={mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex w-[min(85vw,26rem)] shrink-0 flex-col justify-between gap-6 border-l border-black/12 py-1 pl-5 text-left transition-opacity hover:opacity-70"
    >
      <p className="text-[15px] leading-relaxed tracking-[-0.015em] text-black/70 sm:text-[16px]">
        “{text}”
      </p>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold tracking-[-0.02em] text-black">
            {author}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-black/40">
            <GoogleMark />
            <span>Google{relativeTime ? ` · ${relativeTime}` : ""}</span>
          </p>
        </div>
        <Stars rating={rating} />
      </div>
    </a>
  );
}

export function GoogleReviewsMarquee({
  data,
  locale,
  className,
}: {
  data: GoogleReviewsPayload;
  locale: "fr" | "en";
  className?: string;
}) {
  const en = locale === "en";
  const reviews = data.reviews;
  if (reviews.length === 0) return null;

  const loop =
    reviews.length < 3
      ? [...reviews, ...reviews, ...reviews, ...reviews]
      : [...reviews, ...reviews];

  return (
    <section
      className={cn(
        "overflow-hidden border-t border-black/6 bg-[var(--surface-pale)] py-14 text-black sm:py-16",
        className,
      )}
    >
      <div className="mx-auto mb-8 flex w-full max-w-[1400px] flex-wrap items-end justify-between gap-4 px-5 sm:mb-10 sm:px-8 lg:px-10">
        <div>
          <h2 className="text-[1.55rem] font-semibold tracking-[-0.025em] text-black sm:text-[1.85rem]">
            {en ? "What clients say" : "Ce que disent les clients"}
          </h2>
          <p className="mt-2 inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-black/45">
            <Stars rating={data.rating} />
            <span>
              {data.rating.toFixed(1)} / 5 · {data.total}+{" "}
              {en ? "Google reviews" : "avis Google"}
            </span>
          </p>
        </div>
        <BubbleButton href={data.writeReviewUrl} variant="secondary">
          {en ? "Leave us a review" : "Nous donner votre avis"}
        </BubbleButton>
      </div>

      <div className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[var(--surface-pale)] to-transparent sm:w-14"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[var(--surface-pale)] to-transparent sm:w-14"
        />
        <div className="flex overflow-hidden px-5 sm:px-8 lg:px-10">
          <div className="animate-reviews-marquee flex w-max gap-10 pr-10 hover:[animation-play-state:paused] sm:gap-14 sm:pr-14">
            {loop.map((review, index) => (
              <ReviewCard
                key={`${review.id}-${index}`}
                author={review.author}
                rating={review.rating}
                text={review.text}
                relativeTime={review.relativeTime}
                mapsUrl={data.mapsUrl}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
