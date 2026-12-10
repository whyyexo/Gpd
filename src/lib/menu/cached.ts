import { unstable_cache } from "next/cache";
import { formatEventRange, todayInToronto } from "@/lib/events/format";
import { listPublishedEvents } from "@/lib/events/store";
import { listPublishedFormations } from "@/lib/formations/store";
import { coverOf, listPublishedProjects, projectHref } from "@/lib/projects/store";

export type MenuProject = {
  id: string;
  title: string;
  href: string;
  image: string;
};

export type MenuEvent = {
  id: string;
  title: string;
  titleEn?: string;
  subtitle?: string;
  subtitleEn?: string;
  href: string;
  image: string;
};

export type MenuFormation = {
  id: string;
  title: string;
  titleEn?: string;
  subtitle?: string;
  subtitleEn?: string;
  href: string;
  image: string;
};

async function loadMenuPayload() {
  const today = todayInToronto();
  const [projects, events, formations] = await Promise.all([
    listPublishedProjects(),
    listPublishedEvents(),
    listPublishedFormations(),
  ]);

  const menuProjects: MenuProject[] = projects.map((project) => ({
    id: project.id,
    title: project.brand ? `${project.brand} ${project.model}` : project.model,
    href: projectHref(project),
    image: coverOf(project),
  }));

  const menuEvents: MenuEvent[] = events.map((event) => {
    const next =
      event.sessions.find((session) => session.endDate >= today) ??
      event.sessions[0];
    return {
      id: event.id,
      title: event.title,
      titleEn: event.titleEn,
      subtitle: next ? formatEventRange(next.date, next.endDate, "fr") : undefined,
      subtitleEn: next
        ? formatEventRange(next.date, next.endDate, "en")
        : undefined,
      href: `/events/${event.slug}`,
      image: event.image?.trim() || "/hero.jpg",
    };
  });

  const menuFormations: MenuFormation[] = formations
    .filter((formation) => formation.endDate >= today)
    .map((formation) => ({
      id: formation.id,
      title: formation.title,
      titleEn: formation.titleEn,
      subtitle: formatEventRange(formation.date, formation.endDate, "fr"),
      subtitleEn: formatEventRange(formation.date, formation.endDate, "en"),
      href: `/formations#formation-${formation.id}`,
      image: formation.image?.trim() || "/hero.jpg",
    }));

  return { menuProjects, menuEvents, menuFormations };
}

/** Cross-request cache so every force-dynamic page doesn't re-read JSON stores. */
export const getCachedMenuData = unstable_cache(loadMenuPayload, ["site-menu-v1"], {
  revalidate: 60,
});
