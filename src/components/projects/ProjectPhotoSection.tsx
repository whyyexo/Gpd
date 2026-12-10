"use client";

import { BubbleButton } from "@/components/ui/BubbleButton";
import Image from "next/image";
import { useEffect, useState } from "react";

export type ProjectGalleryPhoto = {
  id: string;
  src: string;
  alt: string;
};

type Props = {
  title: string;
  photos: ProjectGalleryPhoto[];
  locale: "fr" | "en";
  /** `portrait` = coulisses, `landscape` = résultat */
  aspect?: "portrait" | "landscape";
};

function gridClass(count: number, aspect: "portrait" | "landscape") {
  if (aspect === "landscape") {
    return "grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3";
  }
  if (count === 2) return "grid-cols-2 gap-3 sm:gap-4";
  if (count === 3) return "grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4";
  return "grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4";
}

export function ProjectPhotoSection({
  title,
  photos,
  locale,
  aspect = "landscape",
}: Props) {
  const en = locale === "en";
  const [open, setOpen] = useState<number | null>(null);
  const current = open == null ? null : photos[open];
  const count = photos.length;
  const tileAspect = aspect === "portrait" ? "aspect-[4/5]" : "aspect-[4/3]";
  const tileRadius = aspect === "portrait" ? "rounded-2xl" : "rounded-xl";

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
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, count]);

  if (photos.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-[1400px] px-5 py-6 sm:px-8 sm:py-10 lg:px-10">
      <h2 className="text-[1.7rem] font-semibold tracking-[-0.035em] sm:text-[2.1rem]">
        {title}
      </h2>
      <ul className={`mt-6 grid ${gridClass(photos.length, aspect)}`}>
        {photos.map((photo, index) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => setOpen(index)}
              className={`group relative block w-full overflow-hidden bg-[#e4e4e7] ${tileAspect} ${tileRadius}`}
              aria-label={en ? `Open photo ${index + 1}` : `Ouvrir la photo ${index + 1}`}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </button>
          </li>
        ))}
      </ul>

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
            <Image
              src={current.src}
              alt={current.alt}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
          <div
            className="absolute inset-x-0 bottom-6 flex justify-center gap-2"
            onClick={(event) => event.stopPropagation()}
          >
            <BubbleButton
              type="button"
              variant="secondary"
              onClick={() => setOpen((open - 1 + count) % count)}
            >
              {en ? "Previous" : "Précédente"}
            </BubbleButton>
            <BubbleButton type="button" variant="primary" onClick={() => setOpen(null)}>
              {en ? "Close" : "Fermer"}
            </BubbleButton>
            <BubbleButton
              type="button"
              variant="secondary"
              onClick={() => setOpen((open + 1) % count)}
            >
              {en ? "Next" : "Suivante"}
            </BubbleButton>
          </div>
        </div>
      ) : null}
    </section>
  );
}
