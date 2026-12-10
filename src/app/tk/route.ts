import { channelEntryResponse } from "@/lib/helios/channel-entry";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return channelEntryResponse(request, "tk");
}
