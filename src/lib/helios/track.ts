"use client";

import { getHelios } from "@helios/sdk";

/** Fire a product analytics event (best-effort, never throws). */
export function track(name: string, properties?: Record<string, unknown>) {
  try {
    getHelios()?.track(name, properties);
  } catch {
    // ignore
  }
}

export function trackIdentify(userId: string, traits?: { email?: string }) {
  try {
    getHelios()?.identify(userId, traits);
  } catch {
    // ignore
  }
}
