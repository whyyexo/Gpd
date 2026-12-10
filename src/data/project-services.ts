export const PROJECT_SERVICES = [
  "Pellicule Pare-Pierre PPF",
  "Nano-Céramique",
  "Correction de Peinture",
  'Nettoyage "Detailing"',
  "Restauration de Phare",
  "DSP",
  "Vitre Teintée",
  "Traitement D'Ozone",
] as const;

export type ProjectService = (typeof PROJECT_SERVICES)[number];

/** Anciens libellés → noms actuels (projets / clients déjà enregistrés). */
export const SERVICE_ALIASES: Record<string, ProjectService> = {
  Polissage: "Correction de Peinture",
  "Nano Céramique": "Nano-Céramique",
  "Vitres Teintées": "Vitre Teintée",
  "Pellicule Pare-Pierre": "Pellicule Pare-Pierre PPF",
};

export const SERVICE_NOTES: Record<ProjectService, string> = {
  "Pellicule Pare-Pierre PPF":
    "Film transparent sur les zones exposées, contre les impacts, les éclats et l’usure.",
  "Nano-Céramique":
    "Couche de protection hydrophobe qui garde le lustre et simplifie l’entretien.",
  "Correction de Peinture":
    "Correction de la peinture pour retirer les micro-rayures et retrouver une brillance nette.",
  'Nettoyage "Detailing"':
    "Nettoyage intérieur et extérieur soigné pour un véhicule propre, net et prêt à briller.",
  "Restauration de Phare":
    "Polissage et remise à neuf des phares pour retrouver clarté et sécurité de nuit.",
  DSP: "Débosselage sans peinture (DSP) : un moyen économique et efficace de retirer les bosses tout en préservant la peinture d’origine de votre voiture.",
  "Vitre Teintée":
    "Teinte posée pour le confort thermique, la discrétion et la protection UV.",
  "Traitement D'Ozone":
    "Assainissement à l’ozone pour éliminer odeurs, bactéries et contaminants de l’habitacle.",
};

export function normalizeServiceName(value: string): ProjectService | null {
  const direct = PROJECT_SERVICES.find((service) => service === value);
  if (direct) return direct;
  return SERVICE_ALIASES[value] ?? null;
}
