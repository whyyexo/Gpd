/** Public analytics env (browser + server). */
export function readAnalyticsEnv() {
  const apiKey =
    process.env.NEXT_PUBLIC_HELIOS_KEY?.trim() ||
    process.env.HELIOS_KEY?.trim() ||
    "";
  const endpointRaw =
    process.env.NEXT_PUBLIC_HELIOS_URL?.trim() ||
    process.env.HELIOS_URL?.trim() ||
    "";
  const projectId =
    process.env.NEXT_PUBLIC_HELIOS_PROJECT?.trim() ||
    process.env.HELIOS_PROJECT?.trim() ||
    "passiondynamik";

  const endpoint = endpointRaw.replace(/\/$/, "");
  const isPlaceholderKey =
    !apiKey || apiKey === "local" || apiKey.includes("replace_me");
  const isLocalEndpoint =
    !endpoint ||
    endpoint.includes("127.0.0.1") ||
    endpoint.includes("localhost");
  // Remote Helios often blocks CORS from localhost — prefer same-origin ingest in dev.
  const isDev =
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_HELIOS_LOCAL_ONLY === "1";

  const remoteOk = !isPlaceholderKey && !isLocalEndpoint && !isDev;

  return {
    apiKey: apiKey || "local",
    /** Remote collect origin — empty means local ingest only. */
    endpoint: remoteOk ? endpoint : "",
    projectId,
    remoteEnabled: remoteOk,
  };
}
