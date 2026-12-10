import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type ShowcaseCardItem = {
  id: string | number;
  title: string;
  subtitle: string;
  description?: string;
  imageUrl: string;
  href: string;
};

export function ShowcaseCards({
  items,
  className,
}: {
  items: ShowcaseCardItem[];
  className?: string;
}) {
  return (
    <ul
      data-reveal-stagger
      className={cn(
        "grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 lg:gap-5",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item.id} data-reveal-item>
          <Link
            href={item.href}
            className="group flex h-full flex-col focus-visible:outline-none"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-black sm:rounded-[2rem]">
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="text-[12px] font-medium tracking-[0.08em] text-white/65 uppercase">
                  {item.subtitle}
                </p>
                <h3 className="mt-1 text-[1.45rem] font-semibold tracking-[-0.03em] text-white sm:text-[1.65rem]">
                  {item.title}
                </h3>
                {item.description ? (
                  <p className="mt-1.5 line-clamp-2 text-[14px] leading-snug text-white/70">
                    {item.description}
                  </p>
                ) : null}
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
