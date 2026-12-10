export type PreferredContact = "telephone" | "courriel" | "texto";

/** État du suivi client (pipeline soumission → projet). */
export type ClientStatus =
  | "nouveau"
  | "contacte"
  | "en_relance"
  | "plusieurs_relances"
  | "a_pousser"
  | "en_cours"
  | "fait"
  | "perdu";

export const CLIENT_STATUSES: Array<{
  id: ClientStatus;
  label: string;
  tone: "neutral" | "blue" | "amber" | "orange" | "green" | "red";
}> = [
  { id: "nouveau", label: "Nouveau", tone: "neutral" },
  { id: "contacte", label: "Contacté", tone: "blue" },
  { id: "en_relance", label: "En relance", tone: "amber" },
  { id: "plusieurs_relances", label: "Plusieurs relances", tone: "orange" },
  { id: "a_pousser", label: "À pousser", tone: "orange" },
  { id: "en_cours", label: "En cours", tone: "blue" },
  { id: "fait", label: "Fait", tone: "green" },
  { id: "perdu", label: "Perdu", tone: "red" },
];

export type ClientVehicle = {
  year: string;
  brand: string;
  model: string;
};

export type ClientMessage = {
  id: string;
  createdAt: string;
  text: string;
  preferredContact: PreferredContact;
  vehicle: ClientVehicle;
  services: string[];
  photos: string[];
};

/** Note interne admin (invisible au client). */
export type ClientNote = {
  id: string;
  createdAt: string;
  text: string;
};

export type Client = {
  id: string;
  name: string;
  email: string;
  phone: string;
  preferredContact: PreferredContact;
  accountId: string | null;
  /** État de suivi commercial / projet. */
  status: ClientStatus;
  createdAt: string;
  updatedAt: string;
  messages: ClientMessage[];
  notes: ClientNote[];
};

export type ClientInput = {
  name: string;
  email: string;
  phone: string;
  preferredContact: PreferredContact;
  message: string;
  year: string;
  brand: string;
  model: string;
  services?: string[];
  accountId?: string | null;
  photos?: File[];
};
