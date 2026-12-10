"use client";

import { GOOGLE_MAPS_URL } from "@/lib/google/reviews";
import { useEffect } from "react";

/** Widget Elfsight déjà branché sur les avis Google de Passion Detailing. */
const ELFSIGHT_APP_ID = "4ef4ef68-a45d-4b94-ac5a-903ea5965646";
const ELFSIGHT_SCRIPT_SRC = "https://static.elfsight.com/platform/platform.js";

export function GoogleReviewsRail({ locale }: { locale: "fr" | "en" }) {
  const en = locale === "en";

  useEffect(() => {
    if (document.querySelector(`script[src="${ELFSIGHT_SCRIPT_SRC}"]`)) return;
    const script = document.createElement("script");
    script.src = ELFSIGHT_SCRIPT_SRC;
    script.async = true;
    document.body.appendChild(script);
  }, []);

  return (
    <section className="overflow-hidden bg-[var(--surface-pale)] py-12 text-black sm:py-14">
      <div className="mx-auto mb-6 flex w-full max-w-[1400px] flex-wrap items-end justify-between gap-3 px-5 sm:px-8 lg:px-10">
        <div>
          <p className="text-[12px] font-medium tracking-[0.08em] text-black/40 uppercase">
            Google
          </p>
          <h2 className="mt-1 text-[1.35rem] font-semibold tracking-[-0.025em] sm:text-[1.6rem]">
            {en ? "Recent reviews" : "Avis récents"}
          </h2>
        </div>
        <a
          href={GOOGLE_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[13px] font-medium text-black/55 underline-offset-4 transition hover:text-black hover:underline"
        >
          {en ? "See all on Google" : "Voir tous sur Google"}
        </a>
      </div>

      <div className="mx-auto w-full max-w-[1400px] px-2 sm:px-4 lg:px-6">
        <div
          className={`elfsight-app-${ELFSIGHT_APP_ID}`}
          data-elfsight-app-lazy
        />
      </div>
    </section>
  );
}
