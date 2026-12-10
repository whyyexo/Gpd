"use client";

import { BubbleButton } from "@/components/ui/BubbleButton";
import { FORMATION_GALLERY } from "@/data/formation-gallery";
import Image from "next/image";
import { useEffect, useState } from "react";

export function FormationGallery({ locale }: { locale: "fr" | "en" }) {
  const en = locale === "en";
  const images = FORMATION_GALLERY.map((image) => ({
    src: image.src,
    alt: en ? image.altEn : image.alt,
  }));
  const [open, setOpen] = useState<number | null>(null);
  const current = open == null ? null : images[open];

  const count = images.length;

  useEffect(() => {
    if (open == null) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
      if (event.key === "ArrowRight") {
        setOpen((value) => (value == null ? value : (value + 1) % count));
      }
      if (event.key === "ArrowLeft") {
        setOpen((value) => (value == null ? value : (value - 1 + count) % count));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, count]);

  return (
    <section className="w-full pb-16 sm:pb-24">
      <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10">
        <ul
          data-reveal-stagger
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
        >
          {images.map((image, index) => (
            <li key={image.src} data-reveal-item>
              <button
                type="button"
                onClick={() => setOpen(index)}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-black"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {current && open != null ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/88 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          onClick={() => setOpen(null)}
        >
          <div
            className="relative aspect-[4/3] w-full max-w-5xl overflow-hidden rounded-2xl bg-black"
            onClick={(event) => event.stopPropagation()}
          >
            <Image src={current.src} alt={current.alt} fill sizes="90vw" className="object-contain" />
          </div>
          <div
            className="absolute inset-x-0 bottom-6 flex justify-center gap-2"
            onClick={(event) => event.stopPropagation()}
          >
            <BubbleButton
              type="button"
              variant="secondary"
              onClick={() => setOpen((open - 1 + images.length) % images.length)}
            >
              {en ? "Previous" : "Précédente"}
            </BubbleButton>
            <BubbleButton type="button" variant="primary" onClick={() => setOpen(null)}>
              {en ? "Close" : "Fermer"}
            </BubbleButton>
            <BubbleButton
              type="button"
              variant="secondary"
              onClick={() => setOpen((open + 1) % images.length)}
            >
              {en ? "Next" : "Suivante"}
            </BubbleButton>
          </div>
        </div>
      ) : null}
    </section>
  );
}
