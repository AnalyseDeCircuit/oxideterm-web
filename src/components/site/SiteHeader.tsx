"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe, Menu, X } from "lucide-react";
import type { LangKey, PageRoute } from "@/i18n";
import {
  changelogPath,
  docsPath,
  langPath,
  languages,
  pluginsPath,
  routePath,
  t,
} from "@/i18n";
import { OxideMark } from "./OxideMark";
import { ThemeToggle } from "./ThemeToggle";

interface SiteHeaderProps {
  lang: LangKey;
  stars: string | null;
  pageRoute: PageRoute;
}

export function SiteHeader({ lang, stars, pageRoute }: SiteHeaderProps) {
  const i = t(lang);
  const homeBase = langPath(lang);
  const currentLangLabel = languages.find((l) => l.key === lang)?.label ?? "English";

  const [langOpen, setLangOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [activeSection, setActiveSection] = useState("top");

  const langRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const mobileBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (langRef.current && !langRef.current.contains(target)) {
        setLangOpen(false);
      }
      if (
        mobileRef.current &&
        !mobileRef.current.contains(target) &&
        !mobileBtnRef.current?.contains(target)
      ) {
        setMobileOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLangOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveals = Array.from(document.querySelectorAll<HTMLElement>(".ox-reveal"));
    let observer: IntersectionObserver | undefined;
    if (reveals.length > 0) {
      if (prefersReduced || !("IntersectionObserver" in window)) {
        reveals.forEach((el) => el.classList.add("is-visible"));
      } else {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.14, rootMargin: "0px 0px -6% 0px" },
        );
        reveals.forEach((el) => observer?.observe(el));
      }
    }

    let ticking = false;
    const updateScrollUi = () => {
      ticking = false;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, scrollY / maxScroll));
      setScrolled(scrollY > 14);
      setScrollRatio(ratio);

      if (!prefersReduced && window.matchMedia("(min-width: 62rem)").matches) {
        const heroRange = Math.max(1, window.innerHeight);
        const heroProgress = Math.max(0, Math.min(1, scrollY / heroRange));
        const heroEmblem = document.querySelector<HTMLElement>("[data-hero-emblem]");
        const heroProtocols = document.querySelector<HTMLElement>("[data-hero-protocols]");
        if (heroEmblem) {
          const dy = heroProgress * 32;
          const sc = 1 - heroProgress * 0.045;
          heroEmblem.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
        }
        if (heroProtocols) {
          const dy = heroProgress * 14;
          heroProtocols.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
        }
      }

      const pageSections = Array.from(document.querySelectorAll<HTMLElement>("[data-ox-page]"));
      if (pageSections.length > 0) {
        const probe = window.innerHeight * 0.36;
        let current = pageSections[0].dataset.oxPage ?? "top";
        for (const sec of pageSections) {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= probe) {
            current = sec.dataset.oxPage ?? current;
          }
        }
        setActiveSection(current);
      }
    };

    updateScrollUi();
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollUi);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [lang, pageRoute]);

  const navLinkClass = (section: string) =>
    `ox-nav__link${pageRoute === "home" && activeSection === section ? " is-current" : ""}`;

  return (
    <header className={`ox-nav${scrolled ? " is-scrolled" : ""}`} id="ox-nav">
      <div className="ox-nav__inner">
        <a href={homeBase} className="ox-brand">
          <span className="ox-brand__mark" aria-hidden="true">
            <OxideMark width={18} height={22} />
          </span>
          <span>OxideTerm</span>
        </a>

        <nav className="ox-nav__center" aria-label="Primary">
          <a href={`${homeBase}#features`} className={navLinkClass("features")}>
            {i.nav.features}
          </a>
          <a href={`${homeBase}#import`} className={navLinkClass("import")}>
            {i.nav.import}
          </a>
          <a href={`${homeBase}#performance`} className={navLinkClass("performance")}>
            {i.nav.performance}
          </a>
          <a href={`${homeBase}#community`} className={navLinkClass("community")}>
            {i.nav.community}
          </a>
          <a
            href={pluginsPath(lang)}
            className={`ox-nav__link${pageRoute === "plugins" ? " is-active" : ""}`}
          >
            {i.nav.plugins}
          </a>
          <a href={docsPath(lang)} className="ox-nav__link">
            {i.footer.docs}
          </a>
        </nav>

        <div className="ox-nav__actions">
          <a href="https://github.com/AnalyseDeCircuit/oxideterm" className="ox-nav__gh">
            <span>GitHub</span>
            {stars && <span className="ox-nav__stars">{stars}</span>}
          </a>

          <div className="ox-lang" ref={langRef}>
            <button
              type="button"
              className="ox-lang__btn"
              aria-label={i.footer.language}
              aria-expanded={langOpen}
              onClick={() => setLangOpen((prev) => !prev)}
            >
              <Globe size={14} strokeWidth={1.7} aria-hidden="true" />
              <span>{currentLangLabel}</span>
              <ChevronDown size={12} strokeWidth={1.8} aria-hidden="true" />
            </button>
            {langOpen && (
              <div className="ox-lang__menu">
                {languages.map((language) => (
                  <a
                    key={language.key}
                    href={routePath(pageRoute, language.key)}
                    className={`ox-lang__opt${language.key === lang ? " is-active" : ""}`}
                    onClick={() => setLangOpen(false)}
                  >
                    {language.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <ThemeToggle />

          <a href={`${homeBase}#download`} className="ox-nav__cta">
            {i.hero.cta_download}
          </a>
        </div>

        <div className="ox-nav__mobile-actions">
          <ThemeToggle className="ox-theme-btn--mobile" />
          <button
            ref={mobileBtnRef}
            type="button"
            className="ox-nav__menu-btn"
            aria-label={i.showcase.menu}
            aria-controls="mobile-menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <X size={18} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Menu size={18} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div className="ox-scroll-bar" aria-hidden="true">
        <span
          className="ox-scroll-bar__fill"
          style={{ transform: `scaleX(${scrollRatio})` }}
        />
      </div>

      {mobileOpen && (
        <div id="mobile-menu" className="ox-mobile-nav" ref={mobileRef}>
          <div className="ox-mobile-nav__inner">
            <a
              href={`${homeBase}#features`}
              className="ox-mobile-nav__link"
              onClick={() => setMobileOpen(false)}
            >
              {i.nav.features}
            </a>
            <a
              href={`${homeBase}#import`}
              className="ox-mobile-nav__link"
              onClick={() => setMobileOpen(false)}
            >
              {i.nav.import}
            </a>
            <a
              href={`${homeBase}#performance`}
              className="ox-mobile-nav__link"
              onClick={() => setMobileOpen(false)}
            >
              {i.nav.performance}
            </a>
            <a
              href={`${homeBase}#community`}
              className="ox-mobile-nav__link"
              onClick={() => setMobileOpen(false)}
            >
              {i.nav.community}
            </a>
            <a
              href={pluginsPath(lang)}
              className={`ox-mobile-nav__link${pageRoute === "plugins" ? " is-active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              {i.nav.plugins}
            </a>
            <a
              href={docsPath(lang)}
              className="ox-mobile-nav__link"
              onClick={() => setMobileOpen(false)}
            >
              {i.footer.docs}
            </a>
            <a
              href={changelogPath(lang)}
              className={`ox-mobile-nav__link${pageRoute === "changelog" ? " is-active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              {i.nav.changelog}
            </a>
            <a
              href="https://github.com/AnalyseDeCircuit/oxideterm"
              className="ox-mobile-nav__link"
              onClick={() => setMobileOpen(false)}
            >
              GitHub{stars ? ` · ${stars}` : ""}
            </a>
            <details className="ox-mobile-nav__langs">
              <summary>
                {i.footer.language} ({currentLangLabel})
              </summary>
              <div className="ox-mobile-nav__lang-grid">
                {languages.map((language) => (
                  <a
                    key={language.key}
                    href={routePath(pageRoute, language.key)}
                    className={`ox-mobile-nav__link${language.key === lang ? " is-active" : ""}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    {language.label}
                  </a>
                ))}
              </div>
            </details>
            <a
              href={`${homeBase}#download`}
              className="ox-btn ox-btn--orange"
              style={{ marginTop: "0.75rem" }}
              onClick={() => setMobileOpen(false)}
            >
              {i.hero.cta_download}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
