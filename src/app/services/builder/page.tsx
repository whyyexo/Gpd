import { PpfBuilder } from "@/components/services/PpfBuilder";
import { PPF_PACKAGES } from "@/data/ppf-builder";
import { getPromotionById } from "@/data/promotions";

type Props = {
  searchParams: Promise<{
    promo?: string;
    service?: string;
    package?: string;
  }>;
};

export default async function ServicesBuilderPage({ searchParams }: Props) {
  const params = await searchParams;
  const promo = params.promo ? getPromotionById(params.promo) : undefined;
  const initialPackageId = PPF_PACKAGES.some((p) => p.id === params.package)
    ? params.package
    : null;

  return (
    <main className="flex-1 bg-[var(--surface-pale)] text-black">
      {promo ? (
        <div className="mx-auto w-full max-w-[1600px] px-6 pt-8 sm:px-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-black/5 px-3 py-1.5 text-[12px] text-black/55">
            <span className="font-medium text-[var(--brand-red)]">
              {promo.discountLabel}
            </span>
            <span>sur {promo.serviceName}</span>
          </div>
        </div>
      ) : null}
      <div className="mx-auto w-full max-w-[1600px]">
        <PpfBuilder initialPackageId={initialPackageId} />
      </div>
    </main>
  );
}
