export type ChannelSlug = "fb" | "ig" | "tk";

export type ChannelDef = {
  slug: ChannelSlug;
  label: string;
  source: string;
  network: string;
  medium: "social";
  path: `/${ChannelSlug}`;
};

export const CHANNELS: Record<ChannelSlug, ChannelDef> = {
  fb: {
    slug: "fb",
    label: "Facebook",
    source: "facebook",
    network: "facebook",
    medium: "social",
    path: "/fb",
  },
  ig: {
    slug: "ig",
    label: "Instagram",
    source: "instagram",
    network: "instagram",
    medium: "social",
    path: "/ig",
  },
  tk: {
    slug: "tk",
    label: "TikTok",
    source: "tiktok",
    network: "tiktok",
    medium: "social",
    path: "/tk",
  },
};

export const CHANNEL_LIST = Object.values(CHANNELS);

export const CHANNEL_COOKIE = "pd_channel";
export const CHANNEL_LAND_KEY = "pd_channel_landed";

const ALIASES: Record<string, ChannelSlug> = {
  fb: "fb",
  facebook: "fb",
  ig: "ig",
  instagram: "ig",
  tk: "tk",
  tiktok: "tk",
  tt: "tk",
};

export function isChannelSlug(value: string): value is ChannelSlug {
  return value === "fb" || value === "ig" || value === "tk";
}

export function normalizeChannel(raw: string | null | undefined): ChannelSlug | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  return ALIASES[key] ?? null;
}

export function channelTrackUrl(slug: ChannelSlug, origin?: string) {
  const base = (origin || "").replace(/\/$/, "");
  return `${base}${CHANNELS[slug].path}`;
}
