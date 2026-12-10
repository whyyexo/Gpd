import { getLocale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/messages";

export default async function CalendrierPage() {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-[12px] font-medium tracking-[0.14em] text-white/45 uppercase">
        {t("nav.events")}
      </p>
      <h1 className="mt-3 text-[2.05rem] font-semibold tracking-[-0.025em] text-white sm:text-[2.55rem]">
        {locale === "en" ? "Advent calendar" : "Calendrier de l'Avent"}
      </h1>
      <p className="mt-4 max-w-md text-[17px] font-normal text-white/55">
        {t("page.wip")}
      </p>
    </main>
  );
}
