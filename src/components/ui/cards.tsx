import Link from "next/link";
import { cn } from "@/lib/utils";

export interface CardItem {
  id: string | number;
  title: string;
  subtitle?: string;
  imageUrl: string;
  href?: string;
  description?: string;
  ctaLabel?: string;
}

export interface HoverRevealCardsProps {
  items: CardItem[];
  className?: string;
  cardClassName?: string;
}

function CardSurface({
  item,
  className,
}: {
  item: CardItem;
  className?: string;
}) {
  const cta = item.ctaLabel ?? "Explorer le service";

  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-xl shadow-lg transition-all duration-500 ease-in-out",
        "group-hover:scale-[0.97] group-hover:opacity-60 group-hover:blur-[2px]",
        "hover:!scale-105 hover:!opacity-100 hover:!blur-none focus-visible:!scale-105 focus-visible:!opacity-100 focus-visible:!blur-none",
        "ring-offset-background focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
        className,
      )}
    >
      <div
        className="relative h-52 bg-cover bg-center sm:h-56"
        style={{ backgroundImage: `url(${item.imageUrl})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      </div>

      <div className="flex flex-1 flex-col bg-[var(--nav-muted)] px-5 pt-4 pb-5 text-white">
        {item.subtitle ? (
          <p className="text-[11px] font-medium tracking-[0.12em] text-white/55 uppercase">
            {item.subtitle}
          </p>
        ) : null}
        <h3
          className={cn(
            "text-[1.25rem] font-semibold tracking-[-0.02em]",
            item.subtitle && "mt-1",
          )}
        >
          {item.title}
        </h3>
        {item.description ? (
          <p className="mt-2 text-[13px] leading-snug text-white/65">
            {item.description}
          </p>
        ) : null}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] font-medium tracking-[-0.01em] text-white">
          {cta}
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
    </div>
  );
}

const HoverRevealCards = ({
  items,
  className,
  cardClassName,
}: HoverRevealCardsProps) => {
  return (
    <div
      role="list"
      data-reveal-stagger
      className={cn(
        "group grid w-full max-w-6xl grid-cols-1 gap-4 p-4 sm:grid-cols-2 md:grid-cols-4",
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.id}
          role="listitem"
          data-reveal-item
          aria-label={
            item.subtitle ? `${item.title}, ${item.subtitle}` : item.title
          }
          className="min-w-0"
        >
          {item.href ? (
            <Link
              href={item.href}
              className="block h-full cursor-pointer focus-visible:outline-none"
            >
              <CardSurface item={item} className={cardClassName} />
            </Link>
          ) : (
            <div tabIndex={0} className="h-full cursor-pointer">
              <CardSurface item={item} className={cardClassName} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default HoverRevealCards;
