/**
 * Portfolio stub of the Helios client.
 * Production SDK / collect pipeline is proprietary and omitted.
 */
import type { HeliosAdapter } from "./adapter";
import type {
  HeliosAttributionHooks,
  HeliosCampaignTouch,
  HeliosEvent,
} from "./types";

export type HeliosClientOptions = {
  apiKey?: string;
  panelKey?: string;
  endpoint?: string;
  projectId?: string;
  autoPageviews?: boolean;
  flushIntervalMs?: number;
  disabled?: boolean;
  localIngestUrl?: string;
  attribution?: HeliosAttributionHooks;
  storagePrefix?: string;
  adapter?: HeliosAdapter;
};

export class HeliosClient {
  constructor(_opts: HeliosClientOptions) {}

  track(_name: string, _properties?: Record<string, unknown>) {}
  page(_path?: string) {}
  identify(_userId: string, _traits?: { email?: string }) {}
  destroy() {}
  flush() {}
  enqueue(_event: HeliosEvent) {}
  setCampaign(_campaign?: HeliosCampaignTouch) {}
}

let singleton: HeliosClient | null = null;

export function initHelios(opts: HeliosClientOptions): HeliosClient {
  singleton = new HeliosClient(opts);
  return singleton;
}

export function getHelios(): HeliosClient | null {
  return singleton;
}
