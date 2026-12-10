import { NextResponse } from "next/server";

import { CHANNEL_COOKIE, CHANNELS, type ChannelSlug } from "@/lib/helios/channels";

/** Stamp channel cookie and send visitor to the site with ?src=. */
export function channelEntryResponse(request: Request, slug: ChannelSlug) {
  const channel = CHANNELS[slug];
  const url = new URL("/", request.url);
  url.searchParams.set("src", channel.slug);
  url.searchParams.set("utm_source", channel.source);
  url.searchParams.set("utm_medium", channel.medium);
  url.searchParams.set("utm_campaign", channel.slug);

  const response = NextResponse.redirect(url, 302);
  response.cookies.set(CHANNEL_COOKIE, channel.slug, {
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
