import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectHero } from "@/components/projects/ProjectHero";
import { ProjectPhotoSection } from "@/components/projects/ProjectPhotoSection";
import { SiteFooter } from "@/components/SiteFooter";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { brandHref, isCatalogBrand, voirPlusLabel } from "@/data/car-brands";
import { getLocale } from "@/lib/i18n/locale";
import { translate } from "@/lib/i18n/messages";
import {
  coverOf,
  getProjectBySlug,
  heroOf,
  listPublishedProjects,
  shuffleProjects,
} from "@/lib/projects/store";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project || !project.published) return { title: "Projet" };
  return {
    title: project.model,
    description: project.summary || project.model,
  };
}

export default async function ProjectPage({ params }: Props) {
  const locale = await getLocale();
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project || !project.published) notFound();

  const cover = coverOf(project);
  const hero = heroOf(project);
  const done = [...project.services, ...project.extras];
  const processPhotos = project.photos.filter((photo) => photo.kind === "process");
  const resultPhotos = project.photos.filter((photo) => photo.kind !== "process");
  const showBehind = processPhotos.length >= 2;
  const sidePhoto =
    resultPhotos[0]?.src ??
    (showBehind ? undefined : processPhotos[0]?.src) ??
    cover;
  const galleryAlt = (alt: string) => alt || project.model;
  const others = shuffleProjects(
    (await listPublishedProjects()).filter((item) => item.id !== project.id),
  ).slice(0, 3);
  const eyebrow = [project.brand, project.year].filter(Boolean).join(" · ");

  return (
    <main className="flex-1 bg-[var(--surface-pale)] text-black">
      {hero ? (
        <ProjectHero src={hero} alt={project.model} />
      ) : (
        <div className="h-[62vh] min-h-[360px] bg-[#111]" />
      )}

      <article>
        <header className="mx-auto w-full max-w-[760px] px-5 pt-14 pb-4 text-center sm:pt-20">
          {eyebrow ? (
            <p className="text-[13px] font-medium tracking-[0.08em] text-black/40 uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-3 text-[2.6rem] font-semibold tracking-[-0.045em] sm:text-[3.8rem]">
            {project.model}
          </h1>
          {project.summary ? (
            <p className="mx-auto mt-5 max-w-[38rem] text-[16px] leading-relaxed text-black/60 sm:text-[17px]">
              {project.summary}
            </p>
          ) : null}
          {project.brand && isCatalogBrand(project.brand) ? (
            <Link
              href={brandHref(project.brand)}
              className="mt-6 inline-flex text-[13px] font-medium text-black/55 underline-offset-4 hover:text-black hover:underline"
            >
              {voirPlusLabel(project.brand, locale)}
            </Link>
          ) : null}
        </header>

        {done.length > 0 ? (
          <section
            className={`mx-auto grid w-full max-w-[1400px] items-center gap-8 px-5 py-14 sm:px-8 sm:py-20 lg:px-10 ${
              sidePhoto ? "lg:grid-cols-2 lg:gap-16" : ""
            }`}
          >
            {sidePhoto ? (
              <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-[#e4e4e7] sm:rounded-3xl">
                <Image
                  src={sidePhoto}
                  alt={project.model}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            ) : null}
            <div>
              <h2 className="text-[1.7rem] font-semibold tracking-[-0.035em] sm:text-[2.1rem]">
                {t("project.done")}
              </h2>
              <ul className="mt-6 space-y-3">
                {done.map((service) => (
                  <li key={service} className="flex gap-3 text-[16px] leading-snug">
                    <span
                      aria-hidden
                      className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-red)]"
                    />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {showBehind ? (
          <ProjectPhotoSection
            title={t("project.behind")}
            locale={locale}
            aspect="portrait"
            photos={processPhotos.map((photo) => ({
              id: photo.id,
              src: photo.src,
              alt: galleryAlt(photo.alt),
            }))}
          />
        ) : null}

        {resultPhotos.length > 0 ? (
          <div className="py-8 sm:py-10">
            <ProjectPhotoSection
              title={t("project.result")}
              locale={locale}
              aspect="landscape"
              photos={resultPhotos.map((photo) => ({
                id: photo.id,
                src: photo.src,
                alt: galleryAlt(photo.alt),
              }))}
            />
          </div>
        ) : null}

        {others.length > 0 ? (
          <section className="mx-auto w-full max-w-[1400px] px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
            <h2 className="text-[1.7rem] font-semibold tracking-[-0.035em] sm:text-[2.1rem]">
              {t("project.recent")}
            </h2>
            <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((item) => (
                <li key={item.id}>
                  <ProjectCard project={item} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="mx-auto w-full max-w-[1400px] px-5 pt-16 pb-28 text-center sm:pt-20 sm:pb-36">
          <h2 className="text-[1.9rem] font-semibold tracking-[-0.04em] sm:text-[2.4rem]">
            {t("project.ctaTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-black/55">
            {t("project.ctaText")}
          </p>
          <div className="mt-7 flex justify-center">
            <BubbleButton href="/soumission" variant="primary">
              {t("project.cta")}
            </BubbleButton>
          </div>
        </section>
      </article>

      <SiteFooter />
    </main>
  );
}
