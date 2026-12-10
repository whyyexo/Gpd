"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant =
  | "primary"
  | "secondary"
  | "action"
  | "inverse"
  | "onDark"
  | "ghost";
type Size = "default" | "compact";

/** @deprecated soft/muted/light → mapped to new system */
type LegacyVariant = "soft" | "muted" | "light";

const VARIANT_CLASS: Record<Variant, string> = {
  // Clair — primary CTA
  primary: "bg-black text-white hover:bg-[#1a1a1a]",
  // Clair — secondaire
  secondary: "bg-[#f2f2f2] text-black hover:bg-[#e8e8e8]",
  // Action rare (Apple blue)
  action: "bg-[#007AFF] text-white hover:bg-[#0062CC]",
  // Sur fond sombre — CTA principal
  inverse: "bg-white text-black hover:bg-[#f2f2f2]",
  // Sur fond sombre — secondaire
  onDark: "bg-white/12 text-white hover:bg-white/18",
  // Neutre transparent (menus)
  ghost: "bg-transparent text-current hover:bg-black/5",
};

const SIZE_CLASS: Record<Size, string> = {
  default: "h-9 px-4 text-[14px]",
  compact: "h-8 px-3 text-[12px]",
};

const BASE_CLASS =
  "inline-flex items-center justify-center gap-1.5 rounded-full font-medium leading-none tracking-[-0.1px] transition-[background-color] duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

function normalizeVariant(variant: Variant | LegacyVariant | undefined): Variant {
  if (!variant) return "secondary";
  if (variant === "soft" || variant === "muted") return "secondary";
  if (variant === "light") return "primary";
  return variant;
}

type SharedProps = {
  children: ReactNode;
  className?: string;
  variant?: Variant | LegacyVariant;
  size?: Size;
};

type LinkBubbleProps = SharedProps & {
  href: string;
  onClick?: () => void;
  type?: never;
  disabled?: never;
};

type ButtonBubbleProps = SharedProps & {
  href?: undefined;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
};

export type BubbleButtonProps = LinkBubbleProps | ButtonBubbleProps;

export function BubbleButton(props: BubbleButtonProps) {
  const {
    children,
    className,
    variant: rawVariant = "secondary",
    size = "default",
    onClick,
  } = props;
  const variant = normalizeVariant(rawVariant);
  const classes = cn(BASE_CLASS, SIZE_CLASS[size], VARIANT_CLASS[variant], className);

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} onClick={onClick} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      disabled={props.disabled}
      onClick={onClick}
      className={classes}
    >
      {children}
    </button>
  );
}
