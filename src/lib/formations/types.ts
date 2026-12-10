export type SignupStatus = "pending" | "paid" | "refunded";

export type FormationSignup = {
  id: string;
  accountId: string;
  name: string;
  email: string;
  status: SignupStatus;
  reference: string;
  createdAt: string;
};

export type Formation = {
  id: string;
  slug: string;
  title: string;
  titleEn: string;
  summary: string;
  summaryEn: string;
  /** 0 = gratuit. */
  price: number;
  place: string;
  hours: string;
  hoursEn?: string;
  image: string;
  /** Critères pour s'inscrire. Vide = aucun. */
  requirements: string[];
  /** Ce que la formation apporte. Vide = rien à lister. */
  benefits: string[];
  /** Ce que la personne repart avec. Vide = rien. */
  receives: string[];
  published: boolean;
  /** YYYY-MM-DD. Une formation = une seule date, sur 1, 2 ou 3 jours. */
  date: string;
  endDate: string;
  /** 0 = pas de minimum. */
  minParticipants: number;
  /** null = pas de maximum. */
  capacity: number | null;
  signups: FormationSignup[];
};

export type PublicFormation = {
  id: string;
  slug: string;
  title: string;
  titleEn: string;
  summary: string;
  summaryEn: string;
  price: number;
  place: string;
  hours: string;
  hoursEn: string;
  image: string;
  requirements: string[];
  benefits: string[];
  receives: string[];
  date: string;
  endDate: string;
  dayCount: number;
  minParticipants: number;
  capacity: number | null;
  paidCount: number;
  pendingCount: number;
  spotsLeft: number | null;
  mine: FormationSignup | null;
};

export type FormationInput = {
  title: string;
  titleEn?: string;
  summary?: string;
  summaryEn?: string;
  price?: number;
  place?: string;
  hours?: string;
  hoursEn?: string;
  requirements?: string[];
  benefits?: string[];
  receives?: string[];
  published?: boolean;
  date?: string;
  endDate?: string;
  minParticipants?: number;
  capacity?: number | null;
};
