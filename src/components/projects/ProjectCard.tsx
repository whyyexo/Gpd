import type { CarProject } from "@/lib/projects/types";
import Image from "next/image";
import Link from "next/link";

export function ProjectCard({ project }: { project: CarProject }) {
  const cover = project.cover || project.photos[0]?.src || "";

  return (
    <Link
      href={`/projets/${project.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_8px_28px_rgba(0,0,0,0.06)] transition-transform duration-500 ease-out hover:-translate-y-0.5"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#e4e4e7]">
        {cover ? (
          <Image
            src={cover}
            alt={project.brand ? `${project.brand} ${project.model}` : project.model}
            fill
            sizes="(max-width: 640px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : null}
      </div>
      <div className="px-4 py-4">
        <h3 className="text-[1.05rem] font-semibold tracking-[-0.03em]">
          {project.brand ? `${project.brand} ${project.model}` : project.model}
        </h3>
      </div>
    </Link>
  );
}
