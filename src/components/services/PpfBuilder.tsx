"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { cn } from "@/lib/utils";
import {
  PPF_PACKAGES,
  estimatePpfPrice,
  formatCad,
} from "@/data/ppf-builder";

export function PpfBuilder({
  initialPackageId,
}: {
  initialPackageId?: string | null;
}) {
  const [packageId, setPackageId] = useState(
    () =>
      PPF_PACKAGES.find((p) => p.id === initialPackageId)?.id ??
      PPF_PACKAGES[0]?.id ??
      null,
  );

  const selectedPackage = useMemo(
    () => PPF_PACKAGES.find((p) => p.id === packageId),
    [packageId],
  );
  const estimate = estimatePpfPrice(selectedPackage);
  const ready = Boolean(selectedPackage && estimate);

  const accountHref = ready
    ? `/soumission?package=${selectedPackage!.id}&estimate=${estimate}`
    : "/soumission";

  return (
    <div className="grid min-h-[min(82vh,820px)] w-full grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.85fr)]">
      <div className="relative flex min-h-[320px] flex-col border-b border-black/6 lg:min-h-0 lg:border-r lg:border-b-0 lg:border-black/6">
        <div className="px-6 pt-8 sm:px-10 sm:pt-10 lg:px-12 lg:pt-12">
          <p className="text-[12px] font-medium tracking-[0.14em] text-black/40 uppercase">
            PPF Builder
          </p>
          <h2 className="mt-2 max-w-md text-[2rem] font-semibold tracking-[-0.03em] text-black sm:text-[2.4rem]">
            Configure ta protection
          </h2>
        </div>

        <div className="relative mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-6 py-10 sm:px-10 lg:px-12">
          <div className="relative aspect-[16/9] w-full">
            {selectedPackage ? (
              <Image
                key={selectedPackage.id}
                src={selectedPackage.imageUrl}
                alt={selectedPackage.name}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-contain object-center"
                priority
              />
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between px-6 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
        <div>
          <p className="text-[13px] font-medium text-black/40">Package</p>
          <div className="mt-3 flex flex-col gap-2">
            {PPF_PACKAGES.map((pkg) => {
              const active = pkg.id === packageId;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setPackageId(pkg.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-full px-4 py-3 text-left transition-colors",
                    active
                      ? "bg-black text-white"
                      : "bg-black/[0.04] text-black/70 hover:bg-black/[0.07] hover:text-black",
                  )}
                >
                  <span className="text-[14px] font-medium tracking-[-0.01em]">
                    {pkg.short}
                  </span>
                  <span
                    className={cn(
                      "text-[13px]",
                      active ? "text-white/55" : "text-black/35",
                    )}
                  >
                    {formatCad(pkg.basePrice)}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedPackage ? (
            <ul className="mt-5 space-y-1.5">
              {selectedPackage.coverage.map((line) => (
                <li
                  key={line}
                  className="text-[13px] leading-snug text-black/50"
                >
                  · {line}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="mt-10 border-t border-black/8 pt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[12px] text-black/40">À partir de</p>
              <p className="mt-1 text-[2.4rem] font-semibold tracking-[-0.04em] text-black">
                {estimate != null ? formatCad(estimate) : "—"}
              </p>
            </div>
            <p className="max-w-[9rem] pb-1 text-right text-[11px] leading-snug text-black/35">
              Prix indicatif · confirmé après inspection
            </p>
          </div>

          <BubbleButton
            href={accountHref}
            variant="primary"
            className={cn("mt-6 w-full", !ready && "pointer-events-none opacity-40")}
          >
            Demander une soumission
          </BubbleButton>
        </div>
      </div>
    </div>
  );
}
