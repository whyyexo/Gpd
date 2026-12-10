import HoverRevealCards, { type CardItem } from "@/components/ui/cards";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { getLocale } from "@/lib/i18n/locale";
import { translate, type MessageKey } from "@/lib/i18n/messages";

const CARD_DEFS: { id: string; title: MessageKey; text: MessageKey; href: string }[] = [
  {
    id: "ppf",
    title: "services.ppf.title",
    text: "services.ppf.text",
    href: "/services/ppf",
  },
  {
    id: "nano-ceramique",
    title: "services.ceramic.title",
    text: "services.ceramic.text",
    href: "/services/nano-ceramique",
  },
  {
    id: "polissage",
    title: "services.polish.title",
    text: "services.polish.text",
    href: "/services/polissage",
  },
  {
    id: "nettoyage-detailing",
    title: "services.detailing.title",
    text: "services.detailing.text",
    href: "/services/nettoyage-detailing",
  },
  {
    id: "restauration-de-phare",
    title: "services.headlight.title",
    text: "services.headlight.text",
    href: "/services/restauration-de-phare",
  },
  {
    id: "dsp",
    title: "services.dsp.title",
    text: "services.dsp.text",
    href: "/services/dsp",
  },
  {
    id: "vitres-teintees",
    title: "services.tint.title",
    text: "services.tint.text",
    href: "/services/vitres-teintees",
  },
  {
    id: "traitement-ozone",
    title: "services.ozone.title",
    text: "services.ozone.text",
    href: "/services/traitement-ozone",
  },
];

export async function ServicesSection() {
  const locale = await getLocale();
  const t = (key: MessageKey) => translate(locale, key);
  const cards: CardItem[] = CARD_DEFS.map((card) => ({
    id: card.id,
    title: t(card.title),
    description: t(card.text),
    imageUrl: `/services/${card.id}/hero.jpg`,
    href: card.href,
    ctaLabel: t("services.cardCta"),
  }));
  return (
    <section
      id="services"
      className="relative z-10 -mt-10 scroll-mt-16 rounded-t-2xl bg-black px-3 pt-16 pb-16 sm:-mt-14 sm:scroll-mt-20 sm:rounded-t-3xl sm:px-5 sm:pt-24 sm:pb-24"
    >
      <div className="mx-auto w-full max-w-[1400px]">
        <div
          data-reveal
          className="mb-8 flex flex-wrap items-center justify-between gap-3 sm:mb-10"
        >
          <h2 className="text-[1.35rem] font-semibold tracking-[-0.02em] text-white sm:text-[1.6rem]">
            {t("services.title")}
          </h2>
          <BubbleButton href="/soumission" variant="secondary">
            {t("services.build")}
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

        <HoverRevealCards
          items={cards}
          className="max-w-none gap-3 p-0 md:gap-4"
        />
      </div>
    </section>
  );
}
