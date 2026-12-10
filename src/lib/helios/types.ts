export type AnalyticsEventName =
  | "page_view"
  | "click"
  | "identify"
  | "account_created"
  | "login_attempt"
  | "login_success"
  | "login_failure"
  | "signup_attempt"
  | "soumission_submit"
  | "formation_signup"
  | "event_signup"
  | "custom"
  | string;

export type AnalyticsUtm = {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
};

export type AnalyticsEvent = {
  name: AnalyticsEventName;
  path?: string;
  referrer?: string;
  title?: string;
  ts?: number;
  properties?: Record<string, unknown>;
};

export type AnalyticsCampaign = {
  slug?: string;
  source?: string;
  medium?: string;
  network?: string;
};

export type AnalyticsRecord = {
  id: string;
  receivedAt: number;
  visitorId: string;
  sessionId: string;
  userId?: string;
  email?: string;
  events: AnalyticsEvent[];
  context?: Record<string, unknown>;
  campaign?: AnalyticsCampaign;
};

export type StatsCardId =
  | "kpis"
  | "conversions"
  | "channels"
  | "services"
  | "activity"
  | "pages"
  | "events"
  | "sources"
  | "devices"
  | "geo"
  | "funnel"
  | "coverage"
  | "recent";

export type StatsFilters = {
  rangeDays: number;
  /** Inclusive start day YYYY-MM-DD (optional custom window). */
  from?: string;
  /** Inclusive end day YYYY-MM-DD (optional custom window). */
  to?: string;
  device: "all" | "mobile" | "desktop";
  account: "all" | "yes" | "no";
  event: string;
  path: string;
  channel: "all" | "fb" | "ig" | "tk" | "organic";
};

export type ConversionRow = {
  id: string;
  label: string;
  from: number;
  to: number;
  rate: number;
  detail: string;
};

export type ServiceStatRow = {
  slug: string;
  label: string;
  path: string;
  visitors: number;
  views: number;
  toSoumission: number;
  soumissionRate: number;
};

export type StatsSnapshot = {
  ok: true;
  generatedAt: string;
  rangeDays: number;
  filters: StatsFilters;
  kpis: {
    visitors: number;
    sessions: number;
    pageViews: number;
    events: number;
    identified: number;
    anonymous: number;
    soumissions: number;
    formationSignups: number;
    eventSignups: number;
  };
  conversions: ConversionRow[];
  channels: Array<{
    slug: string;
    label: string;
    visitors: number;
    pageViews: number;
    soumissions: number;
    accounts: number;
    formationSignups: number;
    eventSignups: number;
    soumissionRate: number;
  }>;
  services: ServiceStatRow[];
  byDay: Array<{ day: string; visitors: number; pageViews: number; events: number }>;
  topPages: Array<{ path: string; views: number; visitors: number }>;
  eventBreakdown: Array<{ name: string; label: string; count: number }>;
  sources: Array<{ label: string; visitors: number }>;
  devices: Array<{ label: string; count: number }>;
  languages: Array<{ label: string; count: number }>;
  timezones: Array<{ label: string; count: number }>;
  funnel: Array<{ id: string; label: string; count: number; rate: number }>;
  recent: Array<{
    id: string;
    ts: number;
    name: string;
    label: string;
    path?: string;
    visitorId: string;
    sessionId: string;
    hasAccount: boolean;
    email?: string;
    userId?: string;
    device: "Mobile" | "Desktop";
    source: string;
    channel?: string;
    title?: string;
  }>;
  coverage: Array<{ id: string; label: string; detail: string; active: boolean }>;
  eventOptions: Array<{ name: string; label: string; count: number }>;
};
