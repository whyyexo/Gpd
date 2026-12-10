import { BubbleButton } from "@/components/ui/BubbleButton";
import { getLocale } from "@/lib/i18n/locale";
import { translate, type MessageKey } from "@/lib/i18n/messages";
import Image from "next/image";

export async function HeroSection() {
  const locale = await getLocale();
  const t = (key: MessageKey) => translate(locale, key);
  return (
    <main className="relative z-0 flex min-h-[calc(100vh-3.5rem)] flex-1 flex-col overflow-hidden bg-black text-white sm:min-h-[calc(100vh-4rem)]">
      <Image
        src="/hero-landing.jpg"
        alt="Passiondynamik"
        fill
        priority
        fetchPriority="high"
        quality={75}
        sizes="100vw"
        className="object-cover object-[center_35%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/25"
      />

      <div className="relative z-10 flex flex-1 flex-col justify-end px-5 pt-24 pb-20 sm:px-8 sm:pb-28 lg:px-10">
        <div className="mx-auto w-full max-w-[1400px]">
          <div data-reveal-stagger className="max-w-3xl">
            <div
              data-reveal-item
              className="flex flex-wrap items-center gap-3 text-[12px] font-medium tracking-[-0.01em] text-white/75 sm:gap-4 sm:text-[13px]"
            >
              <span>Est. 2014</span>
              <span className="inline-flex items-center gap-1.5">
                <span>{t("hero.reviews")}</span>
                <span
                  className="inline-flex items-center gap-0.5 text-[#f5c518]"
                  aria-label="5 étoiles"
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <svg
                      key={i}
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden
                    >
                      <path d="M12 2.5l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.8 6.1 20.7l1.2-6.6L2.4 9.5l6.7-.9L12 2.5z" />
                    </svg>
                  ))}
                </span>
              </span>
            </div>

            <h1
              data-reveal-item
              className="mt-3 text-[2.75rem] leading-[0.95] font-semibold tracking-[-0.045em] text-white sm:mt-4 sm:text-[4.25rem] md:text-[5.25rem] lg:text-[5.75rem]"
            >
              {t("hero.title1")}
              <span className="mt-1 block text-white/92 sm:mt-2">
                {t("hero.title2")}
              </span>
            </h1>

            <p
              data-reveal-item
              className="mt-5 max-w-md text-[15px] leading-relaxed tracking-[-0.01em] text-white/70 sm:mt-6 sm:max-w-lg sm:text-[17px]"
            >
              {t("hero.text")}
            </p>

            <div data-reveal-item className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
              <BubbleButton href="#services" variant="onDark">
                {t("hero.services")}
              </BubbleButton>
              <BubbleButton href="/soumission" variant="inverse">
                {t("hero.build")}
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
            </div>
          </div>
        </div>
      </div>

    </main>
  );
}
