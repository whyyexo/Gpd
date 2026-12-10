export type SignupStatus = "pending" | "paid" | "refunded";

export type EventSignup = {
  id: string;
  accountId: string;
  name: string;
  email: string;
  status: SignupStatus;
  reference: string;
  createdAt: string;
};

export type EventSession = {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  endDate: string;
  /** 0 = pas de minimum. */
  minParticipants: number;
  /** null = pas de maximum. */
  capacity: number | null;
  signups: EventSignup[];
};

export type SiteEvent = {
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
  requirements: string[];
  benefits: string[];
  receives: string[];
  published: boolean;
  sessions: EventSession[];
};

export type PublicEventSession = {
  id: string;
  date: string;
  endDate: string;
  minParticipants: number;
  capacity: number | null;
  paidCount: number;
  pendingCount: number;
  spotsLeft: number | null;
  mine: EventSignup | null;
};

export type EventInput = {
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
};

export type EventSessionInput = {
  date: string;
  endDate?: string;
  minParticipants?: number;
  capacity?: number | null;
};
