import { BubbleButton } from "@/components/ui/BubbleButton";
import { translate, type MessageKey } from "@/lib/i18n/messages";

export function FinalCta({ locale }: { locale: "fr" | "en" }) {
  const en = locale === "en";
  const t = (key: MessageKey) => translate(locale, key);

  return (
    <section className="relative z-10 -mt-10 overflow-hidden rounded-t-2xl bg-black sm:-mt-14 sm:rounded-t-3xl">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        poster="/hero.jpg"
        preload="metadata"
      >
        <source src="/Videoend.webm" type="video/webm" />
      </video>

      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/50 to-black/30"
      />

      <div className="relative z-10 mx-auto flex min-h-[42vh] w-full max-w-[1400px] flex-col items-center justify-center px-5 py-20 text-center sm:min-h-[48vh] sm:px-8 sm:py-24 lg:px-10">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[-0.01em] text-white/75 sm:text-[13px]">
          <span>{t("hero.reviews")}</span>
          <span
            className="inline-flex items-center gap-0.5 text-[#f5c518]"
            aria-label={en ? "5 stars" : "5 étoiles"}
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
        </p>

        <h2 className="mt-4 max-w-3xl text-[2.2rem] font-semibold tracking-[-0.035em] text-white sm:text-[3rem] md:text-[3.4rem]">
          {en ? "Now, let's take care of your car." : "Maintenant, occupons-nous de votre voiture."}
        </h2>

        <div className="mt-6">
          <BubbleButton href="/soumission" variant="inverse">
            {en ? "Request a quote" : "Demander une soumission"}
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
    </section>
  );
}
