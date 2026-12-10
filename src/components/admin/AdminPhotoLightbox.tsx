"use client";

import { useEffect, useState } from "react";

export type AdminPhoto = {
  src: string;
  label?: string;
};

async function downloadPhoto(src: string, filename: string) {
  try {
    const response = await fetch(src);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  } catch {
    window.open(src, "_blank", "noopener,noreferrer");
  }
}

export function AdminPhotoLightbox({
  photos,
  index,
  onClose,
  onIndexChange,
}: {
  photos: AdminPhoto[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}) {
  const current = photos[index];
  const count = photos.length;
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!current) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onIndexChange((index + 1) % count);
      if (event.key === "ArrowLeft") onIndexChange((index - 1 + count) % count);
    }
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [current, count, index, onClose, onIndexChange]);

  if (!current) return null;

  const filename =
    current.src.split("/").pop()?.split("?")[0] || `photo-${index + 1}.jpg`;

  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col bg-black/92 text-white"
      role="dialog"
      aria-modal="true"
      aria-label={current.label || "Photo"}
      onClick={onClose}
    >
      <div
        className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="truncate text-[14px] font-medium">
            {current.label || "Photo"}
          </p>
          <p className="text-[12px] text-white/50">
            {index + 1} / {count}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              void downloadPhoto(current.src, filename).finally(() => setBusy(false));
            }}
            className="inline-flex h-9 items-center rounded-full bg-white/12 px-4 text-[14px] font-medium leading-none tracking-[-0.1px] text-white transition-[background-color] duration-[120ms] hover:bg-white/18 disabled:opacity-50"
          >
            {busy ? "…" : "Télécharger"}
          </button>
          <a
            href={current.src}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center rounded-full bg-white/12 px-4 text-[14px] font-medium leading-none tracking-[-0.1px] text-white transition-[background-color] duration-[120ms] hover:bg-white/18"
          >
            Ouvrir
          </a>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center rounded-full bg-white px-4 text-[14px] font-medium leading-none tracking-[-0.1px] text-black transition-[background-color] duration-[120ms] hover:bg-[#f2f2f2]"
          >
            Fermer
          </button>
        </div>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-6 sm:px-10"
        onClick={(event) => event.stopPropagation()}
      >
        {count > 1 ? (
          <>
            <button
              type="button"
              aria-label="Photo précédente"
              onClick={() => onIndexChange((index - 1 + count) % count)}
              className="absolute left-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/15 sm:left-6"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Photo suivante"
              onClick={() => onIndexChange((index + 1) % count)}
              className="absolute right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/15 sm:right-6"
            >
              ›
            </button>
          </>
        ) : null}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.src}
          alt={current.label || ""}
          className="max-h-full max-w-full object-contain"
        />
      </div>
    </div>
  );
}
