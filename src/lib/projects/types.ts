export type ProjectPhoto = {
  id: string;
  src: string;
  alt: string;
  /** `process` = pendant le travail, `result` = résultat final */
  kind?: "process" | "result";
};

export type CarProject = {
  id: string;
  slug: string;
  /** Nom affiché, ex. « Porsche 911 GT3 RS » */
  model: string;
  brand: string;
  year: string;
  summary: string;
  services: string[];
  /** Travaux hors liste des services, saisis à la main. */
  extras: string[];
  /** Photo des cartes et de la grille. */
  cover: string;
  /** Image large du haut de la fiche. Résolution différente de la vignette. */
  banner: string;
  photos: ProjectPhoto[];
  published: boolean;
  createdAt: string;
};

export type ProjectInput = {
  model: string;
  brand?: string;
  year?: string;
  summary?: string;
  services?: string[];
  extras?: string[];
  published?: boolean;
  /** Numéro choisi à la main. Vide = numéro aléatoire à 4 chiffres. */
  publicId?: string;
};
