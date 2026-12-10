export type CareerJob = {
  id: string;
  title: string;
  titleEn: string;
  type: string;
  typeEn: string;
  domain: string;
  domainEn: string;
  place: string;
  summary: string;
  summaryEn: string;
  benefits: string[];
  benefitsEn: string[];
  requirements: string[];
  requirementsEn: string[];
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CareerJobInput = {
  title: string;
  titleEn?: string;
  type?: string;
  typeEn?: string;
  domain?: string;
  domainEn?: string;
  place?: string;
  summary?: string;
  summaryEn?: string;
  benefits?: string[];
  benefitsEn?: string[];
  requirements?: string[];
  requirementsEn?: string[];
  published?: boolean;
};

export type CareerGender = "homme" | "femme" | "autre" | "non-precise";

export type CareerWorkEntry = {
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  ongoing: boolean;
  details: string;
};

export type CareerEducationEntry = {
  school: string;
  program: string;
  startDate: string;
  endDate: string;
  ongoing: boolean;
  details: string;
};

export type CareerApplication = {
  id: string;
  jobId: string;
  jobTitle: string;
  accountId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  gender: CareerGender;
  workExperience: CareerWorkEntry[];
  educationEntries: CareerEducationEntry[];
  /** @deprecated legacy free-text, kept for older rows */
  experience?: string;
  education?: string;
  message: string;
  additionalInfo: string;
  authorizedCanada: boolean;
  hasLicense: boolean;
  cvUrl: string;
  cvName: string;
  coverLetterUrl: string;
  coverLetterName: string;
  createdAt: string;
  read: boolean;
};
