import { LogoCloud } from "@/components/ui/logo-cloud-2";
import { getLocale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/messages";

const PARTNERS = [
  {
    src: "/logos/ford.png",
    alt: "Ford",
    imgClassName: "h-6 max-w-[140px] md:h-7",
  },
  { src: "/logos/chevrolet.svg", alt: "Chevrolet" },
  { src: "/logos/nissan.svg", alt: "Nissan" },
  { src: "/logos/toyota.svg", alt: "Toyota" },
  { src: "/logos/honda.svg", alt: "Honda" },
  { src: "/logos/hyundai.svg", alt: "Hyundai" },
  { src: "/logos/kia.svg", alt: "Kia" },
  { src: "/logos/lincoln.svg", alt: "Lincoln" },
  {
    src: "/logos/partners/volkswagen.svg",
    alt: "Volkswagen",
    imgClassName: "h-7 max-w-[80px] md:h-8",
  },
  { src: "/logos/partners/carstar.webp", alt: "CARSTAR St-Hyacinthe" },
  { alt: "Carrosserie 2000" },
  { alt: "Carrosserie Yamaska" },
];

export async function PartnersSection() {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const label = t("home.partners");
  const splitAt = label.lastIndexOf(" ");

  return (
    <section className="bg-[var(--surface-pale)] text-black">
      <div className="mx-auto w-full max-w-[1400px] px-5 pt-14 pb-24 sm:px-8 sm:pt-16 sm:pb-28 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 text-center text-[clamp(1.15rem,2.5vw,1.5rem)] font-medium tracking-tight text-black/45">
            {splitAt > 0 ? (
              <>
                {label.slice(0, splitAt)}{" "}
                <span className="font-semibold text-black">
                  {label.slice(splitAt + 1)}
                </span>
              </>
            ) : (
              label
            )}
          </h2>
          <LogoCloud logos={PARTNERS} />
        </div>
      </div>
    </section>
  );
}
