"use client";

import { HeliosProvider } from "@helios/sdk/react";

import passionAdapter from "../../../helios.config";
import {
  channelToUtm,
  markChannelLanded,
  resolveChannelCampaign,
} from "@/lib/helios/attribution";
import { readAnalyticsEnv } from "@/lib/helios/env";

/**
 * Boots site analytics after idle.
 * Events go only to same-origin ingest; the server relays them to remote Helios
 * (the remote collect endpoint does not send CORS headers for this domain).
 */
export function HeliosBoot({
  projectId = "passiondynamik",
}: {
  projectId?: string;
}) {
  const env = readAnalyticsEnv();
  const resolvedProject = env.projectId || projectId || passionAdapter.projectId;

  return (
    <HeliosProvider
      apiKey={env.apiKey}
      endpoint=""
      projectId={resolvedProject}
      adapter={passionAdapter}
      localIngestUrl="/api/helios/ingest"
      autoPageviews
      flushIntervalMs={12000}
      urgentParam="src"
      idleTimeoutMs={4000}
      attribution={{
        resolve: resolveChannelCampaign,
        markLanded: markChannelLanded,
        toUtm: channelToUtm,
      }}
    />
  );
}
