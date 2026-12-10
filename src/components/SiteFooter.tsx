"use client";

import { BrandLogo } from "@/components/BrandLogo";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { LanguageDropdown } from "@/components/LanguageDropdown";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/contact";
import type { MessageKey } from "@/lib/i18n/messages";
import type { ReactNode } from "react";
import Link from "next/link";

function links(
  t: (key: MessageKey) => string,
  items: { key: MessageKey; href: string }[],
) {
  return items.map((item) => ({ label: t(item.key), href: item.href }));
}

const linkUnderlineClass =
  "relative inline-block text-[13px] text-white/55 transition-colors hover:text-white after:absolute after:right-0 after:bottom-0 after:left-0 after:h-px after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100";

function FooterLink({
  href,
  children,
  external,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
}) {
  if (external) {
    return (
      <a href={href} className={linkUnderlineClass}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={linkUnderlineClass}>
      {children}
    </Link>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { label: string; href: string }[];
}) {
  return (
    <div>
      <p className="text-[13px] font-semibold tracking-[-0.01em] text-white">
        {title}
      </p>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <FooterLink href={link.href}>{link.label}</FooterLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const { locale, t, setLocale } = useI18n();
  const serviceLinks = links(t, [
    { key: "nav.ppf", href: "/services/ppf" },
    { key: "nav.ceramic", href: "/services/nano-ceramique" },
    { key: "nav.polish", href: "/services/polissage" },
    { key: "nav.detailing", href: "/services/nettoyage-detailing" },
    { key: "nav.headlight", href: "/services/restauration-de-phare" },
    { key: "nav.dsp", href: "/services/dsp" },
    { key: "nav.tint", href: "/services/vitres-teintees" },
    { key: "nav.ozone", href: "/services/traitement-ozone" },
    { key: "footer.config", href: "/soumission" },
  ]);
  const navLinks = links(t, [
    { key: "footer.home", href: "/" },
    { key: "footer.projects", href: "/projets" },
    { key: "footer.events", href: "/events" },
    { key: "footer.training", href: "/formations" },
    { key: "footer.quote", href: "/soumission" },
  ]);
  const companyLinks = links(t, [
    { key: "footer.about", href: "/company/about" },
    { key: "footer.contact", href: "/company/contact" },
    { key: "footer.careers", href: "/company/careers" },
    { key: "footer.privacy", href: "/legal/privacy" },
    { key: "footer.terms", href: "/legal/terms" },
    { key: "footer.cookies", href: "/legal/cookies" },
  ]);

  return (
    <footer className="relative z-10 -mt-10 rounded-t-2xl bg-black px-5 pt-14 pb-10 text-white sm:-mt-14 sm:rounded-t-3xl sm:px-8 sm:pt-16 sm:pb-12 lg:px-10">
      <div className="mx-auto w-full max-w-[1400px]">
        <div
          data-reveal-stagger
          className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8"
        >
          <div data-reveal-item className="lg:col-span-3">
            <BrandLogo height={56} href="/" />
            <p className="mt-3 max-w-[16rem] text-[13px] leading-relaxed text-white/45">
              {t("footer.blurb")}
            </p>
            <div className="mt-5">
              <LanguageDropdown
                locale={locale}
                onChange={(code) => void setLocale(code)}
              />
            </div>
          </div>

          <div data-reveal-item className="lg:col-span-2">
            <FooterColumn title={t("footer.services")} links={serviceLinks} />
          </div>

          <div data-reveal-item className="lg:col-span-2">
            <FooterColumn title={t("footer.explore")} links={navLinks} />
          </div>

          <div data-reveal-item className="lg:col-span-2">
            <FooterColumn title={t("footer.company")} links={companyLinks} />
          </div>

          <div data-reveal-item className="lg:col-span-3">
            <p className="text-[13px] font-semibold tracking-[-0.01em] text-white">
              {t("footer.reach")}
            </p>
            <ul className="mt-4 space-y-3 text-[13px] text-white/55">
              <li className="max-w-[16rem] leading-relaxed">
                8007 Avenue Émilien-Letarte
                <br />
                Saint-Hyacinthe, QC, Canada
              </li>
              <li>
                <FooterLink href="tel:+15147997175" external>
                  514-799-7175
                </FooterLink>
              </li>
              <li>
                <FooterLink href={CONTACT_MAILTO} external>
                  {CONTACT_EMAIL}
                </FooterLink>
              </li>
              <li className="leading-relaxed">
                <p className="text-white/70">{t("footer.hoursTitle")}</p>
                <p className="mt-1.5">{t("footer.hoursWeek")}</p>
                <p>{t("footer.hoursSat")}</p>
                <p>{t("footer.hoursSun")}</p>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-[12px] text-white/35 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Groupe Passion-Dynamik · Passion Detailing · Fireball
            Canada · Dynamik Esthétique. {t("footer.rights")}
          </p>
          <div className="flex flex-col gap-1 sm:items-end">
            <p>Est. 2014 · Saint-Hyacinthe, Québec</p>
            <p className="text-[11px] text-white/25">
              Construit par{" "}
              <a
                href="https://whyexo.me"
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 transition hover:text-white/45 hover:underline"
              >
                whyexo.me
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
