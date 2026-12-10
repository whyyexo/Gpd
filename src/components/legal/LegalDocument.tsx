import Link from "next/link";
import { LEGAL_NAV, type LegalDoc, type LegalLocale } from "@/data/legal";

export function LegalDocument({
  doc,
  locale,
}: {
  doc: LegalDoc;
  locale: LegalLocale;
}) {
  const en = locale === "en";
  const labels: Record<LegalDoc["slug"], string> = en
    ? { privacy: "Privacy", terms: "Terms", cookies: "Cookies" }
    : { privacy: "Confidentialité", terms: "Conditions", cookies: "Témoins" };

  return (
    <main className="flex-1 bg-[var(--surface-pale)] px-5 py-12 text-black sm:px-8 sm:py-16 lg:px-12">
      <div className="mx-auto grid w-full max-w-[980px] gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[12px] font-medium tracking-[0.08em] text-black/40 uppercase">
            {en ? "Legal" : "Légal"}
          </p>
          <nav className="mt-3 flex flex-col gap-1.5" aria-label={en ? "Legal" : "Légal"}>
            {LEGAL_NAV.map((item) => {
              const active = item.slug === doc.slug;
              return (
                <Link
                  key={item.slug}
                  href={item.href}
                  className={
                    active
                      ? "text-[15px] font-medium text-black"
                      : "text-[15px] font-normal text-black/45 transition hover:text-black"
                  }
                >
                  {labels[item.slug]}
                </Link>
              );
            })}
          </nav>
        </aside>

        <article className="min-w-0">
          <p className="text-[12px] font-medium text-black/40">
            {en ? "Last updated" : "Dernière mise à jour"} · {doc.updated}
          </p>
          <h1 className="mt-3 text-[2rem] font-semibold tracking-[-0.03em] text-black sm:text-[2.35rem]">
            {doc.title}
          </h1>
          {doc.intro ? (
            <p className="mt-5 text-[15px] leading-relaxed text-black/65">{doc.intro}</p>
          ) : null}

          <div className="mt-10 space-y-9">
            {doc.sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-[1.05rem] font-semibold tracking-[-0.02em] text-black">
                  {section.title}
                </h2>
                {section.paragraphs?.map((p, i) => (
                  <p
                    key={`${section.title}-p-${i}`}
                    className="mt-3 text-[15px] leading-relaxed text-black/65"
                  >
                    {p}
                  </p>
                ))}
                {section.bullets?.length ? (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-black/65">
                    {section.bullets.map((item, i) => (
                      <li key={`${section.title}-b-${i}`}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          <p className="mt-14 border-t border-black/8 pt-6 text-[13px] leading-relaxed text-black/40">
            {en
              ? "These pages describe Passiondynamik’s practices. They are not a substitute for advice from your own counsel."
              : "Ces pages décrivent les pratiques de Passiondynamik. Elles ne remplacent pas l’avis de votre propre conseiller juridique."}
          </p>
        </article>
      </div>
    </main>
  );
}
