export type PpfPackage = {
  id: string;
  name: string;
  short: string;
  description: string;
  coverage: string[];
  basePrice: number;
  imageUrl: string;
};

export const PPF_PACKAGES: PpfPackage[] = [
  {
    id: "argent",
    name: "Forfait Argent",
    short: "Argent",
    description: "Protection essentielle des zones les plus exposées.",
    coverage: [
      'Bande 24" Capot',
      "Coin d'ailes",
      "Miroirs",
      "Phares avant",
    ],
    basePrice: 1099.99,
    imageUrl: "/ppf/ppf-argent.jpg",
  },
  {
    id: "platine",
    name: "Forfait Platine",
    short: "Platine",
    description: "Avant complet protégé pour la route et l'autoroute.",
    coverage: [
      "Capot complet",
      "Pare-chocs",
      "Ailes",
      "Miroirs",
      "Phares avant",
    ],
    basePrice: 1799.99,
    imageUrl: "/ppf/ppf-platine.jpg",
  },
  {
    id: "track-pack",
    name: "Forfait Track Pack",
    short: "Track Pack",
    description: "Avant complet plus zones latérales à fort risque.",
    coverage: [
      "Capot complet",
      "Pare-chocs",
      "Ailes",
      "Miroirs",
      "Phares avant",
      "Piliers A",
      "Bas de portes",
      "Rockers",
      "Ailes arrières partielles",
    ],
    basePrice: 2499.99,
    imageUrl: "/ppf/ppf-track-pack.jpg",
  },
  {
    id: "complet",
    name: "Forfait Complet",
    short: "Complet",
    description:
      "L'ensemble des surfaces peintes sont protégées. Pièces noires lustrées, carbon ou autres finis : frais supplémentaires possibles.",
    coverage: ["L'ensemble des surfaces peintes sont protégées"],
    basePrice: 5499.99,
    imageUrl: "/ppf/ppf-complet.jpg",
  },
];

export function estimatePpfPrice(pkg: PpfPackage | undefined) {
  if (!pkg) return null;
  return pkg.basePrice;
}

export function formatCad(amount: number) {
  return new Intl.NumberFormat("fr-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
