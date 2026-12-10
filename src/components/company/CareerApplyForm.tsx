"use client";

import { BubbleButton } from "@/components/ui/BubbleButton";
import type {
  CareerEducationEntry,
  CareerGender,
  CareerWorkEntry,
} from "@/lib/careers/types";
import { track } from "@/lib/helios/track";
import Link from "next/link";
import {
  FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

const fieldClass =
  "flex h-11 w-full border-0 border-b border-black/15 bg-transparent px-0 text-[15px] text-[#141414] outline-none transition-colors placeholder:text-[#8A857C] focus-visible:border-black/45";

const selectClass = `${fieldClass} appearance-none`;

const textareaClass =
  "min-h-[96px] w-full resize-y border-0 border-b border-black/15 bg-transparent px-0 py-2 text-[15px] text-[#141414] outline-none transition-colors placeholder:text-[#8A857C] focus-visible:border-black/45";

const fileClass =
  "block w-full text-[13px] text-black/70 file:mr-3 file:rounded-full file:border-0 file:bg-black file:px-4 file:py-2 file:text-[12px] file:font-medium file:text-white";

type AccountBits = { id: string; name: string; email: string };

type DraftPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  gender: CareerGender | "";
  workExperience: CareerWorkEntry[];
  educationEntries: CareerEducationEntry[];
  message: string;
  additionalInfo: string;
  authorizedCanada: boolean | null;
  hasLicense: boolean | null;
};

const emptyWork = (): CareerWorkEntry => ({
  title: "",
  company: "",
  startDate: "",
  endDate: "",
  ongoing: false,
  details: "",
});

const emptyEducation = (): CareerEducationEntry => ({
  school: "",
  program: "",
  startDate: "",
  endDate: "",
  ongoing: false,
  details: "",
});

function draftKey(jobId: string) {
  return `pd_career_draft_${jobId}`;
}

function Field({
  htmlFor,
  label,
  required,
  children,
  className,
}: {
  htmlFor: string;
  label: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex w-full flex-col gap-1.5 ${className || ""}`}>
      <label htmlFor={htmlFor} className="text-[12px] font-medium leading-none text-[#6f6c66]">
        {label}
        {required ? (
          <span className="ml-0.5 text-[#C1443A]" aria-hidden>
            *
          </span>
        ) : null}
      </label>
      <div className="w-full">{children}</div>
    </div>
  );
}

function Section({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="py-10 first:pt-2">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-[1.2rem] font-semibold tracking-[-0.03em]">{title}</h3>
          {description ? (
            <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-black/45">
              {description}
            </p>
          ) : null}
        </div>
        {action}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function DateRangeFields({
  idPrefix,
  startDate,
  endDate,
  ongoing,
  onStart,
  onEnd,
  onOngoing,
  en,
}: {
  idPrefix: string;
  startDate: string;
  endDate: string;
  ongoing: boolean;
  onStart: (value: string) => void;
  onEnd: (value: string) => void;
  onOngoing: (value: boolean) => void;
  en: boolean;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 sm:col-span-2">
      <Field htmlFor={`${idPrefix}-start`} label={en ? "Start date" : "Date de début"}>
        <input
          id={`${idPrefix}-start`}
          type="date"
          className={fieldClass}
          value={startDate}
          onChange={(e) => onStart(e.target.value)}
        />
      </Field>
      <Field htmlFor={`${idPrefix}-end`} label={en ? "End date" : "Date de fin"}>
        <input
          id={`${idPrefix}-end`}
          type="date"
          className={fieldClass}
          value={ongoing ? "" : endDate}
          onChange={(e) => onEnd(e.target.value)}
          disabled={ongoing}
        />
      </Field>
      <label className="inline-flex items-center gap-2 text-[13px] text-black/65 sm:col-span-2">
        <input
          type="checkbox"
          checked={ongoing}
          onChange={(e) => onOngoing(e.target.checked)}
          className="size-4 rounded border-black/20"
        />
        {en ? "Currently ongoing" : "En cours actuellement"}
      </label>
    </div>
  );
}

export function CareerApplyForm({
  jobId,
  jobTitle,
  locale,
}: {
  jobId: string;
  jobTitle: string;
  locale: "fr" | "en";
}) {
  const en = locale === "en";
  const baseId = useId();
  const returnTo = useMemo(
    () => `/company/careers/${jobId}#candidature`,
    [jobId],
  );
  const loginHref = `/login?next=${encodeURIComponent(returnTo)}`;
  const signupHref = `/login?mode=signup&next=${encodeURIComponent(returnTo)}`;

  const [account, setAccount] = useState<AccountBits | null>(null);
  const [accountReady, setAccountReady] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [gender, setGender] = useState<CareerGender | "">("");
  const [workExperience, setWorkExperience] = useState<CareerWorkEntry[]>([]);
  const [educationEntries, setEducationEntries] = useState<CareerEducationEntry[]>([]);
  const [message, setMessage] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [authorizedCanada, setAuthorizedCanada] = useState<boolean | null>(null);
  const [hasLicense, setHasLicense] = useState<boolean | null>(null);
  const [cv, setCv] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [openedAt, setOpenedAt] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [authGate, setAuthGate] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);

  function showFeedback(message: string, needAuth = false) {
    setError(message);
    if (needAuth) setAuthGate(true);
    window.requestAnimationFrame(() => {
      feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  function saveDraft() {
    if (typeof window === "undefined") return;
    const payload: DraftPayload = {
      firstName,
      lastName,
      email,
      phone,
      city,
      gender,
      workExperience,
      educationEntries,
      message,
      additionalInfo,
      authorizedCanada,
      hasLicense,
    };
    try {
      localStorage.setItem(draftKey(jobId), JSON.stringify(payload));
    } catch {
      /* ignore quota */
    }
  }

  useEffect(() => {
    setOpenedAt(Date.now());
    track("contact_form_view", { source: "careers-apply", jobId });

    try {
      const raw = localStorage.getItem(draftKey(jobId));
      if (raw) {
        const draft = JSON.parse(raw) as DraftPayload;
        setFirstName(draft.firstName || "");
        setLastName(draft.lastName || "");
        setEmail(draft.email || "");
        setPhone(draft.phone || "");
        setCity(draft.city || "");
        setGender(draft.gender || "");
        setWorkExperience(Array.isArray(draft.workExperience) ? draft.workExperience : []);
        setEducationEntries(
          Array.isArray(draft.educationEntries) ? draft.educationEntries : [],
        );
        setMessage(draft.message || "");
        setAdditionalInfo(draft.additionalInfo || "");
        setAuthorizedCanada(
          typeof draft.authorizedCanada === "boolean" ? draft.authorizedCanada : null,
        );
        setHasLicense(typeof draft.hasLicense === "boolean" ? draft.hasLicense : null);
        setDraftRestored(true);
      }
    } catch {
      /* ignore */
    }

    let cancelled = false;

    async function refreshAccount() {
      try {
        const response = await fetch("/api/account", { cache: "no-store" });
        const data = (await response.json()) as { account?: AccountBits | null };
        if (cancelled) return;
        setAccountReady(true);
        if (data.account) {
          setAccount(data.account);
          setAuthGate(false);
          setEmail((prev) => prev || data.account!.email);
          if (data.account.name) {
            const parts = data.account.name.trim().split(/\s+/);
            if (parts[0]) setFirstName((prev) => prev || parts[0]);
            if (parts.length > 1) {
              setLastName((prev) => prev || parts.slice(1).join(" "));
            }
          }
        } else {
          setAccount(null);
        }
      } catch {
        if (!cancelled) setAccountReady(true);
      }
    }

    void refreshAccount();
    function onFocus() {
      void refreshAccount();
    }
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, [jobId]);

  useEffect(() => {
    if (!accountReady) return;
    const timer = window.setTimeout(() => saveDraft(), 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    accountReady,
    firstName,
    lastName,
    email,
    phone,
    city,
    gender,
    workExperience,
    educationEntries,
    message,
    additionalInfo,
    authorizedCanada,
    hasLicense,
    jobId,
  ]);

  function updateWork(index: number, patch: Partial<CareerWorkEntry>) {
    setWorkExperience((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  }

  function updateEducation(index: number, patch: Partial<CareerEducationEntry>) {
    setEducationEntries((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  }

  function goAuth(mode: "login" | "signup") {
    saveDraft();
    try {
      sessionStorage.setItem("pd_auth_next", returnTo);
      localStorage.setItem("pd_auth_next", returnTo);
    } catch {
      /* ignore */
    }
    window.location.href = mode === "signup" ? signupHref : loginHref;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (honeypot.trim() || sending || done) return;

    if (!firstName.trim() || !lastName.trim()) {
      showFeedback(en ? "Add your first and last name." : "Ajoutez votre prénom et votre nom.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showFeedback(en ? "Enter a valid email." : "Entrez un courriel valide.");
      return;
    }
    if (phone.trim().length < 7) {
      showFeedback(en ? "Enter a phone number." : "Indiquez un numéro de téléphone.");
      return;
    }
    if (!city.trim()) {
      showFeedback(en ? "Add your city / residence." : "Indiquez votre lieu de résidence.");
      return;
    }
    if (!gender) {
      showFeedback(en ? "Select a gender option." : "Sélectionnez une option pour le sexe.");
      return;
    }
    if (authorizedCanada !== true) {
      showFeedback(
        en
          ? "You must be legally authorized to work in Canada."
          : "Vous devez être légalement autorisé(e) à travailler au Canada.",
      );
      return;
    }
    if (hasLicense === null) {
      showFeedback(
        en
          ? "Indicate if you have a valid driver’s license."
          : "Indiquez si vous avez un permis valide.",
      );
      return;
    }
    if (!cv) {
      showFeedback(
        en
          ? "Attach your CV (PDF, DOC, or DOCX) before sending."
          : "Joins ton CV (PDF, DOC ou DOCX) avant d’envoyer.",
      );
      return;
    }

    if (!account) {
      saveDraft();
      showFeedback(
        en
          ? "Create an account or sign in to send your application. Your answers are saved."
          : "Crée un compte ou connecte-toi pour envoyer. Tes réponses sont sauvegardées.",
        true,
      );
      return;
    }

    setError(null);
    setSending(true);
    try {
      const body = new FormData();
      body.set("jobId", jobId);
      body.set("firstName", firstName.trim());
      body.set("lastName", lastName.trim());
      body.set("email", email.trim().toLowerCase());
      body.set("phone", phone.trim());
      body.set("city", city.trim());
      body.set("gender", gender);
      body.set("workExperience", JSON.stringify(workExperience));
      body.set("educationEntries", JSON.stringify(educationEntries));
      body.set("message", message.trim());
      body.set("additionalInfo", additionalInfo.trim());
      body.set("authorizedCanada", "true");
      body.set("hasLicense", hasLicense ? "true" : "false");
      body.set("honeypot", honeypot);
      body.set("openedAt", String(openedAt));
      body.set("cv", cv);
      if (coverLetter) body.set("coverLetter", coverLetter);

      const response = await fetch("/api/careers/apply", {
        method: "POST",
        body,
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        ok?: boolean;
      } | null;
      if (response.status === 401) {
        saveDraft();
        setAccount(null);
        showFeedback(
          en
            ? "Create an account or sign in to send your application."
            : "Crée un compte ou connecte-toi pour envoyer ta candidature.",
          true,
        );
        return;
      }
      if (!response.ok) {
        showFeedback(data?.error || (en ? "Could not send." : "Envoi impossible."));
        return;
      }
      try {
        localStorage.removeItem(draftKey(jobId));
      } catch {
        /* ignore */
      }
      setDone(true);
      track("contact_submit", { source: "careers-apply", jobId });
    } catch {
      showFeedback(en ? "Could not send." : "Envoi impossible.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="py-10 text-center">
        <p className="text-[1.35rem] font-semibold tracking-[-0.03em]">
          {en ? "Application sent." : "Candidature envoyée."}
        </p>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-black/55">
          {en
            ? `Thanks — we received your application for ${jobTitle}. We’ll get back to you soon.`
            : `Merci — on a bien reçu ta candidature pour « ${jobTitle} ». On te recontacte bientôt.`}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="relative w-full" noValidate>
      <div className="mb-2">
        <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.035em]">
          {en ? "Application form" : "Formulaire de candidature"}
        </h2>
        <p className="mt-2 text-[14px] text-black/45">{jobTitle}</p>
        {draftRestored ? (
          <p className="mt-2 text-[13px] text-black/45">
            {en
              ? "Your previous answers were restored."
              : "Tes réponses précédentes ont été restaurées."}
          </p>
        ) : null}
        {accountReady && account ? (
          <p className="mt-2 text-[13px] text-black/45">
            {en ? "Signed in as" : "Connecté :"} {account.email}
          </p>
        ) : accountReady ? (
          <p className="mt-2 text-[13px] text-black/45">
            {en
              ? "You can fill the form now — an account is required to send."
              : "Tu peux remplir le formulaire maintenant — un compte est requis pour envoyer."}
          </p>
        ) : null}
      </div>

      <Section
        title={en ? "Personal details" : "Détails personnels"}
        description={
          en
            ? "Tell us who you are and how to reach you."
            : "Dis-nous qui tu es et comment te rejoindre."
        }
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field htmlFor={`${baseId}-first`} label={en ? "First name" : "Prénom"} required>
            <input
              id={`${baseId}-first`}
              className={fieldClass}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoComplete="given-name"
              required
            />
          </Field>
          <Field htmlFor={`${baseId}-last`} label={en ? "Last name" : "Nom"} required>
            <input
              id={`${baseId}-last`}
              className={fieldClass}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              autoComplete="family-name"
              required
            />
          </Field>
          <Field htmlFor={`${baseId}-email`} label={en ? "Email" : "Courriel"} required>
            <input
              id={`${baseId}-email`}
              type="email"
              className={fieldClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </Field>
          <Field htmlFor={`${baseId}-phone`} label={en ? "Phone" : "Téléphone"} required>
            <input
              id={`${baseId}-phone`}
              type="tel"
              className={fieldClass}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              required
            />
          </Field>
          <Field
            htmlFor={`${baseId}-city`}
            label={en ? "City / residence" : "Lieu de résidence"}
            required
          >
            <input
              id={`${baseId}-city`}
              className={fieldClass}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              autoComplete="address-level2"
              required
            />
          </Field>
          <Field htmlFor={`${baseId}-gender`} label={en ? "Gender" : "Sexe"} required>
            <select
              id={`${baseId}-gender`}
              className={selectClass}
              value={gender}
              onChange={(e) => setGender(e.target.value as CareerGender | "")}
              required
            >
              <option value="">{en ? "Select…" : "Sélectionner…"}</option>
              <option value="homme">{en ? "Man" : "Homme"}</option>
              <option value="femme">{en ? "Woman" : "Femme"}</option>
              <option value="autre">{en ? "Other" : "Autre"}</option>
              <option value="non-precise">
                {en ? "Prefer not to say" : "Préfère ne pas préciser"}
              </option>
            </select>
          </Field>
        </div>
      </Section>

      <Section
        title={en ? "Work experience" : "Expérience de travail"}
        description={
          en
            ? "Add each role with dates and details."
            : "Ajoute chaque poste avec les dates et les détails."
        }
        action={
          <button
            type="button"
            onClick={() => setWorkExperience((prev) => [...prev, emptyWork()])}
            className="inline-flex h-9 items-center rounded-full border border-black/12 px-4 text-[12px] font-medium transition-colors hover:bg-black/[0.04]"
          >
            {en ? "+ Add experience" : "+ Ajouter une expérience"}
          </button>
        }
      >
        {workExperience.length === 0 ? (
          <p className="text-[14px] text-black/40">
            {en
              ? "No experience added yet."
              : "Aucune expérience ajoutée pour le moment."}
          </p>
        ) : (
          <div className="space-y-10">
            {workExperience.map((row, index) => (
              <div key={`${baseId}-work-${index}`} className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[13px] font-semibold text-black/50">
                    {en ? `Experience ${index + 1}` : `Expérience ${index + 1}`}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setWorkExperience((prev) => prev.filter((_, i) => i !== index))
                    }
                    className="text-[12px] font-medium text-black/40 transition-colors hover:text-black"
                  >
                    {en ? "Remove" : "Retirer"}
                  </button>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    htmlFor={`${baseId}-work-title-${index}`}
                    label={en ? "Job title" : "Poste"}
                  >
                    <input
                      id={`${baseId}-work-title-${index}`}
                      className={fieldClass}
                      value={row.title}
                      onChange={(e) => updateWork(index, { title: e.target.value })}
                    />
                  </Field>
                  <Field
                    htmlFor={`${baseId}-work-company-${index}`}
                    label={en ? "Company" : "Entreprise"}
                  >
                    <input
                      id={`${baseId}-work-company-${index}`}
                      className={fieldClass}
                      value={row.company}
                      onChange={(e) => updateWork(index, { company: e.target.value })}
                    />
                  </Field>
                  <DateRangeFields
                    idPrefix={`${baseId}-work-${index}`}
                    startDate={row.startDate}
                    endDate={row.endDate}
                    ongoing={row.ongoing}
                    onStart={(value) => updateWork(index, { startDate: value })}
                    onEnd={(value) => updateWork(index, { endDate: value, ongoing: false })}
                    onOngoing={(value) =>
                      updateWork(index, {
                        ongoing: value,
                        endDate: value ? "" : row.endDate,
                      })
                    }
                    en={en}
                  />
                  <Field
                    htmlFor={`${baseId}-work-details-${index}`}
                    label={en ? "Details" : "Détails"}
                    className="sm:col-span-2"
                  >
                    <textarea
                      id={`${baseId}-work-details-${index}`}
                      className={textareaClass}
                      value={row.details}
                      onChange={(e) => updateWork(index, { details: e.target.value })}
                      rows={3}
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section
        title={en ? "Education & training" : "Éducation et formations"}
        description={
          en
            ? "Add schools, programs, certifications with dates."
            : "Ajoute écoles, programmes, certifications avec dates."
        }
        action={
          <button
            type="button"
            onClick={() => setEducationEntries((prev) => [...prev, emptyEducation()])}
            className="inline-flex h-9 items-center rounded-full border border-black/12 px-4 text-[12px] font-medium transition-colors hover:bg-black/[0.04]"
          >
            {en ? "+ Add education" : "+ Ajouter une formation"}
          </button>
        }
      >
        {educationEntries.length === 0 ? (
          <p className="text-[14px] text-black/40">
            {en
              ? "No education added yet."
              : "Aucune formation ajoutée pour le moment."}
          </p>
        ) : (
          <div className="space-y-10">
            {educationEntries.map((row, index) => (
              <div key={`${baseId}-edu-${index}`} className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[13px] font-semibold text-black/50">
                    {en ? `Education ${index + 1}` : `Formation ${index + 1}`}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setEducationEntries((prev) => prev.filter((_, i) => i !== index))
                    }
                    className="text-[12px] font-medium text-black/40 transition-colors hover:text-black"
                  >
                    {en ? "Remove" : "Retirer"}
                  </button>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    htmlFor={`${baseId}-edu-school-${index}`}
                    label={en ? "School / institution" : "École / institution"}
                  >
                    <input
                      id={`${baseId}-edu-school-${index}`}
                      className={fieldClass}
                      value={row.school}
                      onChange={(e) => updateEducation(index, { school: e.target.value })}
                    />
                  </Field>
                  <Field
                    htmlFor={`${baseId}-edu-program-${index}`}
                    label={en ? "Program / diploma" : "Programme / diplôme"}
                  >
                    <input
                      id={`${baseId}-edu-program-${index}`}
                      className={fieldClass}
                      value={row.program}
                      onChange={(e) => updateEducation(index, { program: e.target.value })}
                    />
                  </Field>
                  <DateRangeFields
                    idPrefix={`${baseId}-edu-${index}`}
                    startDate={row.startDate}
                    endDate={row.endDate}
                    ongoing={row.ongoing}
                    onStart={(value) => updateEducation(index, { startDate: value })}
                    onEnd={(value) =>
                      updateEducation(index, { endDate: value, ongoing: false })
                    }
                    onOngoing={(value) =>
                      updateEducation(index, {
                        ongoing: value,
                        endDate: value ? "" : row.endDate,
                      })
                    }
                    en={en}
                  />
                  <Field
                    htmlFor={`${baseId}-edu-details-${index}`}
                    label={en ? "Details" : "Détails"}
                    className="sm:col-span-2"
                  >
                    <textarea
                      id={`${baseId}-edu-details-${index}`}
                      className={textareaClass}
                      value={row.details}
                      onChange={(e) => updateEducation(index, { details: e.target.value })}
                      rows={3}
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section
        title={en ? "Documents" : "Documents"}
        description={
          en
            ? "CV required. Cover letter optional. Files must be re-attached after sign-in."
            : "CV obligatoire. Lettre optionnelle. Les fichiers doivent être rejoints après connexion."
        }
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <Field htmlFor={`${baseId}-cv`} label={en ? "CV" : "CV"} required>
            <input
              id={`${baseId}-cv`}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className={fileClass}
              onChange={(e) => setCv(e.target.files?.[0] ?? null)}
              required
            />
          </Field>
          <Field
            htmlFor={`${baseId}-cover`}
            label={en ? "Cover letter (optional)" : "Lettre de motivation (optionnel)"}
          >
            <input
              id={`${baseId}-cover`}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className={fileClass}
              onChange={(e) => setCoverLetter(e.target.files?.[0] ?? null)}
            />
          </Field>
        </div>
      </Section>

      <Section title={en ? "Message to recruiting" : "Message à l’équipe de recrutement"}>
        <Field htmlFor={`${baseId}-message`} label={en ? "Your message" : "Ton message"}>
          <textarea
            id={`${baseId}-message`}
            className={textareaClass}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
          />
        </Field>
      </Section>

      <Section title={en ? "Additional information" : "Informations supplémentaires"}>
        <Field
          htmlFor={`${baseId}-extra`}
          label={en ? "Anything else we should know" : "Autre chose à savoir"}
        >
          <textarea
            id={`${baseId}-extra`}
            className={textareaClass}
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            rows={3}
          />
        </Field>
      </Section>

      <Section title={en ? "Eligibility" : "Admissibilité"}>
        <div className="space-y-6">
          <fieldset>
            <legend className="text-[12px] font-medium text-[#6f6c66]">
              {en
                ? "Legally authorized to work in Canada?"
                : "Légalement autorisé(e) à travailler au Canada ?"}{" "}
              <span className="text-[#C1443A]" aria-hidden>
                *
              </span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 text-[14px] text-black/70">
                <input
                  type="radio"
                  name="authorizedCanada"
                  checked={authorizedCanada === true}
                  onChange={() => setAuthorizedCanada(true)}
                  className="size-4 border-black/20"
                />
                {en ? "Yes" : "Oui"}
              </label>
              <label className="inline-flex items-center gap-2 text-[14px] text-black/70">
                <input
                  type="radio"
                  name="authorizedCanada"
                  checked={authorizedCanada === false}
                  onChange={() => setAuthorizedCanada(false)}
                  className="size-4 border-black/20"
                />
                {en ? "No" : "Non"}
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-[12px] font-medium text-[#6f6c66]">
              {en ? "Valid driver’s license?" : "Permis de conduire valide ?"}{" "}
              <span className="text-[#C1443A]" aria-hidden>
                *
              </span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 text-[14px] text-black/70">
                <input
                  type="radio"
                  name="hasLicense"
                  checked={hasLicense === true}
                  onChange={() => setHasLicense(true)}
                  className="size-4 border-black/20"
                />
                {en ? "Yes" : "Oui"}
              </label>
              <label className="inline-flex items-center gap-2 text-[14px] text-black/70">
                <input
                  type="radio"
                  name="hasLicense"
                  checked={hasLicense === false}
                  onChange={() => setHasLicense(false)}
                  className="size-4 border-black/20"
                />
                {en ? "No" : "Non"}
              </label>
            </div>
          </fieldset>
        </div>
      </Section>

      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <label>
          Company
          <input
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>
      </div>

      <div ref={feedbackRef}>
        {error ? <p className="pb-4 text-[14px] font-medium text-[#C1443A]">{error}</p> : null}

        {authGate || (accountReady && !account) ? (
          <div className="mb-6 rounded-2xl bg-black/[0.03] px-5 py-5">
            <p className="text-[14px] leading-relaxed text-black/65">
              {en
                ? "An account is required to submit. Your form answers are saved and will come back after you sign in. Re-attach your CV after signing in."
                : "Un compte est requis pour envoyer. Tes réponses sont sauvegardées et reviendront après connexion. Rejoins ton CV après t’être connecté."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <BubbleButton type="button" variant="primary" onClick={() => goAuth("signup")}>
                {en ? "Create account" : "Créer un compte"}
              </BubbleButton>
              <BubbleButton type="button" variant="secondary" onClick={() => goAuth("login")}>
                {en ? "Sign in" : "Se connecter"}
              </BubbleButton>
            </div>
          </div>
        ) : null}
      </div>

      <div className="pb-2 pt-2">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex h-9 items-center justify-center rounded-full bg-black px-4 text-[14px] font-medium leading-none tracking-[-0.1px] text-white transition-[background-color] duration-[120ms] hover:bg-[#1a1a1a] disabled:pointer-events-none disabled:opacity-50"
        >
          {sending
            ? en
              ? "Sending…"
              : "Envoi…"
            : en
              ? "Submit application"
              : "Envoyer ma candidature"}
        </button>
        {!account && accountReady ? (
          <p className="mt-3 text-[12px] text-black/40">
            {en ? (
              <>
                Prefer to sign in first?{" "}
                <Link href={loginHref} className="underline underline-offset-2" onClick={saveDraft}>
                  Sign in
                </Link>
              </>
            ) : (
              <>
                Tu préfères te connecter d’abord ?{" "}
                <Link href={loginHref} className="underline underline-offset-2" onClick={saveDraft}>
                  Se connecter
                </Link>
              </>
            )}
          </p>
        ) : null}
      </div>
    </form>
  );
}
