import { ProjectBrowser } from "@/components/projects/ProjectBrowser";
import { getLocale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/messages";
import { coverOf, listPublishedProjects, projectHref } from "@/lib/projects/store";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projets",
  description: "Réalisations Passiondynamik.",
};

export default async function ProjectsPage() {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const projects = await listPublishedProjects();

  return (
    <main className="flex-1 bg-[var(--surface-pale)] px-3 py-12 text-black sm:px-5 sm:py-16">
      <div className="mx-auto w-full max-w-[1400px]">
        <h1 className="text-[1.7rem] font-semibold tracking-[-0.03em] sm:text-[2.1rem]">
          {t("project.all")}
        </h1>
        <p className="mt-2 max-w-md text-[15px] text-black/55">
          {t("project.cars")}
        </p>

        {projects.length === 0 ? (
          <p className="mt-12 text-[15px] text-black/45">{t("project.empty")}</p>
        ) : (
          <ProjectBrowser
            placeholder={t("project.search")}
            emptyLabel={t("project.searchEmpty")}
            projects={projects.map((project) => ({
              id: project.id,
              href: projectHref(project),
              title: project.brand ? `${project.brand} ${project.model}` : project.model,
              cover: coverOf(project),
              summary: project.summary,
              brand: project.brand,
              model: project.model,
              year: project.year,
              services: project.services,
            }))}
          />
        )}
      </div>
    </main>
  );
}
