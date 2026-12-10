const EVENT_LABELS: Record<string, string> = {
  page_view: "Pages vues",
  click: "Clics",
  identify: "Identifications",
  account_created: "Comptes créés",
  login_attempt: "Tentatives de connexion",
  login_success: "Connexions réussies",
  login_failure: "Connexions échouées",
  signup_attempt: "Tentatives d’inscription",
  soumission_submit: "Soumissions envoyées",
  soumission_form_view: "Page soumission vue",
  contact_submit: "Messages contact",
  contact_form_view: "Page contact vue",
  contact_message: "Messages contact",
  formation_signup: "Inscriptions formation",
  event_signup: "Inscriptions événement",
  campaign_land: "Arrivée campagne",
  custom: "Événements",
};

export function eventLabel(name: string) {
  return EVENT_LABELS[name] || name.replace(/[._]/g, " ");
}

export const COVERAGE_ITEMS = [
  {
    id: "page_view",
    label: "Pages vues",
    detail: "Chaque navigation sur le site",
  },
  {
    id: "sessions",
    label: "Sessions & visiteurs",
    detail: "Identifiants anonymes de session",
  },
  {
    id: "utm",
    label: "Sources & campagnes",
    detail: "UTM, referrer, page d’atterrissage",
  },
  {
    id: "device",
    label: "Appareil & écran",
    detail: "Mobile/desktop, viewport, langue, fuseau",
  },
  {
    id: "soumission_submit",
    label: "Soumissions",
    detail: "Envois du formulaire de soumission",
  },
  {
    id: "contact_submit",
    label: "Contact",
    detail: "Envois du formulaire contact",
  },
  {
    id: "account",
    label: "Comptes",
    detail: "Création et connexions",
  },
  {
    id: "formation_signup",
    label: "Formations",
    detail: "Inscriptions aux formations",
  },
  {
    id: "event_signup",
    label: "Événements",
    detail: "Inscriptions aux événements",
  },
  {
    id: "funnel",
    label: "Parcours",
    detail: "Funnel accueil → contenu → contact → soumission",
  },
] as const;
