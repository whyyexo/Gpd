import { ProjectCard } from "@/components/projects/ProjectCard";
import { brandFromSlug } from "@/data/car-brands";
import { getLocale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/messages";
import { listPublishedByBrand } from "@/lib/projects/store";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ brand: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand: slug } = await params;
  const brand = brandFromSlug(slug);
  if (!brand) return { title: "Marque" };
  return {
    title: brand,
    description: `Projets ${brand} réalisés par Passiondynamik.`,
  };
}

export default async function BrandProjectsPage({ params }: Props) {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const { brand: slug } = await params;
  const brand = brandFromSlug(slug);
  if (!brand) notFound();

  const projects = await listPublishedByBrand(brand);

  return (
    <main className="flex-1 bg-[var(--surface-pale)] px-5 py-12 text-black sm:px-8 sm:py-16 lg:px-10">
      <div className="mx-auto w-full max-w-[1400px]">
        <p className="text-[13px] font-medium tracking-[0.08em] text-black/40 uppercase">
          {t("project.brand")}
        </p>
        <h1 className="mt-2 text-[2.2rem] font-semibold tracking-[-0.04em] sm:text-[3rem]">
          {brand}
        </h1>
        <p className="mt-3 max-w-md text-[15px] text-black/55">
          {t("project.brandLead").replace("{brand}", brand)}
        </p>

        {projects.length === 0 ? (
          <p className="mt-12 text-[15px] text-black/45">
            {t("project.brandEmpty").replace("{brand}", brand)}
          </p>
        ) : (
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
