"use client";

import { AdminMobileBack, scrollAdminToTop } from "@/components/admin/AdminMobileBack";
import { shrinkImage } from "@/lib/images/shrink";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { CAR_BRANDS } from "@/data/car-brands";
import { PROJECT_SERVICES } from "@/data/project-services";
import type { CarProject, ProjectPhoto } from "@/lib/projects/types";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

const OTHER_BRAND = "__autre__";

type Draft = {
  id: string | null;
  model: string;
  brand: string;
  brandOther: boolean;
  year: string;
  summary: string;
  services: string[];
  extras: string[];
  published: boolean;
  cover: string;
  banner: string;
  photos: ProjectPhoto[];
  publicId: string;
};

const EMPTY: Draft = {
  id: null,
  model: "",
  brand: "",
  brandOther: false,
  year: "",
  summary: "",
  services: [],
  extras: [],
  published: true,
  cover: "",
  banner: "",
  photos: [],
  publicId: "",
};

async function readError(response: Response) {
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  return data?.error ?? "Une erreur est survenue.";
}

export function ProjectAdmin() {
  const router = useRouter();
  const [projects, setProjects] = useState<CarProject[]>([]);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [extraDraft, setExtraDraft] = useState("");
  const [processFiles, setProcessFiles] = useState<File[]>([]);
  const [resultFiles, setResultFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [mobileEditing, setMobileEditing] = useState(false);

  function openEditor() {
    setMobileEditing(true);
    scrollAdminToTop();
  }

  async function load() {
    const response = await fetch("/api/admin/projects");
    if (!response.ok) return;
    const data = (await response.json()) as { projects: CarProject[] };
    setProjects(data.projects);
  }

  useEffect(() => {
    void load();
  }, []);

  function selectProject(project: CarProject) {
    setError("");
    setCoverFile(null);
    setBannerFile(null);
    setExtraDraft("");
    setProcessFiles([]);
    setResultFiles([]);
    const brand = project.brand ?? "";
    setDraft({
      id: project.id,
      model: project.model,
      brand,
      brandOther: Boolean(brand) && !(CAR_BRANDS as readonly string[]).includes(brand),
      year: project.year,
      summary: project.summary,
      services: project.services ?? [],
      extras: project.extras ?? [],
      published: project.published,
      cover: project.cover,
      banner: project.banner ?? "",
      photos: project.photos,
      publicId: project.id,
    });
  }

  function flagDuplicates(files: File[], existingSrcs: string[]) {
    const existing = new Set(
      existingSrcs.map((src) => src.split("/").pop()?.toLowerCase() ?? "").filter(Boolean),
    );
    const names = files.map((file) => file.name.toLowerCase());
    const doubled = names.filter((name, index) => name && names.indexOf(name) !== index);
    const already = names.filter((name) => existing.has(name));
    const hits = [...new Set([...already, ...doubled])];
    setNotice(
      hits.length > 0
        ? `Doublon : ${hits.join(", ")}. Cette image est déjà dans le projet, ou deux fois dans la sélection.`
        : "",
    );
  }

  function addExtra() {
    const value = extraDraft.trim();
    if (!value || draft.extras.includes(value)) {
      setExtraDraft("");
      return;
    }
    setDraft({ ...draft, extras: [...draft.extras, value] });
    setExtraDraft("");
  }

  async function upload(
    id: string,
    files: File[],
    options: { asCover?: boolean; asBanner?: boolean; kind?: "process" | "result" },
  ) {
    if (files.length === 0) return null;
    let project: CarProject | null = null;
    // Vercel refuses request bodies above ~4.5 MB: shrink and send one photo per request.
    for (const original of files) {
      const file = await shrinkImage(original);
      const body = new FormData();
      body.set("asCover", options.asCover ? "1" : "0");
      body.set("asBanner", options.asBanner ? "1" : "0");
      body.set("kind", options.kind === "process" ? "process" : "result");
      body.append("photos", file);
      const response = await fetch(`/api/admin/projects/${id}`, {
        method: "POST",
        body,
      });
      if (!response.ok) {
        if (response.status === 413) {
          throw new Error(`« ${original.name} » est trop lourde même après compression.`);
        }
        throw new Error(await readError(response));
      }
      project = ((await response.json()) as { project: CarProject }).project;
    }
    return project;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");

    const payload = {
      model: draft.model,
      brand: draft.brand,
      year: draft.year,
      summary: draft.summary,
      services: draft.services,
      extras: draft.extras,
      published: draft.published,
      publicId: draft.id ? undefined : draft.publicId,
    };

    try {
      const response = await fetch(
        draft.id ? `/api/admin/projects/${draft.id}` : "/api/admin/projects",
        {
          method: draft.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!response.ok) throw new Error(await readError(response));
      let project = ((await response.json()) as { project: CarProject }).project;
      if (!draft.id) {
        // Lock onto the created project so a failed photo upload retries as an update.
        setDraft((current) => ({ ...current, id: project.id, publicId: project.id }));
      }

      const withBanner = await upload(project.id, bannerFile ? [bannerFile] : [], {
        asBanner: true,
      });
      if (withBanner) project = withBanner;
      const withCover = await upload(project.id, coverFile ? [coverFile] : [], {
        asCover: true,
      });
      if (withCover) project = withCover;
      const withProcess = await upload(project.id, processFiles, { kind: "process" });
      if (withProcess) project = withProcess;
      const withResult = await upload(project.id, resultFiles, { kind: "result" });
      if (withResult) project = withResult;

      setCoverFile(null);
      setBannerFile(null);
      setExtraDraft("");
      setProcessFiles([]);
      setResultFiles([]);
      selectProject(project);
      await load();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setPending(false);
    }
  }

  async function onDelete() {
    if (!draft.id) return;
    if (!window.confirm(`Supprimer ${draft.model || "ce projet"} ?`)) return;

    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/projects/${draft.id}`, {
      method: "DELETE",
    });
    setPending(false);
    if (!response.ok) {
      setError(await readError(response));
      return;
    }
    setDraft(EMPTY);
    setMobileEditing(false);
    await load();
    router.refresh();
  }

  async function onRemovePhoto(photoId: string) {
    if (!draft.id) return;
    const response = await fetch(
      `/api/admin/projects/${draft.id}/photos/${photoId}`,
      { method: "DELETE" },
    );
    if (!response.ok) {
      setError(await readError(response));
      return;
    }
    const data = (await response.json()) as { project: CarProject };
    selectProject(data.project);
    await load();
  }

  const needle = query.trim().toLowerCase();
  const listed = needle
    ? projects.filter((project) => {
        const number = /^\d+$/.test(needle);
        if (number && project.id.includes(needle)) return true;
        if (number && needle.length >= 4 && project.year.includes(needle)) return true;
        if (number) return false;
        return [project.model, project.brand, project.id]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(needle);
      })
    : projects;
  const groups = new Map<string, CarProject[]>();
  for (const project of listed) {
    const brand = project.brand.trim() || "Sans marque";
    const items = groups.get(brand) ?? [];
    items.push(project);
    groups.set(brand, items);
  }
  const brandNames = [...groups.keys()].sort((a, b) => a.localeCompare(b, "fr"));
  const processPhotos = draft.photos.filter((photo) => photo.kind === "process");
  const resultPhotos = draft.photos.filter((photo) => photo.kind !== "process");
  const twin = projects.find(
    (project) =>
      project.id !== draft.id &&
      draft.model.trim().length > 0 &&
      project.brand === draft.brand &&
      project.model.trim().toLowerCase() === draft.model.trim().toLowerCase(),
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className={mobileEditing ? "max-lg:hidden" : ""}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h1 className="text-[1.35rem] font-semibold tracking-[-0.03em]">Projets</h1>
          <BubbleButton
            type="button"
            variant="muted"
            onClick={() => {
              setDraft(EMPTY);
              setCoverFile(null);
              setBannerFile(null);
              setExtraDraft("");
              setProcessFiles([]);
              setResultFiles([]);
              setError("");
              openEditor();
            }}
            className="h-8 shrink-0 px-3.5"
          >
            Nouveau
          </BubbleButton>
        </div>
        <label className="mb-3 block">
          <span className="sr-only">Rechercher un projet</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Numéro, modèle, marque"
            className="h-9 w-full rounded-full border border-black/10 bg-white px-3.5 text-[13px] outline-none placeholder:text-black/35 focus:border-black/30"
          />
        </label>
        <ul className="flex flex-col gap-2">
          {needle && listed.length === 0 ? (
            <li className="px-3 py-2 text-[13px] text-black/40">Aucun projet.</li>
          ) : null}
          {brandNames.map((brand) => {
            const open = needle ? true : !collapsed[brand];
            const items = groups.get(brand) ?? [];
            return (
              <li key={brand}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() =>
                    setCollapsed((current) => ({ ...current, [brand]: !current[brand] }))
                  }
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[12px] font-semibold tracking-[0.08em] text-[#5c5c61] hover:bg-[#e6e6ea]"
                >
                  <span>{brand.toLocaleUpperCase("fr-CA")}</span>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    aria-hidden
                    className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                  >
                    <path
                      d="M2.5 4.5 6 8l3.5-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                {open ? (
                  <ul className="mt-1 flex flex-col gap-1">
                    {items.map((project) => (
                      <li key={project.id}>
                        <button
                          type="button"
                          onClick={() => {
                            selectProject(project);
                            openEditor();
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] ${
                            draft.id === project.id
                              ? "bg-[#e3e3e7] text-black"
                              : "hover:bg-[#e6e6ea]"
                          }`}
                        >
                          <span className="truncate font-medium">
                            {project.model}{" "}
                            <span className="ml-2 text-[12px] opacity-50">{project.id}</span>
                          </span>
                          {!project.published ? (
                            <span className="shrink-0 text-[11px] opacity-60">Brouillon</span>
                          ) : null}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </aside>

      <form
        onSubmit={onSubmit}
        className={`rounded-2xl bg-white p-5 sm:p-7 max-lg:p-0 ${mobileEditing ? "" : "max-lg:hidden"}`}
      >
        <AdminMobileBack
          label="Projets"
          onClick={() => setMobileEditing(false)}
          className="mb-4"
        />
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Marque" className="w-auto">
            <div className="mt-1.5 flex items-center gap-2">
              <select
                required
                value={draft.brandOther ? OTHER_BRAND : draft.brand}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value === OTHER_BRAND) {
                    setDraft({
                      ...draft,
                      brandOther: true,
                      brand: draft.brandOther ? draft.brand : "",
                    });
                    return;
                  }
                  setDraft({ ...draft, brandOther: false, brand: value });
                }}
                className={`${inputClass} mt-0 w-44`}
              >
                <option value="">Choisir</option>
                {CAR_BRANDS.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
                <option value={OTHER_BRAND}>Autre</option>
              </select>
              {draft.brandOther ? (
                <input
                  required
                  value={draft.brand}
                  onChange={(event) => setDraft({ ...draft, brand: event.target.value })}
                  placeholder="Yamaha, Ducati…"
                  className={`${inputClass} mt-0 w-44`}
                />
              ) : null}
            </div>
          </Field>
          <Field label="Modèle" className="min-w-[14rem] flex-1">
            <input
              required
              value={draft.model}
              onChange={(event) => setDraft({ ...draft, model: event.target.value })}
              placeholder="Porsche 911 GT3 RS"
              className={inputClass}
            />
          </Field>
          {!draft.id ? (
            <Field label="Numéro" className="w-28">
              <input
                value={draft.publicId}
                onChange={(event) =>
                  setDraft({ ...draft, publicId: event.target.value.replace(/\D/g, "").slice(0, 5) })
                }
                placeholder="Auto"
                inputMode="numeric"
                className={inputClass}
              />
            </Field>
          ) : null}
          <Field label="Année" className="w-28">
            <input
              value={draft.year}
              onChange={(event) => setDraft({ ...draft, year: event.target.value })}
              placeholder="2024"
              className={inputClass}
            />
          </Field>
        </div>
        {twin ? (
          <p className="mt-3 text-[13px] text-[#9b1c1c]">
            Doublon : une {twin.brand} {twin.model} existe déjà, numéro {twin.id}. Tu peux quand même l&apos;enregistrer.
          </p>
        ) : null}

        <Field label="Texte" className="mt-4">
          <textarea
            value={draft.summary}
            onChange={(event) => setDraft({ ...draft, summary: event.target.value })}
            rows={4}
            className={`${inputClass} h-auto py-3`}
          />
        </Field>

        <fieldset className="mt-5">
          <legend className="text-[13px] font-medium text-black/70">Services</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {PROJECT_SERVICES.map((service) => {
              const checked = draft.services.includes(service);
              return (
                <label
                  key={service}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-[13px] ${
                    checked ? "bg-[#e3e3e7] text-black" : "bg-[#ececef] text-[#4a4a4e]"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={() =>
                      setDraft({
                        ...draft,
                        services: checked
                          ? draft.services.filter((item) => item !== service)
                          : [...draft.services, service],
                      })
                    }
                  />
                  {service}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-5">
          <p className="text-[13px] font-medium text-black/70">Autres travaux</p>
          <div className="mt-2 flex items-center gap-2">
            <input
              value={extraDraft}
              onChange={(event) => setExtraDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                addExtra();
              }}
              placeholder="Calandre, bas de caisse, phares…"
              className="h-11 min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30"
            />
            <BubbleButton
              type="button"
              variant="muted"
              onClick={addExtra}
              className="h-11 shrink-0 px-4"
            >
              Ajouter
            </BubbleButton>
          </div>
          {draft.extras.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {draft.extras.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        extras: draft.extras.filter((entry) => entry !== item),
                      })
                    }
                    className="rounded-full bg-[#ececef] px-3 py-1.5 text-[13px] text-[#4a4a4e] hover:bg-[#e0e0e4]"
                  >
                    {item}
                    <span className="ml-2 text-black/40">Retirer</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <label className="mt-4 flex items-center gap-2 text-[14px]">
          <input
            type="checkbox"
            checked={draft.published}
            onChange={(event) =>
              setDraft({ ...draft, published: event.target.checked })
            }
          />
          Publié
        </label>

        <div className="mt-6">
          <PhotoReminder />
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <SinglePhoto
            label="Bannière"
            src={draft.banner}
            pending={bannerFile}
            onPick={(file) => {
              setBannerFile(file);
              if (file) flagDuplicates([file], [draft.banner, draft.cover, ...draft.photos.map((photo) => photo.src)]);
            }}
          />
          <SinglePhoto
            label="Photo principale"
            src={draft.cover}
            pending={coverFile}
            onPick={(file) => {
              setCoverFile(file);
              if (file) flagDuplicates([file], [draft.banner, draft.cover, ...draft.photos.map((photo) => photo.src)]);
            }}
          />
          <PhotoField
            label="Pendant le processus"
            photos={processPhotos}
            pending={processFiles}
            onPick={(files) => {
              setProcessFiles(files);
              flagDuplicates(files, draft.photos.map((photo) => photo.src));
            }}
            onRemove={onRemovePhoto}
          />
          <PhotoField
            label="Résultat"
            photos={resultPhotos}
            pending={resultFiles}
            onPick={(files) => {
              setResultFiles(files);
              flagDuplicates(files, draft.photos.map((photo) => photo.src));
            }}
            onRemove={onRemovePhoto}
          />
        </div>
        </div>
        {notice ? <p className="mt-3 text-[13px] text-[#9b1c1c]">{notice}</p> : null}

        {draft.id ? (
          <p className="mt-4 text-[12px] text-black/40">/projets/{draft.id}</p>
        ) : null}
        {error ? <p className="mt-4 text-[13px] text-[#9b1c1c]">{error}</p> : null}

        <div className="mt-6 flex flex-wrap items-center gap-3 max-lg:sticky max-lg:bottom-0 max-lg:z-10 max-lg:-mx-4 max-lg:border-t max-lg:border-black/8 max-lg:bg-white/95 max-lg:px-4 max-lg:py-3 max-lg:backdrop-blur">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-10 items-center rounded-full bg-[var(--brand-red)] px-5 text-[13px] font-medium text-white disabled:opacity-45"
          >
            {pending ? "Enregistrement…" : draft.id ? "Enregistrer" : "Créer le projet"}
          </button>
          {draft.id ? (
            <BubbleButton
              type="button"
              variant="muted"
              onClick={() => void onDelete()}
              disabled={pending}
              className="h-10 px-5"
            >
              Supprimer
            </BubbleButton>
          ) : null}
          {draft.id && draft.published ? (
            <a
              href={`/projets/${draft.id}`}
              className="text-[13px] font-medium text-black/55"
            >
              Voir la page
            </a>
          ) : null}
        </div>
      </form>
    </div>
  );
}

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30";


const acceptImages = "image/jpeg,image/png,image/webp,image/avif";

const PHOTO_REMINDERS = [
  { label: "Pendant le processus", text: "Autant que tu veux. Toutes s’affichent sur la fiche." },
  { label: "Après", text: "Autant que tu veux." },
  { label: "Bannière", text: "Une photo à l’horizontale." },
  {
    label: "Photo principale",
    text: "Une photo de face, un peu tournée. C’est celle affichée sur le site.",
  },
];

function PhotoReminder() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#e3e3e7] px-3 text-[13px] font-medium text-black"
      >
        <span
          aria-hidden
          className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white text-[11px] font-semibold"
        >
          i
        </span>
        Rappel photos
      </button>
      {open
        ? createPortal(
            <div className="fixed inset-0 z-[80] overflow-y-auto bg-black/40">
              <div
                className="flex min-h-full items-center justify-center p-4"
                onClick={() => setOpen(false)}
              >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="photo-reminder-title"
                onClick={(event) => event.stopPropagation()}
                className="relative w-full max-w-[26rem] rounded-3xl bg-white p-6 text-black shadow-[0_24px_80px_rgba(0,0,0,0.18)] sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <h2
                    id="photo-reminder-title"
                    className="text-[1.35rem] font-semibold tracking-[-0.03em]"
                  >
                    Rappel photos
                  </h2>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Fermer"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e3e3e7] text-[18px] leading-none text-black"
                  >
                    ×
                  </button>
                </div>
                <ul className="mt-5 grid gap-3">
                  {PHOTO_REMINDERS.map((item) => (
                    <li key={item.label} className="rounded-2xl bg-[#f2f2f4] px-4 py-3">
                      <p className="text-[14px] font-semibold tracking-[-0.02em]">{item.label}</p>
                      <p className="mt-0.5 text-[14px] leading-snug text-black/60">{item.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

function SinglePhoto({
  label,
  src,
  pending,
  onPick,
}: {
  label: string;
  src: string;
  pending: File | null;
  onPick: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const preview = useObjectUrl(pending);
  const shown = Boolean((src && !pending) || preview);

  function clearPending() {
    if (inputRef.current) inputRef.current.value = "";
    onPick(null);
  }

  return (
    <div>
      <p className="text-[13px] font-medium text-black/70">{label}</p>
      {shown ? (
        <div className="mt-2 flex items-start gap-2">
          <div className="group relative h-28 min-w-0 flex-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview || src}
              alt=""
              className="h-28 w-full rounded-xl object-cover"
            />
            {preview ? (
              <TrashButton label={`Retirer ${label}`} onClick={clearPending} />
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            aria-label={`Remplacer ${label}`}
            className="flex h-28 w-12 shrink-0 items-center justify-center rounded-xl border border-dashed border-black/20 text-[20px] text-black/50"
          >
            +
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-2 flex h-28 w-full items-center justify-center rounded-xl border border-dashed border-black/20 bg-black/[0.02] text-[13px] text-black/45"
        >
          Pas de photo
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={acceptImages}
        className="sr-only"
        onChange={(event) => onPick(event.target.files?.[0] ?? null)}
      />
    </div>
  );
}

function PhotoField({
  label,
  photos,
  pending,
  onPick,
  onRemove,
}: {
  label: string;
  photos: ProjectPhoto[];
  pending: File[];
  onPick: (files: File[]) => void;
  onRemove: (photoId: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previews = useObjectUrls(pending);
  const empty = photos.length === 0 && pending.length === 0;

  function removePending(index: number) {
    if (inputRef.current) inputRef.current.value = "";
    onPick(pending.filter((_, item) => item !== index));
  }

  return (
    <div>
      <p className="text-[13px] font-medium text-black/70">{label}</p>
      {empty ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-2 flex h-28 w-full items-center justify-center rounded-xl border border-dashed border-black/20 bg-black/[0.02] text-[13px] text-black/45"
        >
          Pas de photo
        </button>
      ) : (
        <ul className="mt-2 grid grid-cols-3 gap-2">
          {photos.map((photo) => (
            <li key={photo.id} className="group relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt="" className="h-16 w-full rounded-lg object-cover" />
              <TrashButton label={`Retirer la photo de ${label}`} onClick={() => onRemove(photo.id)} />
            </li>
          ))}
          {previews.map((url, index) => (
            <li key={url} className="group relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-16 w-full rounded-lg object-cover" />
              <TrashButton label={`Retirer la photo de ${label}`} onClick={() => removePending(index)} />
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              aria-label={`Ajouter des photos à ${label}`}
              className="flex h-16 w-full items-center justify-center rounded-lg border border-dashed border-black/20 text-[20px] text-black/50"
            >
              +
            </button>
          </li>
        </ul>
      )}
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={acceptImages}
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          onPick([...pending, ...files]);
          event.target.value = "";
        }}
      />
    </div>
  );
}

function useObjectUrl(file: File | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url;
}

function useObjectUrls(files: File[]) {
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => {
    const next = files.map((file) => URL.createObjectURL(file));
    setUrls(next);
    return () => {
      for (const url of next) URL.revokeObjectURL(url);
    };
  }, [files]);
  return urls;
}

function TrashButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#9a9aa0] text-white opacity-100 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100"
    >
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path d="M3 4.5h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M6.2 4.4V3.2h3.6v1.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4.3 4.5l.55 8.1h6.3l.55-8.1" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M7 7.1v3.4M9 7.1v3.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </button>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block text-[13px] font-medium text-black/70 ${className ?? ""}`}>
      {label}
      {children}
    </label>
  );
}
