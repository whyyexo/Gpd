export type ContactTopic =
  | "general"
  | "soumission"
  | "formations"
  | "evenement"
  | "partenariat"
  | "autre";

export type ContactMessage = {
  id: string;
  createdAt: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  topic: ContactTopic;
  message: string;
  read: boolean;
  source?: string;
};

/** Topics sélectionnables dans le formulaire (soumission reste un id legacy en store). */
export const CONTACT_TOPICS: Array<{ id: ContactTopic; label: string; labelEn: string }> = [
  { id: "general", label: "Question générale", labelEn: "General question" },
  { id: "formations", label: "Formations", labelEn: "Training" },
  { id: "evenement", label: "Proposer un événement", labelEn: "Propose an event" },
  { id: "partenariat", label: "Partenariat", labelEn: "Partnership" },
  { id: "autre", label: "Autre", labelEn: "Something else" },
];
