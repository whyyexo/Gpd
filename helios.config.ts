import type { HeliosAdapter } from "@helios/sdk/adapter";

/** Passion Dynamik → analytics host adapter (paths / funnels). */
const adapter: HeliosAdapter = {
  projectId: "passiondynamik",
  mapPath: (path) => path,
  funnels: {
    browse: ["/", "/projets", "/events", "/formations", "/dealership"],
    contact: ["/soumission", "/company/contact"],
    soumission: ["/soumission"],
    compte: ["/compte", "/login"],
    channels: ["/fb", "/ig", "/tk"],
  },
};

export default adapter;
