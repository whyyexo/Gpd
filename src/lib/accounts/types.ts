export type AccountForfait = {
  id: string;
  name: string;
  note: string;
  purchasedAt: string;
};

export type AccountEvent = {
  id: string;
  at: string;
  type: "signup" | "login" | "formation" | "event" | "forfait";
  label: string;
};

export type AccountProfile = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  forfaits: AccountForfait[];
  events: AccountEvent[];
};

export type PublicAccount = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  forfaits: AccountForfait[];
  events: AccountEvent[];
};
