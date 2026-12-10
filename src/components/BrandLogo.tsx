import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** Ratio du fichier public/logo-gpd-nav.png */
const LOGO_RATIO = 969 / 410;

type BrandLogoProps = {
  className?: string;
  /** Hauteur desktop en px. Mobile = 4px de moins. */
  height?: number;
  priority?: boolean;
  /** `null` = pas de lien */
  href?: string | null;
};

export function BrandLogo({
  className,
  height = 40,
  priority = false,
  href = "/",
}: BrandLogoProps) {
  const width = Math.round(height * LOGO_RATIO);
  const mobileHeight = Math.max(28, height - 4);
  const mobileWidth = Math.round(mobileHeight * LOGO_RATIO);

  const logo = (
    <span
      className={cn("inline-flex items-center", className)}
      style={
        {
          "--logo-h": `${mobileHeight}px`,
          "--logo-h-sm": `${height}px`,
        } as CSSProperties
      }
    >
      <Image
        src="/logo-gpd-nav.png"
        alt="Passiondynamik"
        width={width}
        height={height}
        priority={priority}
        quality={75}
        className="h-[var(--logo-h)] w-auto object-contain sm:h-[var(--logo-h-sm)]"
        sizes={`(max-width: 640px) ${mobileWidth}px, ${width}px`}
      />
    </span>
  );

  if (href === null) return logo;

  return (
    <Link
      href={href}
      className="inline-flex items-center"
      aria-label="Passiondynamik"
    >
      {logo}
    </Link>
  );
}
