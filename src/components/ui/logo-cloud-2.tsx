import { PlusIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Logo = {
  src?: string;
  alt: string;
  width?: number;
  height?: number;
  /** Classes Tailwind pour calibrer la taille visuelle (ex. h-7). */
  imgClassName?: string;
  /** Classes Tailwind pour les logos en texte (sans image). */
  textClassName?: string;
};

type LogoCloudProps = React.ComponentProps<"div"> & {
  logos?: Logo[];
};

const DEFAULT_LOGOS: Logo[] = [
  {
    src: "/logos/ford.png",
    alt: "Ford",
    imgClassName: "h-6 max-w-[140px] md:h-7",
  },
  { src: "/logos/chevrolet.svg", alt: "Chevrolet" },
  { src: "/logos/nissan.svg", alt: "Nissan" },
  { src: "/logos/toyota.svg", alt: "Toyota" },
  { src: "/logos/honda.svg", alt: "Honda" },
  { src: "/logos/hyundai.svg", alt: "Hyundai" },
  { src: "/logos/kia.svg", alt: "Kia" },
  { src: "/logos/lincoln.svg", alt: "Lincoln" },
];

const GREY = "bg-[#e9e9ec]";
const PALE = "bg-[var(--surface-pale)]";

/** Fond en damier (2 colonnes mobile, 4 colonnes desktop). */
function cellBackground(index: number) {
  const mobileGrey = (Math.floor(index / 2) + (index % 2)) % 2 === 0;
  const desktopGrey = (Math.floor(index / 4) + (index % 4)) % 2 === 0;
  if (mobileGrey === desktopGrey) return mobileGrey ? GREY : PALE;
  return mobileGrey ? `${GREY} md:bg-[var(--surface-pale)]` : `${PALE} md:bg-[#e9e9ec]`;
}

function cellBorders(index: number, total: number) {
  const classes: string[] = [];

  // Bordure droite : absente en fin de rangée (2 col. mobile, 4 col. desktop)
  if (index % 2 === 0) classes.push("border-r");
  else if (index % 4 === 1) classes.push("md:border-r");

  // Bordure bas : absente sur la dernière rangée
  const mobileLastStart = total - (total % 2 === 0 ? 2 : 1);
  const desktopLastStart = total - (total % 4 === 0 ? 4 : total % 4);
  const mobileBorder = index < mobileLastStart;
  const desktopBorder = index < desktopLastStart;
  if (mobileBorder && desktopBorder) classes.push("border-b");
  else if (mobileBorder) classes.push("border-b md:border-b-0");
  else if (desktopBorder) classes.push("md:border-b");

  return classes.join(" ");
}

export function LogoCloud({ className, logos = DEFAULT_LOGOS, ...props }: LogoCloudProps) {
  return (
    <div
      className={cn(
        "relative grid grid-cols-2 border-x border-black/10 md:grid-cols-4",
        className,
      )}
      {...props}
    >
      <div className="pointer-events-none absolute top-0 left-1/2 w-screen -translate-x-1/2 -translate-y-px border-t border-black/10" />

      {logos.map((logo, index) => (
        <LogoCard
          key={logo.alt}
          className={cn(
            "border-black/10",
            cellBackground(index),
            cellBorders(index, logos.length),
          )}
          logo={logo}
        >
          {index === 0 || index === 2 ? (
            <PlusIcon
              className="absolute -right-[12.5px] -bottom-[12.5px] z-10 size-6 text-black/35"
              strokeWidth={1}
            />
          ) : null}
          {index === 2 ? (
            <PlusIcon
              className="absolute -bottom-[12.5px] -left-[12.5px] z-10 hidden size-6 text-black/35 md:block"
              strokeWidth={1}
            />
          ) : null}
          {index === 4 ? (
            <PlusIcon
              className="absolute -right-[12.5px] -bottom-[12.5px] z-10 size-6 text-black/35 md:hidden"
              strokeWidth={1}
            />
          ) : null}
        </LogoCard>
      ))}

      <div className="pointer-events-none absolute bottom-0 left-1/2 w-screen -translate-x-1/2 translate-y-px border-b border-black/10" />
    </div>
  );
}

type LogoCardProps = React.ComponentProps<"div"> & {
  logo: Logo;
};

function LogoCard({ logo, className, children, ...props }: LogoCardProps) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center bg-[var(--surface-pale)] px-4 py-8 md:p-8",
        className,
      )}
      {...props}
    >
      {logo.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={logo.alt}
          className={cn(
            "pointer-events-none h-5 w-auto max-w-[120px] select-none object-contain object-center opacity-70 brightness-0 md:h-6",
            logo.imgClassName,
          )}
          height={logo.height || undefined}
          src={logo.src}
          width={logo.width || undefined}
        />
      ) : (
        <span
          className={cn(
            "pointer-events-none text-center text-[13px] font-bold tracking-[0.03em] text-black/60 uppercase select-none md:text-[14px]",
            logo.textClassName,
          )}
        >
          {logo.alt}
        </span>
      )}
      {children}
    </div>
  );
}
