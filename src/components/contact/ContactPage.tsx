"use client";

import { useI18n } from "@/components/i18n/LocaleProvider";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/contact";
import { CONTACT_TOPICS, type ContactTopic } from "@/lib/contact/types";
import { track } from "@/lib/helios/track";
import Link from "next/link";
import { FormEvent, type ReactNode, useEffect, useMemo, useState } from "react";

const fieldClass =
  "flex h-10 w-full rounded-[12px] border border-[#E8E8E6] bg-[#F7F7F5] px-3 text-[14px] text-[#141414] outline-none transition-colors placeholder:text-[#8A857C] focus-visible:border-[#007AFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#007AFF] focus-visible:outline-offset-0";

const textareaClass =
  "min-h-[110px] w-full resize-y rounded-[12px] border border-[#E8E8E6] bg-[#F7F7F5] px-3 py-2.5 text-[14px] text-[#141414] outline-none transition-colors placeholder:text-[#8A857C] focus-visible:border-[#007AFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#007AFF] focus-visible:outline-offset-0";

function isTopic(value: string): value is ContactTopic {
  return CONTACT_TOPICS.some((topic) => topic.id === value);
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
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

export function ContactPage({
  initialTopic,
}: {
  initialTopic?: string;
}) {
  const { locale } = useI18n();
  const en = locale === "en";

  const topicOptions = useMemo(
    () =>
      CONTACT_TOPICS.map((topic) => ({
        id: topic.id,
        label: en ? topic.labelEn : topic.label,
      })),
    [en],
  );

  const defaultTopic =
    isTopic(String(initialTopic || "")) && initialTopic !== "soumission"
      ? (initialTopic as ContactTopic)
      : "general";

  const [topic, setTopic] = useState<ContactTopic>(defaultTopic);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [openedAt, setOpenedAt] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setOpenedAt(Date.now());
    track("contact_form_view", { source: "company-contact" });
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (honeypot.trim() || sending || done) return;

    const nextEmail = email.trim().toLowerCase();
    const nextMessage = message.trim();

    if (!firstName.trim() || !lastName.trim()) {
      setError(en ? "Add your first and last name." : "Ajoutez votre prénom et votre nom.");
      return;
    }
    if (!isValidEmail(nextEmail)) {
      setError(en ? "Enter a valid email." : "Entrez un courriel valide.");
      return;
    }
    if (phone.trim().length < 7) {
      setError(en ? "Enter a phone number." : "Indiquez un numéro de téléphone.");
      return;
    }
    if (nextMessage.length < 4) {
      setError(
        en
          ? "Write a short message so we know how to help."
          : "Écrivez un court message pour que nous sachions comment aider.",
      );
      return;
    }

    setError(null);
    setSending(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: nextEmail,
          phone: phone.trim(),
          topic,
          message: nextMessage,
          honeypot,
          openedAt,
          source: "company-contact",
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        setError(data?.error || (en ? "Could not send." : "Envoi impossible."));
        setSending(false);
        return;
      }

      track("contact_submit", {
        topic,
        length: nextMessage.length,
      });
      setSending(false);
      setDone(true);
    } catch {
      setError(en ? "Could not send." : "Envoi impossible.");
      setSending(false);
    }
  }

  return (
    <main className="flex min-h-[100svh] flex-1 flex-col bg-white text-[#141414]">
      <div className="mx-auto grid w-full max-w-[1120px] flex-1 items-start gap-12 px-5 pb-16 pt-20 sm:px-8 sm:pb-20 sm:pt-24 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16 lg:px-10 lg:pt-28">
        <div className="lg:pt-4">
          <h1 className="text-[clamp(2rem,5vw,3.6rem)] leading-[1.08] font-semibold tracking-[-0.035em]">
            <span className="block">{en ? "Got a question?" : "Une question ?"}</span>
            <span className="mt-1 block text-black/55">
              {en ? "Write us." : "Écrivez-nous."}
            </span>
          </h1>
          <p className="mt-6 max-w-[380px] text-[15px] leading-7 text-[#6f6c66]">
            {en
              ? "Training, events, a quote, or just a note."
              : "Formations, événements, une soumission, ou juste un mot."}
          </p>
          <div className="mt-8 space-y-3 text-[14px] text-[#6f6c66]">
            <a
              href={CONTACT_MAILTO}
              className="flex w-fit items-center gap-2 transition-colors hover:text-[#141414]"
            >
              {CONTACT_EMAIL}
            </a>
            <a
              href="tel:+15147997175"
              className="flex w-fit items-center gap-2 transition-colors hover:text-[#141414]"
            >
              514-799-7175
            </a>
            <p className="max-w-[16rem] leading-relaxed">
              8007 Avenue Émilien-Letarte
              <br />
              Saint-Hyacinthe, QC
            </p>
          </div>
          <p className="mt-10 text-[13px] text-[#6f6c66]">
            {en ? "Need a vehicle quote?" : "Besoin d’une soumission véhicule ?"}{" "}
            <Link href="/soumission" className="text-[#141414] underline underline-offset-2">
              {en ? "Request a quote" : "Demander une soumission"}
            </Link>
          </p>
        </div>

        <div>
          {done ? (
            <div className="flex min-h-[420px] flex-col justify-center">
              <h2 className="text-[28px] font-semibold tracking-[-0.03em]">
                {en ? "Thank you." : "Merci."}
              </h2>
              <p className="mt-3 max-w-md text-[14px] leading-6 text-[#6f6c66]">
                {en
                  ? "We got your message. We’ll read it and reply."
                  : "Nous avons votre message. Nous le lirons et nous vous répondrons."}
              </p>
              <div className="mt-8">
                <BubbleButton href="/" variant="primary">
                  {en ? "Back to the site" : "Retour au site"}
                </BubbleButton>
              </div>
            </div>
          ) : (
            <form onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4" noValidate>
              <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
                {en ? "A few details" : "Encore quelques détails"}
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field htmlFor="contact-first-name" label={en ? "First name" : "Prénom"} required>
                  <input
                    id="contact-first-name"
                    type="text"
                    name="firstName"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={fieldClass}
                  />
                </Field>
                <Field htmlFor="contact-last-name" label={en ? "Last name" : "Nom"} required>
                  <input
                    id="contact-last-name"
                    type="text"
                    name="lastName"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={fieldClass}
                  />
                </Field>
                <Field htmlFor="contact-email" label={en ? "Email" : "Courriel"} required>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    className={fieldClass}
                  />
                </Field>
                <Field htmlFor="contact-phone" label={en ? "Phone" : "Téléphone"} required>
                  <input
                    id="contact-phone"
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (error) setError(null);
                    }}
                    className={fieldClass}
                  />
                </Field>
              </div>

              <Field htmlFor="contact-topic" label={en ? "What is this about?" : "De quoi s’agit-il ?"}>
                <select
                  id="contact-topic"
                  name="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as ContactTopic)}
                  className={fieldClass}
                >
                  {topicOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                htmlFor="contact-message"
                label={en ? "Your message" : "Votre message"}
                required
              >
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError(null);
                  }}
                  className={textareaClass}
                />
              </Field>

              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="absolute left-[-9999px] h-0 w-0 opacity-0"
                aria-hidden
              />

              {error ? <p className="text-[13px] text-[#C1443A]">{error}</p> : null}

              <div className="mt-2 flex justify-end">
                <BubbleButton type="submit" variant="primary" disabled={sending}>
                  {sending
                    ? en
                      ? "Sending…"
                      : "Envoi…"
                    : en
                      ? "Submit"
                      : "Envoyer"}
                </BubbleButton>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
