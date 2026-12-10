/** Service pages tracked for conversion stats. */
export const TRACKED_SERVICES = [
  { slug: "ppf", label: "PPF", path: "/services/ppf" },
  { slug: "nano-ceramique", label: "Nano céramique", path: "/services/nano-ceramique" },
  { slug: "polissage", label: "Polissage", path: "/services/polissage" },
  {
    slug: "nettoyage-detailing",
    label: "Nettoyage / detailing",
    path: "/services/nettoyage-detailing",
  },
  {
    slug: "restauration-de-phare",
    label: "Restauration de phare",
    path: "/services/restauration-de-phare",
  },
  { slug: "dsp", label: "DSP", path: "/services/dsp" },
  { slug: "vitres-teintees", label: "Vitres teintées", path: "/services/vitres-teintees" },
  { slug: "traitement-ozone", label: "Traitement ozone", path: "/services/traitement-ozone" },
] as const;

export function serviceFromPath(path: string) {
  return TRACKED_SERVICES.find(
    (service) => path === service.path || path.startsWith(`${service.path}/`)
  );
}
