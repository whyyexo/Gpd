/**
 * Portfolio stub — analytics warehouse / aggregation is proprietary and omitted.
 * Types stay so the admin stats UI and API surface still typecheck.
 */
import type {
  AnalyticsCampaign,
  AnalyticsEvent,
  StatsFilters,
  StatsSnapshot,
} from "@/lib/helios/types";
import { proprietaryOmittedError } from "@/lib/proprietary";

export type IngestInput = {
  visitorId: string;
  sessionId: string;
  userId?: string;
  email?: string;
  events: AnalyticsEvent[];
  campaign?: AnalyticsCampaign;
  context?: Record<string, unknown>;
};

function emptySnapshot(filters: StatsFilters): StatsSnapshot {
  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    rangeDays: filters.rangeDays,
    filters,
    kpis: {
      visitors: 0,
      sessions: 0,
      pageViews: 0,
      events: 0,
      identified: 0,
      anonymous: 0,
      soumissions: 0,
      formationSignups: 0,
      eventSignups: 0,
    },
    conversions: [],
    channels: [],
    services: [],
    byDay: [],
    topPages: [],
    eventBreakdown: [],
    sources: [],
    devices: [],
    languages: [],
    timezones: [],
    funnel: [],
    recent: [],
    coverage: [],
    eventOptions: [],
  };
}

/** No-op in the portfolio cut — production ingest lives outside this tree. */
export async function ingestAnalytics(_input: IngestInput): Promise<void> {
  throw proprietaryOmittedError("analytics_ingest");
}

export async function buildStatsSnapshot(
  filters: StatsFilters,
): Promise<StatsSnapshot> {
  return emptySnapshot(filters);
}
