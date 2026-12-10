"use client";

import { BubbleButton } from "@/components/ui/BubbleButton";
import { PROJECT_SERVICES } from "@/data/project-services";
import { completeGoogleRedirect, startGoogleSignIn } from "@/lib/firebase/google";
import type { PreferredContact } from "@/lib/clients/types";
import { track } from "@/lib/helios/track";
import { useEffect, useMemo, useState, type FormEvent } from "react";

const SHOP_PHONE = "514-799-7175";
const SHOP_TEL = "tel:+15147997175";
const SHOP_MAPS =
  "https://maps.google.com/?q=8007+Avenue+%C3%89milien-Letarte,+Saint-Hyacinthe,+QC";
const MAX_PHOTOS = 6;

const field =
  "h-12 w-full rounded-xl border border-transparent bg-[#ececf1] px-3.5 text-[15px] font-normal text-black outline-none transition placeholder:text-black/35 focus:border-black/15 focus:bg-white disabled:cursor-not-allowed disabled:opacity-40";

type AccountBits = { id: string; name: string; email: string };

function yearOptions() {
  const end = new Date().getFullYear() + 1;
  const years: string[] = [];
  for (let year = end; year >= 1990; year -= 1) years.push(String(year));
  return years;
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.5 5.7-6.7 7.1l6.3 5.3C37.4 38.4 44 33 44 24c0-1.2-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-9 rounded-full px-3.5 text-[13px] transition ${
        active
          ? "bg-black font-medium text-white"
          : "bg-[#ececf1] font-normal text-black/70 hover:bg-[#e4e4ea]"
      }`}
    >
      {children}
    </button>
  );
}

export function SoumissionForm({
  locale,
  initialAccount,
}: {
  locale: "fr" | "en";
  initialAccount: AccountBits | null;
}) {
  const en = locale === "en";
  const years = useMemo(() => yearOptions(), []);
  const [account, setAccount] = useState<AccountBits | null>(initialAccount);
  const [name, setName] = useState(initialAccount?.name ?? "");
  const [email, setEmail] = useState(initialAccount?.email ?? "");
  const [phone, setPhone] = useState("");
  const [year, setYear] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [vehicleOther, setVehicleOther] = useState(false);
  const [brandCustom, setBrandCustom] = useState("");
  const [modelCustom, setModelCustom] = useState("");
  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [makesLoading, setMakesLoading] = useState(false);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [vehicleError, setVehicleError] = useState("");
  const [services, setServices] = useState<string[]>([]);
  const [servicesNone, setServicesNone] = useState(false);
  const [message, setMessage] = useState("");
  const [preferredContact, setPreferredContact] = useState<PreferredContact>("telephone");
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [googlePending, setGooglePending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [openedAt] = useState(() => Date.now());

  useEffect(() => {
    track("soumission_form_view");
  }, []);

  useEffect(() => {
    const urls = photos.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, [photos]);

  useEffect(() => {
    if (vehicleOther || !year) {
      setMakes([]);
      setMakesLoading(false);
      setVehicleError("");
      return;
    }

    let cancelled = false;
    setMakesLoading(true);
    setVehicleError("");
    setMakes([]);
    setBrand("");
    setModel("");
    setModels([]);

    void fetch(`/api/vehicles/makes?year=${encodeURIComponent(year)}`)
      .then(async (response) => {
        const data = (await response.json().catch(() => null)) as {
          makes?: string[];
          error?: string;
        } | null;
        if (cancelled) return;
        if (!response.ok) {
          setVehicleError(data?.error ?? (en ? "Could not load makes." : "Marques indisponibles."));
          return;
        }
        setMakes(data?.makes ?? []);
      })
      .catch(() => {
        if (!cancelled) setVehicleError(en ? "Could not load makes." : "Marques indisponibles.");
      })
      .finally(() => {
        if (!cancelled) setMakesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [year, vehicleOther, en]);

  useEffect(() => {
    if (vehicleOther || !year || !brand) {
      setModels([]);
      setModelsLoading(false);
      return;
    }

    let cancelled = false;
    setModelsLoading(true);
    setModel("");
    setModels([]);

    void fetch(
      `/api/vehicles/models?year=${encodeURIComponent(year)}&make=${encodeURIComponent(brand)}`,
    )
      .then(async (response) => {
        const data = (await response.json().catch(() => null)) as {
          models?: string[];
          error?: string;
        } | null;
        if (cancelled) return;
        if (!response.ok) {
          setVehicleError(data?.error ?? (en ? "Could not load models." : "Modèles indisponibles."));
          return;
        }
        setModels(data?.models ?? []);
      })
      .catch(() => {
        if (!cancelled) setVehicleError(en ? "Could not load models." : "Modèles indisponibles.");
      })
      .finally(() => {
        if (!cancelled) setModelsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [year, brand, vehicleOther, en]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const refreshToken = await completeGoogleRedirect();
        if (!refreshToken || cancelled) return;
        setGooglePending(true);
        const response = await fetch("/api/account", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "google", refreshToken }),
        });
        const data = (await response.json().catch(() => null)) as {
          error?: string;
          account?: AccountBits;
        } | null;
        if (cancelled) return;
        if (!response.ok || !data?.account) {
          setError(data?.error ?? (en ? "Sign-in failed." : "Connexion impossible."));
          return;
        }
        setAccount(data.account);
        setName(data.account.name);
        setEmail(data.account.email);
      } catch {
        if (!cancelled) setError(en ? "Sign-in failed." : "Connexion impossible.");
      } finally {
        if (!cancelled) setGooglePending(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [en]);

  async function connectGoogle() {
    setError("");
    setGooglePending(true);
    try {
      try {
        sessionStorage.setItem("pd_auth_next", "/soumission");
        localStorage.setItem("pd_auth_next", "/soumission");
      } catch {
        /* ignore */
      }
      const refreshToken = await startGoogleSignIn();
      if (!refreshToken) return;
      const response = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "google", refreshToken }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        account?: AccountBits;
      } | null;
      if (!response.ok || !data?.account) {
        setError(data?.error ?? (en ? "Sign-in failed." : "Connexion impossible."));
        return;
      }
      setAccount(data.account);
      setName(data.account.name);
      setEmail(data.account.email);
    } catch {
      setError(en ? "Sign-in failed." : "Connexion impossible.");
    } finally {
      setGooglePending(false);
    }
  }

  function toggleService(service: string) {
    setServicesNone(false);
    setServices((list) =>
      list.includes(service) ? list.filter((item) => item !== service) : [...list, service],
    );
  }

  function toggleServicesNone() {
    setServices([]);
    setServicesNone((value) => !value);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (honeypot.trim()) return;

    const resolvedBrand = vehicleOther ? brandCustom.trim() : brand.trim();
    const resolvedModel = vehicleOther ? modelCustom.trim() : model.trim();
    if (!year) {
      setError(en ? "Pick a year." : "Choisissez une année.");
      return;
    }
    if (!resolvedBrand || !resolvedModel) {
      setError(en ? "Pick make and model." : "Choisissez marque et modèle.");
      return;
    }
    if (!servicesNone && services.length === 0) {
      setError(en ? "Pick a service, or “not sure yet”." : "Choisissez un service, ou « pas sûr ».");
      return;
    }

    setPending(true);
    const body = new FormData();
    body.set("name", name.trim());
    body.set("email", email.trim());
    body.set("phone", phone.trim());
    body.set("year", year);
    body.set("brand", resolvedBrand);
    body.set("model", resolvedModel);
    body.set("message", message.trim());
    body.set("preferredContact", preferredContact);
    body.set("openedAt", String(openedAt));
    body.set("website", honeypot);
    for (const service of services) body.append("services", service);
    for (const file of photos) body.append("photos", file);

    const response = await fetch("/api/soumissions", { method: "POST", body });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setPending(false);
    if (!response.ok) {
      setError(data?.error ?? (en ? "Could not send." : "Envoi impossible."));
      return;
    }
    track("soumission_submit", {
      services: services.slice(0, 12),
      preferredContact,
    });
    setDone(true);
    setPhotos([]);
    setMessage("");
  }

  function onPickPhotos(files: FileList | null) {
    if (!files) return;
    const next = [...photos, ...Array.from(files)].filter((file) => file.type.startsWith("image/"));
    setPhotos(next.slice(0, MAX_PHOTOS));
  }

  if (done) {
    return (
      <div className="fixed inset-x-0 top-14 bottom-0 z-40 flex flex-col items-center justify-center bg-white px-5 py-16 text-center sm:top-16 sm:px-8">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-full bg-black text-white"
          aria-hidden
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h1 className="mt-8 max-w-[12em] text-[clamp(2.1rem,5.5vw,3.4rem)] font-semibold tracking-[-0.04em] leading-[1.05] text-black">
          {en ? "Your request is in." : "Votre demande est bien reçue."}
        </h1>
        <p className="mt-4 max-w-md text-[16px] leading-relaxed text-black/55 sm:text-[17px]">
          {en
            ? "We’ll review the vehicle and get back to you with the next step."
            : "On regarde le véhicule et on vous revient avec la prochaine étape."}
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <BubbleButton href="/" variant="primary">
            {en ? "Back home" : "Retour à l’accueil"}
          </BubbleButton>
          <BubbleButton href="/compte" variant="secondary">
            {en ? "My account" : "Mon compte"}
          </BubbleButton>
          <BubbleButton type="button" variant="secondary" onClick={() => setDone(false)}>
            {en ? "Send another" : "Autre demande"}
          </BubbleButton>
        </div>
        <p className="mt-10 text-[13px] text-black/40">
          {en ? "Need us sooner?" : "Besoin de nous plus vite ?"}{" "}
          <a href={SHOP_TEL} className="font-medium text-black/70 underline underline-offset-2">
            {SHOP_PHONE}
          </a>
        </p>
      </div>
    );
  }

  const brandDisabled = vehicleOther || !year || makesLoading;
  const modelDisabled = vehicleOther || !year || !brand || modelsLoading;

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16 xl:gap-24">
      <section className="min-w-0">
        <h1 className="text-[2rem] font-semibold tracking-[-0.03em] text-black sm:text-[2.35rem]">
          {en ? "Request a quote" : "Demander une soumission"}
        </h1>
        <p className="mt-2 max-w-lg text-[15px] font-normal leading-relaxed text-black/55">
          {en
            ? "Tell us about the car. Or call / visit — whichever you prefer."
            : "Parlez-nous de la voiture. Ou appelez / venez — à vous de choisir."}
        </p>

        <div className="mt-8">
          {account ? (
            <p className="text-[14px] font-normal text-black/55">
              {en ? "Signed in as" : "Connecté"}{" "}
              <span className="font-medium text-black">{account.email}</span>
            </p>
          ) : (
            <button
              type="button"
              disabled={googlePending}
              onClick={() => void connectGoogle()}
              className="inline-flex h-11 w-full items-center justify-center gap-3 rounded-full border border-black/10 bg-white px-5 text-[14px] font-medium text-black transition hover:bg-black/[0.02] disabled:opacity-50 sm:w-auto sm:min-w-[260px]"
            >
              <GoogleMark />
              {googlePending
                ? en
                  ? "Connecting…"
                  : "Connexion…"
                : en
                  ? "Continue with Google"
                  : "Se connecter avec Google"}
            </button>
          )}
        </div>

        <div className="my-7 flex items-center gap-4" aria-hidden>
          <div className="h-px flex-1 bg-black/10" />
          <span className="text-[12px] font-normal text-black/40">{en ? "or" : "ou"}</span>
          <div className="h-px flex-1 bg-black/10" />
        </div>

        <form onSubmit={(event) => void onSubmit(event)} className="space-y-8">
          <fieldset className="space-y-3">
            <legend className="text-[14px] font-semibold tracking-[-0.015em] text-black">
              {en ? "Contact" : "Coordonnées"}
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={field}
                autoComplete="name"
                placeholder={en ? "Name" : "Nom"}
                aria-label={en ? "Name" : "Nom"}
              />
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={field}
                autoComplete="email"
                placeholder={en ? "Email" : "Courriel"}
                aria-label={en ? "Email" : "Courriel"}
              />
            </div>
            <input
              required
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className={field}
              autoComplete="tel"
              placeholder={en ? "Phone" : "Téléphone"}
              aria-label={en ? "Phone" : "Téléphone"}
            />
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-[14px] font-semibold tracking-[-0.015em] text-black">
              {en ? "Vehicle" : "Véhicule"}
            </legend>
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                required
                value={year}
                onChange={(event) => setYear(event.target.value)}
                className={field}
                aria-label={en ? "Year" : "Année"}
              >
                <option value="">{en ? "Year" : "Année"}</option>
                {years.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              {!vehicleOther ? (
                <>
                  <select
                    required={!vehicleOther}
                    value={brand}
                    disabled={brandDisabled}
                    onChange={(event) => setBrand(event.target.value)}
                    className={field}
                    aria-label={en ? "Make" : "Marque"}
                  >
                    <option value="">
                      {makesLoading ? "…" : en ? "Make" : "Marque"}
                    </option>
                    {makes.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <select
                    required={!vehicleOther}
                    value={model}
                    disabled={modelDisabled}
                    onChange={(event) => setModel(event.target.value)}
                    className={field}
                    aria-label={en ? "Model" : "Modèle"}
                  >
                    <option value="">
                      {modelsLoading ? "…" : en ? "Model" : "Modèle"}
                    </option>
                    {models.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <input
                    required
                    value={brandCustom}
                    onChange={(event) => setBrandCustom(event.target.value)}
                    className={field}
                    placeholder={en ? "Make" : "Marque"}
                    aria-label={en ? "Make" : "Marque"}
                  />
                  <input
                    required
                    value={modelCustom}
                    onChange={(event) => setModelCustom(event.target.value)}
                    className={field}
                    placeholder={en ? "Model" : "Modèle"}
                    aria-label={en ? "Model" : "Modèle"}
                  />
                </>
              )}
            </div>

            <label className="flex items-center gap-2.5 px-0.5 text-[13px] font-normal text-black/55">
              <input
                type="checkbox"
                checked={vehicleOther}
                onChange={(event) => {
                  setVehicleOther(event.target.checked);
                  setBrand("");
                  setModel("");
                  setBrandCustom("");
                  setModelCustom("");
                  setVehicleError("");
                }}
                className="size-3.5 rounded border-black/20"
              />
              {en ? "Not in the list" : "Pas dans la liste"}
            </label>

            {vehicleError ? (
              <p className="text-[13px] font-normal text-[#9b1c1c]">{vehicleError}</p>
            ) : null}
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-[14px] font-semibold tracking-[-0.015em] text-black">
              {en ? "Services" : "Services"}
            </legend>
            <div className="flex flex-wrap gap-2">
              {PROJECT_SERVICES.map((service) => (
                <Chip
                  key={service}
                  active={services.includes(service)}
                  onClick={() => toggleService(service)}
                >
                  {service}
                </Chip>
              ))}
              <Chip active={servicesNone} onClick={toggleServicesNone}>
                {en ? "Not sure" : "Pas sûr"}
              </Chip>
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-[14px] font-semibold tracking-[-0.015em] text-black">
              {en ? "Preferred contact" : "Moyen de contact"}
            </legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["telephone", en ? "Phone" : "Téléphone"],
                  ["courriel", en ? "Email" : "Courriel"],
                  ["texto", en ? "Text" : "Texto"],
                ] as const
              ).map(([value, label]) => (
                <Chip
                  key={value}
                  active={preferredContact === value}
                  onClick={() => setPreferredContact(value)}
                >
                  {label}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-[14px] font-semibold tracking-[-0.015em] text-black">
              {en ? "Message" : "Message"}
            </legend>
            <textarea
              required
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              className="w-full resize-y rounded-xl border border-transparent bg-[#ececf1] px-3.5 py-3 text-[15px] font-normal text-black outline-none transition placeholder:text-black/35 focus:border-black/15 focus:bg-white"
              placeholder={
                en
                  ? "What do you need? Any details help."
                  : "De quoi avez-vous besoin ? Plus c’est précis, mieux c’est."
              }
              aria-label={en ? "Message" : "Message"}
            />
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-[14px] font-semibold tracking-[-0.015em] text-black">
              {en ? "Photos" : "Photos"}
            </legend>
            <p className="text-[13px] text-black/45">
              {en
                ? `Optional · JPG, PNG or WebP · max ${MAX_PHOTOS}`
                : `Optionnel · JPG, PNG ou WebP · max ${MAX_PHOTOS}`}
            </p>
            {previews.length === 0 ? (
              <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-black/15 bg-[#ececf1]/60 px-4 py-7 text-center transition hover:bg-[#ececf1]">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  className="sr-only"
                  onChange={(event) => {
                    onPickPhotos(event.target.files);
                    event.target.value = "";
                  }}
                />
                <span className="text-[14px] font-medium text-black">
                  {en ? "Add photos" : "Ajouter des photos"}
                </span>
              </label>
            ) : (
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {previews.map((src, index) => (
                  <li key={src} className="relative aspect-square overflow-hidden rounded-xl bg-black/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setPhotos((list) => list.filter((_, item) => item !== index))}
                      className="absolute top-1.5 right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white"
                      aria-label={en ? "Remove" : "Retirer"}
                    >
                      ×
                    </button>
                  </li>
                ))}
                {photos.length < MAX_PHOTOS ? (
                  <li>
                    <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-black/15 bg-[#ececf1]/60 text-center transition hover:bg-[#ececf1]">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        multiple
                        className="sr-only"
                        onChange={(event) => {
                          onPickPhotos(event.target.files);
                          event.target.value = "";
                        }}
                      />
                      <span className="text-[20px] leading-none text-black/40">+</span>
                      <span className="text-[12px] font-medium text-black/55">
                        {en ? "Add" : "Ajouter"}
                      </span>
                    </label>
                  </li>
                ) : null}
              </ul>
            )}
          </fieldset>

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

          {error ? <p className="text-[13px] font-normal text-[#9b1c1c]">{error}</p> : null}

          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-11 items-center justify-center rounded-full bg-black px-6 text-[14px] font-medium text-white transition hover:bg-black/85 disabled:opacity-50"
          >
            {pending ? "…" : en ? "Send request" : "Envoyer la soumission"}
          </button>
        </form>
      </section>

      <aside className="lg:sticky lg:top-28">
        <p className="text-[13px] font-normal text-black/45">
          {en ? "Another option" : "Autre option"}
        </p>

        <div className="mt-4 space-y-3">
          <a
            href={SHOP_TEL}
            className="block rounded-2xl bg-white px-5 py-5 transition hover:bg-white/80"
          >
            <p className="text-[15px] font-medium tracking-[-0.01em] text-black">
              {en ? "Call us" : "Nous appeler"}
            </p>
            <p className="mt-1.5 text-[20px] font-semibold tracking-[-0.02em] text-black">
              {SHOP_PHONE}
            </p>
            <p className="mt-2 text-[13px] font-normal leading-relaxed text-black/45">
              {en ? "Talk with the shop directly." : "Parlez directement à l’atelier."}
            </p>
          </a>

          <a
            href={SHOP_MAPS}
            target="_blank"
            rel="noreferrer"
            className="block rounded-2xl bg-white px-5 py-5 transition hover:bg-white/80"
          >
            <p className="text-[15px] font-medium tracking-[-0.01em] text-black">
              {en ? "Visit the shop" : "Venir en boutique"}
            </p>
            <p className="mt-1.5 text-[14px] font-normal leading-relaxed text-black/70">
              8007 Avenue Émilien-Letarte
              <br />
              Saint-Hyacinthe, QC
            </p>
            <p className="mt-3 text-[12px] font-normal leading-relaxed text-black/40">
              {en ? "Mon–Fri 9–16 · Sat 9–12" : "lun.–ven. 9 h–16 h · sam. 9 h–12 h"}
            </p>
          </a>
        </div>
      </aside>
    </div>
  );
}
