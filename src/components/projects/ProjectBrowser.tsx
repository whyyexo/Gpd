"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

export type ListedProject = {
  id: string;
  href: string;
  title: string;
  cover: string;
  summary: string;
  brand: string;
  model: string;
  year: string;
  services: string[];
};

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

export function ProjectBrowser({
  projects,
  placeholder,
  emptyLabel,
}: {
  projects: ListedProject[];
  placeholder: string;
  emptyLabel: string;
}) {
  const [query, setQuery] = useState("");
  const needle = fold(query.trim());
  const listed = useMemo(() => {
    if (!needle) return projects;
    return projects.filter((project) =>
      fold(
        [project.brand, project.model, project.year, ...project.services]
          .filter(Boolean)
          .join(" "),
      ).includes(needle),
    );
  }, [needle, projects]);

  return (
    <>
      <label className="mt-6 block max-w-md">
        <span className="sr-only">{placeholder}</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-full border border-black/10 bg-white px-4 text-[15px] outline-none placeholder:text-black/35 focus:border-black/30"
        />
      </label>

      {listed.length === 0 ? (
        <p className="mt-12 text-[15px] text-black/45">{emptyLabel}</p>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {listed.map((project) => (
            <li key={project.id}>
              <Link
                href={project.href}
                className="group flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_6px_24px_rgba(0,0,0,0.07)] transition-transform duration-500 ease-out hover:-translate-y-0.5"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#e8e8ea]">
                  {project.cover ? (
                    <Image
                      src={project.cover}
                      alt={project.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col px-4 pt-4 pb-4">
                  <h2 className="text-[1.05rem] font-semibold tracking-[-0.025em] sm:text-[1.15rem]">
                    {project.title}
                  </h2>
                  {project.summary ? (
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-black/55">
                      {project.summary}
                    </p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
