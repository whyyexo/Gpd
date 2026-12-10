import { BubbleButton } from "@/components/ui/BubbleButton";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/contact";
import { getLocale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/messages";

export async function ContactCtaSection() {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  return (
    <section className="relative z-10 -mt-10 min-h-[70vh] overflow-hidden rounded-t-2xl bg-black sm:-mt-14 sm:min-h-[75vh] sm:rounded-t-3xl">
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
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/25"
      />

      <div className="relative z-10 mx-auto flex min-h-[70vh] w-full max-w-[1400px] flex-col justify-end gap-8 px-5 pt-14 pb-28 sm:min-h-[75vh] sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:pt-16 sm:pb-36 lg:px-10">
        <div data-reveal className="max-w-2xl text-white">
          <h2 className="text-[2.2rem] font-semibold tracking-[-0.035em] sm:text-[3rem] md:text-[3.4rem]">
            {t("contact.title")}
          </h2>
          <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/70 sm:text-[17px]">
            {t("contact.text")}
          </p>
        </div>

        <div data-reveal className="flex flex-wrap items-center gap-3">
          <BubbleButton href="/soumission" variant="inverse">
            {t("contact.write")}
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
          <BubbleButton href={CONTACT_MAILTO} variant="onDark">
            {CONTACT_EMAIL}
          </BubbleButton>
        </div>
      </div>
    </section>
  );
}
