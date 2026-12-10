import { BubbleButton } from "@/components/ui/BubbleButton";
import {
  ShowcaseCards,
  type ShowcaseCardItem,
} from "@/components/ui/showcase-cards";
import { PPF_PACKAGES, formatCad } from "@/data/ppf-builder";

const PPF_CARDS: ShowcaseCardItem[] = PPF_PACKAGES.map((pkg) => ({
  id: pkg.id,
  title: pkg.short,
  subtitle: `À partir de ${formatCad(pkg.basePrice)}`,
  description: pkg.description,
  imageUrl: pkg.imageUrl,
  href: "/soumission",
}));

export function BuilderSection() {
  return (
    <section
      id="ppf-packages"
      className="relative z-10 -mt-4 rounded-t-2xl bg-[var(--surface-pale)] px-3 pt-16 pb-16 text-black sm:-mt-6 sm:rounded-t-3xl sm:px-5 sm:pt-24 sm:pb-24"
    >
      <div className="mx-auto w-full max-w-[1400px]">
        <div
          data-reveal
          className="mb-8 flex flex-wrap items-center justify-between gap-3 sm:mb-10"
        >
          <h2 className="text-[1.35rem] font-semibold tracking-[-0.02em] text-black sm:text-[1.6rem]">
            Pellicule Pare-Pierre PPF
          </h2>
          <BubbleButton href="/soumission" variant="secondary">
            Demander une soumission
          </BubbleButton>
        </div>

        <ShowcaseCards items={PPF_CARDS} />
      </div>
    </section>
  );
}
