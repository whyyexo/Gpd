export type MenuShowcaseItem = {
  id: string;
  title: string;
  titleEn?: string;
  subtitle?: string;
  subtitleEn?: string;
  href: string;
  image: string;
};

export type MenuShowcaseStage = {
  id: string;
  title: string;
  titleEn?: string;
  viewAllHref: string;
  /** CTA contextuel, ex. "See our work" — omis si hideCta */
  ctaLabel: string;
  ctaLabelEn?: string;
  emptyLabelEn?: string;
  hideCta?: boolean;
  emptyLabel?: string;
  items: MenuShowcaseItem[];
};

/** Sections carousel du menu (hors promotions — gérées à part). */
export const MENU_SHOWCASE_STAGES: MenuShowcaseStage[] = [
  {
    id: "realisations",
    title: "Nos réalisations",
    titleEn: "Our work",
    viewAllHref: "/projets",
    ctaLabel: "Voir nos projets",
    ctaLabelEn: "See our work",
    emptyLabel: "Pas de réalisations",
    emptyLabelEn: "No projects",
    items: [],
  },
  {
    id: "events",
    title: "Événements",
    titleEn: "Events",
    viewAllHref: "/events",
    ctaLabel: "Tous les événements",
    ctaLabelEn: "All our events",
    emptyLabel: "Pas d'événements",
    emptyLabelEn: "No events",
    items: [],
  },
  {
    id: "formations",
    title: "Formations",
    titleEn: "Training",
    viewAllHref: "/formations",
    ctaLabel: "Toutes les formations",
    ctaLabelEn: "All training",
    emptyLabel: "Pas de formations",
    emptyLabelEn: "No training",
    items: [],
  },
];
