import { FinalCta } from "@/components/services/FinalCta";
import { GoogleReviewsRail } from "@/components/services/GoogleReviewsRail";
import { ServiceStory } from "@/components/services/ServiceStory";
import { SiteFooter } from "@/components/SiteFooter";
import { getServicePage } from "@/data/service-pages";
import { nextPublishedSession } from "@/lib/formations/store";
import { getLocale } from "@/lib/i18n/locale";
import { listPublishedProjects } from "@/lib/projects/store";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getServicePage(slug);
  const locale = await getLocale();
  if (!page) return { title: "Service" };
  const copy = page[locale];
  return { title: copy.title, description: copy.lead };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const page = getServicePage(slug);
  if (!page) notFound();
  const locale = await getLocale();
  const copy = page[locale];
  const next = await nextPublishedSession();
  const projects = await listPublishedProjects();

  return (
    <>
      <ServiceStory
        title={copy.title}
        lead={copy.lead}
        intro={copy.intro}
        steps={copy.steps}
        image={page.image}
        processImages={page.processImages}
        locale={locale}
        nextFormation={
          next
            ? {
                title: locale === "en" ? next.titleEn : next.title,
                date: next.date,
                endDate: next.endDate,
              }
            : null
        }
        projects={projects.map((project) => ({ ...project, photos: [] }))}
      />
      <GoogleReviewsRail locale={locale} />
      <FinalCta locale={locale} />
      <SiteFooter />
    </>
  );
}
