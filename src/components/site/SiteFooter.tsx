import type { LangKey, PageRoute } from "@/i18n";
import {
  changelogPath,
  docsPath,
  langPath,
  languages,
  legalPath,
  pluginsPath,
  routePath,
  t,
} from "@/i18n";
import { OxideMark } from "./OxideMark";

interface SiteFooterProps {
  lang: LangKey;
  pageRoute?: PageRoute;
}

export function SiteFooter({ lang, pageRoute = "home" }: SiteFooterProps) {
  const i = t(lang);
  const year = new Date().getFullYear();

  return (
    <footer className="ox-footer">
      <div className="ox-frame">
        <div className="ox-footer__inner">
          <div className="ox-footer__top">
            <a href={langPath(lang)} className="ox-brand">
              <span className="ox-brand__mark" aria-hidden="true">
                <OxideMark width={15} height={19} />
              </span>
              <span>OxideTerm</span>
            </a>

            <nav className="ox-footer__links">
              <a href={pluginsPath(lang)}>{i.nav.plugins}</a>
              <a href={changelogPath(lang)}>{i.nav.changelog}</a>
              <a href={docsPath(lang)}>{i.footer.docs}</a>
              <a href={`${docsPath(lang)}faq/`}>FAQ</a>
              <a href="https://github.com/AnalyseDeCircuit/oxideterm">{i.footer.source}</a>
              <a href={legalPath(lang)}>{i.footer.compliance}</a>
              <a href="https://www.gnu.org/licenses/gpl-3.0.html">GPL-3.0</a>
            </nav>
          </div>

          <nav className="ox-footer__langs" aria-label={i.footer.language}>
            {languages.map((language) => (
              <a
                key={language.key}
                href={routePath(pageRoute, language.key)}
                className={language.key === lang ? "is-active" : undefined}
              >
                {language.label}
              </a>
            ))}
          </nav>

          <div className="ox-footer__meta">
            <span>© {year} OxideTerm</span>
            <span>{i.footer.built_with}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
