import { BubbleButton } from "@/components/ui/BubbleButton";
import { todayInToronto } from "@/lib/events/format";
import { listPublishedFormations } from "@/lib/formations/store";
import { getLocale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/messages";
import Image from "next/image";

export async function FormationsBanner() {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const today = todayInToronto();
  const next = (await listPublishedFormations()).find(
    (formation) => formation.endDate >= today && formation.image?.trim(),
  );
  const image = next?.image?.trim() || "/formations/banner.jpg";

  return (
    <section className="relative isolate w-full overflow-hidden bg-black">
      <div className="relative min-h-[94svh] w-full sm:min-h-[100svh]">
        <Image
          src={image}
          alt=""
          fill
          quality={70}
          sizes="100vw"
          className="object-cover object-center"
          priority={false}
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/15"
        />
        <div
          data-reveal
          className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-start gap-4 px-5 pb-20 pt-28 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:pb-24 md:px-10 md:pb-28"
        >
          <div className="max-w-xl">
            <h2 className="text-[2rem] font-semibold tracking-[-0.035em] text-white sm:text-[2.6rem] md:text-[3rem]">
              {t("train.bannerTitle")}
            </h2>
            <p className="mt-2 max-w-md text-[15px] text-white/85 sm:text-[17px]">
              {t("train.bannerText")}
            </p>
          </div>
          <BubbleButton href="/formations" variant="inverse">
            {t("train.bannerCta")}
          </BubbleButton>
        </div>
      </div>
    </section>
  );
}
