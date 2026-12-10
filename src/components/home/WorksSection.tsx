import { BubbleButton } from "@/components/ui/BubbleButton";
import { getLocale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/messages";
import { coverOf, listPublishedProjects, projectHref } from "@/lib/projects/store";
import Image from "next/image";
import Link from "next/link";

export async function WorksSection() {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const works = (await listPublishedProjects()).slice(0, 4);
  return (
    <section className="relative z-10 -mt-4 rounded-t-2xl bg-[var(--surface-pale)] px-3 pt-16 pb-16 sm:-mt-6 sm:rounded-t-3xl sm:px-5 sm:pt-24 sm:pb-24">
      <div className="mx-auto w-full max-w-[1400px]">
        <div
          data-reveal
          className="mb-8 flex flex-wrap items-center justify-between gap-3 sm:mb-10"
        >
          <h2 className="text-[1.55rem] font-semibold tracking-[-0.025em] text-black sm:text-[1.85rem]">
            {t("works.title")}
          </h2>
          <BubbleButton href="/projets" variant="secondary">
            {t("works.all")}
          </BubbleButton>
        </div>

        <ul
          data-reveal-stagger
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4"
        >
          {works.map((work) => {
            const cover = coverOf(work);
            return (
            <li key={work.id} data-reveal-item>
              <Link
                href={projectHref(work)}
                className="group flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_6px_24px_rgba(0,0,0,0.07)] transition-transform duration-500 ease-out hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#e8e8ea]">
                  {cover ? (
                  <Image
                    src={cover}
                    alt={work.brand ? `${work.brand} ${work.model}` : work.model}
                    fill
                    quality={70}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col px-4 pt-4 pb-4">
                  <h3 className="text-[1.05rem] font-semibold tracking-[-0.025em] text-black sm:text-[1.15rem]">
                    {work.brand ? `${work.brand} ${work.model}` : work.model}
                  </h3>
                  {work.summary ? (
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-black/55">
                    {work.summary}
                  </p>
                  ) : null}

                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] font-medium tracking-[-0.01em] text-black">
                    {t("works.open")}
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
                  </span>
                </div>
              </Link>
            </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
