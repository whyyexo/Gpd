"use client";

import { AdminMobileBack, scrollAdminToTop } from "@/components/admin/AdminMobileBack";
import { BubbleButton } from "@/components/ui/BubbleButton";
import type { CareerApplication, CareerJob } from "@/lib/careers/types";
import { useCallback, useEffect, useState } from "react";

const emptyDraft = {
  title: "",
  titleEn: "",
  type: "Temps plein",
  typeEn: "Full-time",
  domain: "",
  domainEn: "",
  place: "Saint-Hyacinthe",
  summary: "",
  summaryEn: "",
  benefits: "",
  benefitsEn: "",
  requirements: "",
  requirementsEn: "",
  published: true,
};

function linesToArray(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function arrayToLines(value: string[] | undefined) {
  return (value ?? []).join("\n");
}

export function CareersAdmin() {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [applications, setApplications] = useState<CareerApplication[]>([]);
  const [draft, setDraft] = useState(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"jobs" | "applications">("jobs");
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [mobileJobForm, setMobileJobForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const [jobsRes, appsRes] = await Promise.all([
      fetch("/api/admin/careers"),
      fetch("/api/admin/careers/applications"),
    ]);
    const jobsData = (await jobsRes.json().catch(() => null)) as {
      jobs?: CareerJob[];
      error?: string;
    } | null;
    const appsData = (await appsRes.json().catch(() => null)) as {
      applications?: CareerApplication[];
      error?: string;
    } | null;
    setLoading(false);
    if (!jobsRes.ok) {
      setError(jobsData?.error ?? "Chargement impossible.");
      return;
    }
    setJobs(jobsData?.jobs ?? []);
    if (appsRes.ok) setApplications(appsData?.applications ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startEdit(job: CareerJob) {
    setEditingId(job.id);
    setMobileJobForm(true);
    scrollAdminToTop();
    setDraft({
      title: job.title,
      titleEn: job.titleEn,
      type: job.type,
      typeEn: job.typeEn,
      domain: job.domain,
      domainEn: job.domainEn,
      place: job.place,
      summary: job.summary,
      summaryEn: job.summaryEn,
      benefits: arrayToLines(job.benefits),
      benefitsEn: arrayToLines(job.benefitsEn),
      requirements: arrayToLines(job.requirements),
      requirementsEn: arrayToLines(job.requirementsEn),
      published: job.published,
    });
    setMessage("");
    setError("");
    setTab("jobs");
  }

  function resetForm() {
    setEditingId(null);
    setDraft(emptyDraft);
    setMobileJobForm(false);
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.title.trim()) {
      setError("Titre requis.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    const payload = {
      title: draft.title,
      titleEn: draft.titleEn,
      type: draft.type,
      typeEn: draft.typeEn,
      domain: draft.domain,
      domainEn: draft.domainEn,
      place: draft.place,
      summary: draft.summary,
      summaryEn: draft.summaryEn,
      benefits: linesToArray(draft.benefits),
      benefitsEn: linesToArray(draft.benefitsEn),
      requirements: linesToArray(draft.requirements),
      requirementsEn: linesToArray(draft.requirementsEn),
      published: draft.published,
    };
    try {
      const response = await fetch(
        editingId ? `/api/admin/careers/${editingId}` : "/api/admin/careers",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const body = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        setError(body?.error ?? "Enregistrement impossible.");
        return;
      }
      setMessage(editingId ? "Poste mis à jour." : "Poste ajouté.");
      resetForm();
      await load();
    } catch {
      setError("Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function togglePublished(job: CareerJob) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/careers/${job.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !job.published }),
      });
      if (!response.ok) {
        setError("Mise à jour impossible.");
        return;
      }
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(job: CareerJob) {
    if (!confirm(`Supprimer « ${job.title} » ?`)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/careers/${job.id}`, { method: "DELETE" });
      if (!response.ok) {
        setError("Suppression impossible.");
        return;
      }
      if (editingId === job.id) resetForm();
      setMessage("Poste supprimé.");
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function markRead(id: string, read: boolean) {
    await fetch("/api/admin/careers/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, read }),
    });
    setApplications((prev) =>
      prev.map((row) => (row.id === id ? { ...row, read } : row)),
    );
  }

  const unread = applications.filter((row) => !row.read).length;
  const selectedApp =
    applications.find((row) => row.id === selectedAppId) ?? null;

  function genderLabel(value: CareerApplication["gender"] | undefined) {
    if (value === "homme") return "Homme";
    if (value === "femme") return "Femme";
    if (value === "autre") return "Autre";
    return "Non précisé";
  }

  function formatRange(
    startDate?: string,
    endDate?: string,
    ongoing?: boolean,
  ) {
    if (ongoing) return `${startDate || "?"} → aujourd’hui`;
    return [startDate, endDate].filter(Boolean).join(" → ") || "—";
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[1.45rem] font-semibold tracking-[-0.03em]">Carrières</h2>
          <p className="mt-2 text-[14px] text-black/50">
            Postes publiés sur le site et candidatures reçues.
          </p>
        </div>
        <BubbleButton type="button" variant="secondary" size="compact" onClick={() => void load()}>
          Actualiser
        </BubbleButton>
      </div>

      <div className="mt-5 flex gap-2">
        <BubbleButton
          type="button"
          variant={tab === "jobs" ? "primary" : "secondary"}
          size="compact"
          onClick={() => setTab("jobs")}
        >
          Postes
        </BubbleButton>
        <BubbleButton
          type="button"
          variant={tab === "applications" ? "primary" : "secondary"}
          size="compact"
          onClick={() => setTab("applications")}
        >
          Candidatures{unread > 0 ? ` (${unread})` : ""}
        </BubbleButton>
      </div>

      {tab === "applications" ? (
        <section className="mt-6">
          {loading ? (
            <p className="text-[14px] text-black/40">Chargement…</p>
          ) : applications.length === 0 ? (
            <p className="text-[14px] text-black/40">Aucune candidature pour le moment.</p>
          ) : (
            <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
              <ul
                className={`divide-y divide-black/6 rounded-2xl border border-black/8 bg-white ${
                  selectedApp ? "max-lg:hidden" : ""
                }`}
              >
                {applications.map((row) => (
                  <li key={row.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAppId(row.id);
                        scrollAdminToTop();
                        if (!row.read) void markRead(row.id, true);
                      }}
                      className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                        selectedAppId === row.id ? "bg-black/[0.04]" : "hover:bg-black/[0.02]"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold">
                          {row.firstName} {row.lastName}
                          {!row.read ? (
                            <span className="ml-2 text-[11px] font-medium text-emerald-700">
                              Nouveau
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-0.5 text-[12px] text-black/45">
                          {row.jobTitle} · {row.email}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>

              <div
                className={`rounded-2xl border border-black/8 bg-white p-4 sm:p-5 ${
                  selectedApp ? "" : "max-lg:hidden"
                }`}
              >
                {!selectedApp ? (
                  <p className="text-[14px] text-black/40">
                    Sélectionne une candidature pour voir tous les détails.
                  </p>
                ) : (
                  <div className="space-y-5">
                    <AdminMobileBack
                      label="Candidatures"
                      onClick={() => setSelectedAppId(null)}
                    />
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-[1.15rem] font-semibold tracking-[-0.02em]">
                          {selectedApp.firstName} {selectedApp.lastName}
                        </h3>
                        <p className="mt-1 text-[13px] text-black/50">{selectedApp.jobTitle}</p>
                      </div>
                      <BubbleButton
                        type="button"
                        variant="secondary"
                        size="compact"
                        onClick={() => void markRead(selectedApp.id, !selectedApp.read)}
                      >
                        {selectedApp.read ? "Marquer non lu" : "Marquer lu"}
                      </BubbleButton>
                    </div>

                    <dl className="grid gap-2 text-[13px] sm:grid-cols-2">
                      <div>
                        <dt className="text-black/40">Courriel</dt>
                        <dd className="font-medium">{selectedApp.email}</dd>
                      </div>
                      <div>
                        <dt className="text-black/40">Téléphone</dt>
                        <dd className="font-medium">{selectedApp.phone}</dd>
                      </div>
                      <div>
                        <dt className="text-black/40">Résidence</dt>
                        <dd className="font-medium">{selectedApp.city || "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-black/40">Sexe</dt>
                        <dd className="font-medium">{genderLabel(selectedApp.gender)}</dd>
                      </div>
                      <div>
                        <dt className="text-black/40">Autorisé Canada</dt>
                        <dd className="font-medium">
                          {selectedApp.authorizedCanada ? "Oui" : "Non"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-black/40">Permis</dt>
                        <dd className="font-medium">
                          {selectedApp.hasLicense ? "Oui" : "Non"}
                        </dd>
                      </div>
                    </dl>

                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-black/40">
                        Documents
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3 text-[13px]">
                        <a
                          href={selectedApp.cvUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="underline underline-offset-2"
                        >
                          {selectedApp.cvName || "CV"}
                        </a>
                        {selectedApp.coverLetterUrl ? (
                          <a
                            href={selectedApp.coverLetterUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="underline underline-offset-2"
                          >
                            {selectedApp.coverLetterName || "Lettre"}
                          </a>
                        ) : null}
                      </div>
                    </div>

                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-black/40">
                        Expérience
                      </p>
                      {(selectedApp.workExperience?.length ?? 0) > 0 ? (
                        <ul className="mt-2 space-y-3">
                          {selectedApp.workExperience.map((item, index) => (
                            <li key={`${selectedApp.id}-work-${index}`} className="text-[13px]">
                              <p className="font-medium">
                                {[item.title, item.company].filter(Boolean).join(" @ ") ||
                                  `Expérience ${index + 1}`}
                              </p>
                              <p className="text-black/45">
                                {formatRange(item.startDate, item.endDate, item.ongoing)}
                              </p>
                              {item.details ? (
                                <p className="mt-1 whitespace-pre-wrap text-black/60">
                                  {item.details}
                                </p>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 whitespace-pre-wrap text-[13px] text-black/55">
                          {selectedApp.experience || "—"}
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-black/40">
                        Éducation
                      </p>
                      {(selectedApp.educationEntries?.length ?? 0) > 0 ? (
                        <ul className="mt-2 space-y-3">
                          {selectedApp.educationEntries.map((item, index) => (
                            <li key={`${selectedApp.id}-edu-${index}`} className="text-[13px]">
                              <p className="font-medium">
                                {[item.program, item.school].filter(Boolean).join(" — ") ||
                                  `Formation ${index + 1}`}
                              </p>
                              <p className="text-black/45">
                                {formatRange(item.startDate, item.endDate, item.ongoing)}
                              </p>
                              {item.details ? (
                                <p className="mt-1 whitespace-pre-wrap text-black/60">
                                  {item.details}
                                </p>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 whitespace-pre-wrap text-[13px] text-black/55">
                          {selectedApp.education || "—"}
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-black/40">
                        Message
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-[13px] text-black/65">
                        {selectedApp.message || "—"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-black/40">
                        Infos supplémentaires
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-[13px] text-black/65">
                        {selectedApp.additionalInfo || "—"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      ) : (
        <>
          {!mobileJobForm ? (
            <BubbleButton
              type="button"
              variant="primary"
              className="mt-6 h-11 w-full lg:hidden"
              onClick={() => {
                setEditingId(null);
                setDraft(emptyDraft);
                setMobileJobForm(true);
              }}
            >
              Nouveau poste
            </BubbleButton>
          ) : null}
          <form
            onSubmit={(event) => void onSubmit(event)}
            className={`mt-6 space-y-3 rounded-2xl border border-black/8 bg-white p-4 sm:p-5 ${
              mobileJobForm ? "" : "max-lg:hidden"
            }`}
          >
            <AdminMobileBack label="Postes" onClick={resetForm} />
            <p className="text-[13px] font-semibold text-black/55">
              {editingId ? "Modifier le poste" : "Nouveau poste"}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-[13px] font-medium text-black/70">
                Titre (FR)
                <input
                  required
                  value={draft.title}
                  onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70">
                Title (EN)
                <input
                  value={draft.titleEn}
                  onChange={(e) => setDraft((d) => ({ ...d, titleEn: e.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70">
                Type (FR)
                <input
                  value={draft.type}
                  onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70">
                Type (EN)
                <input
                  value={draft.typeEn}
                  onChange={(e) => setDraft((d) => ({ ...d, typeEn: e.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70">
                Domaine (FR)
                <input
                  value={draft.domain}
                  onChange={(e) => setDraft((d) => ({ ...d, domain: e.target.value }))}
                  placeholder="ex. Vitre teintée"
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70">
                Domain (EN)
                <input
                  value={draft.domainEn}
                  onChange={(e) => setDraft((d) => ({ ...d, domainEn: e.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70 sm:col-span-2">
                Lieu
                <input
                  value={draft.place}
                  onChange={(e) => setDraft((d) => ({ ...d, place: e.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70 sm:col-span-2">
                Résumé (FR)
                <textarea
                  rows={3}
                  value={draft.summary}
                  onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70 sm:col-span-2">
                Summary (EN)
                <textarea
                  rows={3}
                  value={draft.summaryEn}
                  onChange={(e) => setDraft((d) => ({ ...d, summaryEn: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70 sm:col-span-2">
                Avantages (FR, une ligne = un point)
                <textarea
                  rows={4}
                  value={draft.benefits}
                  onChange={(e) => setDraft((d) => ({ ...d, benefits: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70 sm:col-span-2">
                Benefits (EN)
                <textarea
                  rows={4}
                  value={draft.benefitsEn}
                  onChange={(e) => setDraft((d) => ({ ...d, benefitsEn: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70 sm:col-span-2">
                Profil (FR, une ligne = un point)
                <textarea
                  rows={4}
                  value={draft.requirements}
                  onChange={(e) => setDraft((d) => ({ ...d, requirements: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
              <label className="text-[13px] font-medium text-black/70 sm:col-span-2">
                Profile (EN)
                <textarea
                  rows={4}
                  value={draft.requirementsEn}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, requirementsEn: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-black/30"
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-[13px] font-medium text-black/70">
              <input
                type="checkbox"
                checked={draft.published}
                onChange={(e) => setDraft((d) => ({ ...d, published: e.target.checked }))}
                className="size-4 rounded border-black/20"
              />
              Publié sur le site
            </label>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex h-11 items-center justify-center rounded-full bg-black px-5 text-[13px] font-medium text-white disabled:opacity-45"
              >
                {editingId ? "Enregistrer" : "Ajouter"}
              </button>
              {editingId ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={resetForm}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-black/12 px-5 text-[13px] font-medium disabled:opacity-45"
                >
                  Annuler
                </button>
              ) : null}
            </div>
            {error ? <p className="text-[13px] text-red-600">{error}</p> : null}
            {message ? <p className="text-[13px] text-black/55">{message}</p> : null}
          </form>

          <section className={`mt-8 ${mobileJobForm ? "max-lg:hidden" : ""}`}>
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-black/40">
              Postes ({jobs.length})
            </h3>
            {loading ? (
              <p className="mt-3 text-[14px] text-black/40">Chargement…</p>
            ) : jobs.length === 0 ? (
              <p className="mt-3 text-[14px] text-black/40">Aucun poste pour le moment.</p>
            ) : (
              <ul className="mt-3 divide-y divide-black/6 rounded-2xl border border-black/8 bg-white">
                {jobs.map((job) => (
                  <li
                    key={job.id}
                    className="flex flex-wrap items-start justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold">{job.title}</p>
                      <p className="mt-0.5 text-[12px] text-black/45">
                        {job.type} · {job.domain} · {job.place}
                        {job.published ? (
                          <span className="ml-2 text-emerald-700">Live</span>
                        ) : (
                          <span className="ml-2 text-black/35">Brouillon</span>
                        )}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-1.5">
                      <BubbleButton
                        type="button"
                        variant="secondary"
                        size="compact"
                        disabled={busy}
                        onClick={() => startEdit(job)}
                      >
                        Éditer
                      </BubbleButton>
                      <BubbleButton
                        type="button"
                        variant="secondary"
                        size="compact"
                        disabled={busy}
                        onClick={() => void togglePublished(job)}
                      >
                        {job.published ? "Dépublier" : "Publier"}
                      </BubbleButton>
                      <BubbleButton
                        type="button"
                        variant="secondary"
                        size="compact"
                        disabled={busy}
                        onClick={() => void onDelete(job)}
                      >
                        Supprimer
                      </BubbleButton>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
