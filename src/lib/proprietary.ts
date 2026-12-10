import { NextResponse } from "next/server";

/** Marker returned by portfolio stubs for omitted proprietary backends. */
export const PROPRIETARY_OMITTED = "proprietary_omitted" as const;

export function proprietaryOmittedResponse(extra?: Record<string, unknown>) {
  return NextResponse.json(
    { ok: false, error: PROPRIETARY_OMITTED, ...extra },
    { status: 501 },
  );
}

export function proprietaryOmittedError(feature = "backend") {
  return new Error(`${PROPRIETARY_OMITTED}:${feature}`);
}
