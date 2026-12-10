export type FunnelStage = {
  id: string;
  label: string;
  paths: string[];
  events: string[];
};

/** Passion Dynamik conversion path (paths OR event names). */
export const SITE_FUNNEL: FunnelStage[] = [
  { id: "home", label: "Accueil", paths: ["/"], events: [] },
  {
    id: "browse",
    label: "Exploration",
    paths: ["/projets", "/events", "/formations", "/dealership", "/services"],
    events: [],
  },
  {
    id: "contact",
    label: "Contact",
    paths: ["/contact"],
    events: [],
  },
  {
    id: "soumission",
    label: "Soumission",
    paths: ["/soumission"],
    events: ["soumission_submit"],
  },
  {
    id: "compte",
    label: "Compte",
    paths: ["/compte", "/auth", "/connexion", "/inscription", "/login"],
    events: ["account_created", "login_success"],
  },
];
