import { LogoMarquee, type MarqueeLogo } from "@/components/home/LogoMarquee";
import { getLocale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/messages";

const BRANDS: MarqueeLogo[] = [
  { alt: "Fireball" },
  { src: "/logos/brands/stek.svg", alt: "STEK" },
  { src: "/logos/brands/suntek.svg", alt: "SunTek" },
  { alt: "XPEL" },
  { alt: "FlexiShield" },
  { src: "/logos/brands/tinybot.svg", alt: "TinyBot PPF" },
];

export async function BrandsSection() {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);

  return (
    <section className="pt-12 pb-10 sm:pt-16 sm:pb-12">
      <p className="mx-auto w-full max-w-[1400px] px-5 text-center text-[12px] font-medium tracking-[0.08em] text-black/40 uppercase sm:px-8 lg:px-10">
        {t("home.brands")}
      </p>
      <div className="mt-7">
        <LogoMarquee items={BRANDS} tone="light" duration={38} />
      </div>
    </section>
  );
}
