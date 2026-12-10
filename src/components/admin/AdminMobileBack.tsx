"use client";

import { scrollPageToTop } from "@/lib/scroll-to-top";

export const ADMIN_SCROLL_ID = "admin-scroll";

export function scrollAdminToTop() {
  scrollPageToTop();
}

export function AdminMobileBack({
  label,
  onClick,
  className = "",
}: {
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-9 items-center gap-1 rounded-full bg-[#f2f2f4] pr-3.5 pl-2.5 text-[14px] font-medium tracking-[-0.1px] text-black lg:hidden ${className}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M15 18l-6-6 6-6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </button>
  );
}
