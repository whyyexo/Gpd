"use client";

import {
  CHANNEL_COOKIE,
  CHANNEL_LAND_KEY,
  CHANNELS,
  normalizeChannel,
  type ChannelSlug,
} from "@/lib/helios/channels";
import type { HeliosCampaignTouch } from "@helios/sdk/types";

function readCookie(name: string) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, days = 30) {
  const maxAge = days * 86400;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; samesite=lax`;
}

function slugFromPath(pathname: string): ChannelSlug | null {
  const part = pathname.split("/").filter(Boolean)[0] || "";
  return normalizeChannel(part);
}

/** Resolve first-party social channel for Helios attribution. */
export function resolveChannelCampaign(): HeliosCampaignTouch | undefined {
  if (typeof window === "undefined") return undefined;

  const params = new URLSearchParams(window.location.search);
  const fromQuery =
    normalizeChannel(params.get("src")) ||
    normalizeChannel(params.get("utm_source")) ||
    normalizeChannel(params.get("channel"));
  const fromPath = slugFromPath(window.location.pathname);
  const fromCookie = normalizeChannel(readCookie(CHANNEL_COOKIE));
  const slug = fromQuery || fromPath || fromCookie;
  if (!slug) return undefined;

  writeCookie(CHANNEL_COOKIE, slug);
  try {
    localStorage.setItem(CHANNEL_COOKIE, slug);
  } catch {
    // ignore
  }

  const channel = CHANNELS[slug];
  const now = Date.now();
  return {
    slug: channel.slug,
    source: channel.source,
    network: channel.network,
    medium: channel.medium,
    firstTouchAt: now,
    lastTouchAt: now,
    landingPath: window.location.pathname,
  };
}

export function markChannelLanded(slug: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const key = `${CHANNEL_LAND_KEY}:${slug}`;
    if (localStorage.getItem(key)) return false;
    localStorage.setItem(key, String(Date.now()));
    return true;
  } catch {
    return true;
  }
}

export function channelToUtm(campaign: HeliosCampaignTouch) {
  return {
    source: typeof campaign.source === "string" ? campaign.source : undefined,
    medium: typeof campaign.medium === "string" ? campaign.medium : "social",
    campaign: typeof campaign.slug === "string" ? campaign.slug : undefined,
  };
}
