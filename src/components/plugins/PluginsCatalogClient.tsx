"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Package,
  Search,
  X,
} from "lucide-react";
import type { LangKey } from "@/i18n";
import { docsPath, t } from "@/i18n";
import { pluginDescription } from "@/i18n/plugin-descriptions";
import { pluginsRepoUrl } from "@/consts";
import { filledIcon } from "@/lib/icons";
import { PLUGIN_CATEGORIES, type PlatformOs, type PluginCatalog } from "@/lib/plugins";

interface PluginsCatalogClientProps {
  lang: LangKey;
  catalog: PluginCatalog;
}

function osLabel(os: PlatformOs): string {
  if (os === "macos") return "macOS";
  if (os === "windows") return "Windows";
  if (os === "linux") return "Linux";
  return "Other";
}

function osIconHtml(os: PlatformOs): string | null {
  if (os === "macos") return filledIcon("apple", { size: 13 });
  if (os === "windows") return filledIcon("windows", { size: 12 });
  if (os === "linux") return filledIcon("linux", { size: 13 });
  return null;
}

function shortSha(sha: string): string {
  if (!sha) return "";
  return sha.length > 16 ? `${sha.slice(0, 12)}…${sha.slice(-4)}` : sha;
}

export function PluginsCatalogClient({ lang, catalog }: PluginsCatalogClientProps) {
  const p = t(lang).plugins_page;
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [copiedSha, setCopiedSha] = useState<string | null>(null);

  const activeCategories = useMemo(
    () => PLUGIN_CATEGORIES.filter((cat) => (catalog.categoryCounts[cat] ?? 0) > 0),
    [catalog.categoryCounts],
  );

  const indexedPlugins = useMemo(
    () =>
      catalog.plugins.map((plugin) => {
        const description = pluginDescription(plugin, lang);
        const searchHaystack = [
          description,
          p.categories[plugin.primaryCategory],
          plugin.id.startsWith("com.oxideterm.remote-desktop.") && p.search_terms.desktop,
          plugin.primaryCategory === "acp" && p.search_terms.assistant,
          plugin.primaryCategory === "language" && p.search_terms.syntax,
          plugin.name,
          plugin.id,
          plugin.description,
          plugin.author,
          plugin.license,
          ...plugin.tags,
          ...plugin.capabilitiesSummary,
        ]
          .filter(Boolean)
          .join(" ")
          .normalize("NFKC")
          .toLowerCase();
        return { plugin, description, searchHaystack };
      }),
    [catalog.plugins, lang, p],
  );

  const filteredPlugins = useMemo(() => {
    const tokens = query
      .normalize("NFKC")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    return indexedPlugins.filter(({ plugin, searchHaystack }) => {
      const catMatch = activeCategory === "all" || plugin.primaryCategory === activeCategory;
      const queryMatch = tokens.every((tok) => searchHaystack.includes(tok));
      return catMatch && queryMatch;
    });
  }, [indexedPlugins, activeCategory, query]);

  const handleCopySha = async (sha: string) => {
    try {
      await navigator.clipboard.writeText(sha);
      setCopiedSha(sha);
      window.setTimeout(() => {
        setCopiedSha((cur) => (cur === sha ? null : cur));
      }, 1600);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  };

  const resetFilters = () => {
    setQuery("");
    setActiveCategory("all");
  };

  return (
    <>
      <section className="ox-subpage-hero">
        <div className="ox-frame">
          <div className="ox-subpage-head">
            <div className="ox-subpage-head__main">
              <span className="ox-eyebrow">{p.eyebrow}</span>
              <h1>{p.title}</h1>
              <p className="ox-subpage-sub">{p.subtitle}</p>
            </div>
            <div className="ox-subpage-head__actions">
              <a href={`${docsPath(lang)}features/plugins/`} className="ox-btn ox-btn--quiet ox-btn--sm">
                {p.docs_link}
              </a>
              <a
                href={pluginsRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ox-btn ox-btn--ink ox-btn--sm"
              >
                <span>{p.repo_link}</span>
                <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden="true" />
              </a>
            </div>
          </div>

          {catalog.plugins.length > 0 && (
            <div className="ox-subpage-meta">
              <span>
                <strong>{catalog.plugins.length}</strong> {p.count_label}
              </span>
              <span aria-hidden="true">·</span>
              <span>{p.offline_note}</span>
            </div>
          )}
        </div>
      </section>

      <section className="ox-subpage-body">
        <div className="ox-frame">
          {catalog.plugins.length === 0 ? (
            <div className="ox-empty-card">
              <h3>{p.fallback_title}</h3>
              <p>{p.fallback_desc}</p>
              <a
                href={pluginsRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ox-btn ox-btn--orange ox-btn--sm"
              >
                <span>{p.fallback_cta}</span>
                <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden="true" />
              </a>
            </div>
          ) : (
            <>
              <div className="ox-plugins-toolbar">
                <div className="ox-plugins-search">
                  <span className="ox-plugins-search__icon" aria-hidden="true">
                    <Search size={15} strokeWidth={1.8} />
                  </span>
                  <input
                    type="search"
                    className="ox-plugins-search__input"
                    placeholder={p.search_placeholder}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  {query.trim().length > 0 && (
                    <button
                      type="button"
                      className="ox-plugins-search__clear"
                      aria-label={p.reset_filters}
                      onClick={() => setQuery("")}
                    >
                      <X size={14} strokeWidth={1.9} />
                    </button>
                  )}
                </div>

                <div className="ox-plugins-status">
                  {p.showing_label
                    .replace("{shown}", String(filteredPlugins.length))
                    .replace("{total}", String(catalog.plugins.length))}
                </div>

                <div className="ox-filter-pills" role="tablist" aria-label={p.all_categories}>
                  <button
                    type="button"
                    role="tab"
                    className={`ox-filter-pill${activeCategory === "all" ? " is-active" : ""}`}
                    aria-selected={activeCategory === "all"}
                    onClick={() => setActiveCategory("all")}
                  >
                    <span>{p.all_categories}</span>
                    <span className="ox-filter-pill__count">{catalog.plugins.length}</span>
                  </button>
                  {activeCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      className={`ox-filter-pill${activeCategory === cat ? " is-active" : ""}`}
                      aria-selected={activeCategory === cat}
                      onClick={() => setActiveCategory(cat)}
                    >
                      <span>{p.categories[cat]}</span>
                      <span className="ox-filter-pill__count">{catalog.categoryCounts[cat]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {filteredPlugins.length > 0 ? (
                <div className="ox-plugins-grid">
                  {filteredPlugins.map(({ plugin, description }) => {
                    const hasPackages =
                      Boolean(plugin.universalPackage) || plugin.platformGroups.length > 0;
                    const totalTargets = plugin.universalPackage
                      ? 1
                      : plugin.platformGroups.reduce((acc, g) => acc + g.packages.length, 0);

                    return (
                      <article key={plugin.id} className="ox-plugin-card">
                        <div className="ox-plugin-card__top">
                          <span className="ox-plugin-cat">
                            {p.categories[plugin.primaryCategory]}
                          </span>
                          <div className="ox-plugin-badges">
                            <span className="ox-mono-pill">v{plugin.version}</span>
                            {plugin.minOxideTerm && (
                              <span className="ox-mono-pill ox-mono-pill--muted" title={p.requires}>
                                OxideTerm {plugin.minOxideTerm}
                              </span>
                            )}
                            {plugin.license &&
                              (plugin.licenseUrl ? (
                                <a
                                  href={plugin.licenseUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="ox-mono-pill ox-mono-pill--link"
                                >
                                  {plugin.license}
                                </a>
                              ) : (
                                <span className="ox-mono-pill ox-mono-pill--muted">
                                  {plugin.license}
                                </span>
                              ))}
                          </div>
                        </div>

                        <div className="ox-plugin-card__body">
                          <div className="ox-plugin-card__title-row">
                            <h3>{plugin.name}</h3>
                            <span className="ox-plugin-card__author">{plugin.author}</span>
                          </div>
                          <code className="ox-plugin-card__id">{plugin.id}</code>
                          <p className="ox-plugin-card__desc">{description}</p>

                          {description === plugin.description &&
                            plugin.capabilitiesSummary.length > 0 && (
                              <ul className="ox-plugin-caps">
                                {plugin.capabilitiesSummary.map((cap, idx) => (
                                  <li key={idx}>{cap}</li>
                                ))}
                              </ul>
                            )}
                        </div>

                        <div className="ox-plugin-card__foot">
                          {hasPackages ? (
                            <details className="ox-plugin-pkg">
                              <summary className="ox-plugin-pkg__summary">
                                <span className="ox-plugin-pkg__summary-left">
                                  <Download size={13} strokeWidth={1.9} aria-hidden="true" />
                                  <span>{p.offline_packages}</span>
                                  <span className="ox-plugin-pkg__count">
                                    {plugin.universalPackage
                                      ? p.universal_package
                                      : String(totalTargets)}
                                  </span>
                                </span>
                                <span className="ox-plugin-pkg__chev" aria-hidden="true">
                                  <ChevronDown size={14} strokeWidth={1.8} />
                                </span>
                              </summary>

                              <div className="ox-plugin-pkg__panel">
                                {plugin.universalPackage ? (
                                  <div className="ox-pkg-row">
                                    <div className="ox-pkg-row__info">
                                      <span className="ox-pkg-row__arch">{p.universal_desc}</span>
                                      {plugin.universalPackage.sizeLabel && (
                                        <span className="ox-pkg-row__size">
                                          {plugin.universalPackage.sizeLabel}
                                        </span>
                                      )}
                                    </div>
                                    <div className="ox-pkg-row__actions">
                                      {plugin.universalPackage.checksum && (
                                        <button
                                          type="button"
                                          className={`ox-sha-btn${
                                            copiedSha === plugin.universalPackage.checksum
                                              ? " is-copied"
                                              : ""
                                          }`}
                                          title={`SHA-256: ${plugin.universalPackage.checksum}`}
                                          onClick={() =>
                                            handleCopySha(plugin.universalPackage!.checksum)
                                          }
                                        >
                                          {copiedSha === plugin.universalPackage.checksum ? (
                                            <Check size={12} strokeWidth={2} aria-hidden="true" />
                                          ) : (
                                            <Copy size={12} strokeWidth={1.8} aria-hidden="true" />
                                          )}
                                          <span>
                                            {copiedSha === plugin.universalPackage.checksum
                                              ? p.copied
                                              : shortSha(plugin.universalPackage.checksum)}
                                          </span>
                                        </button>
                                      )}
                                      <a
                                        href={plugin.universalPackage.downloadUrl}
                                        className="ox-btn ox-btn--ink ox-btn--xs"
                                      >
                                        <Download size={13} strokeWidth={1.9} aria-hidden="true" />
                                        <span>{p.download_zip}</span>
                                      </a>
                                    </div>
                                  </div>
                                ) : (
                                  plugin.platformGroups.map((group) => {
                                    const osSvg = osIconHtml(group.os);
                                    return (
                                      <div key={group.os} className="ox-pkg-group">
                                        <div className="ox-pkg-group__head">
                                          {osSvg ? (
                                            <span
                                              aria-hidden="true"
                                              dangerouslySetInnerHTML={{ __html: osSvg }}
                                            />
                                          ) : (
                                            <Package size={14} strokeWidth={1.8} aria-hidden="true" />
                                          )}
                                          <span>{osLabel(group.os)}</span>
                                        </div>
                                        <div className="ox-pkg-group__rows">
                                          {group.packages.map((pkg) => {
                                            const isCopied = copiedSha === pkg.checksum;
                                            return (
                                              <div key={pkg.target} className="ox-pkg-row">
                                                <div className="ox-pkg-row__info">
                                                  <span className="ox-pkg-row__arch">
                                                    {pkg.archLabel}
                                                  </span>
                                                  {pkg.sizeLabel && (
                                                    <span className="ox-pkg-row__size">
                                                      {pkg.sizeLabel}
                                                    </span>
                                                  )}
                                                </div>
                                                <div className="ox-pkg-row__actions">
                                                  {pkg.checksum && (
                                                    <button
                                                      type="button"
                                                      className={`ox-sha-btn${
                                                        isCopied ? " is-copied" : ""
                                                      }`}
                                                      title={`SHA-256: ${pkg.checksum}`}
                                                      onClick={() => handleCopySha(pkg.checksum)}
                                                    >
                                                      {isCopied ? (
                                                        <Check
                                                          size={12}
                                                          strokeWidth={2}
                                                          aria-hidden="true"
                                                        />
                                                      ) : (
                                                        <Copy
                                                          size={12}
                                                          strokeWidth={1.8}
                                                          aria-hidden="true"
                                                        />
                                                      )}
                                                      <span>
                                                        {isCopied ? p.copied : shortSha(pkg.checksum)}
                                                      </span>
                                                    </button>
                                                  )}
                                                  <a
                                                    href={pkg.downloadUrl}
                                                    className="ox-btn ox-btn--quiet ox-btn--xs"
                                                  >
                                                    <Download
                                                      size={13}
                                                      strokeWidth={1.9}
                                                      aria-hidden="true"
                                                    />
                                                    <span>.zip</span>
                                                  </a>
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                            </details>
                          ) : (
                            <span className="ox-plugin-card__nopkg">{p.no_packages}</span>
                          )}

                          {plugin.homepage && (
                            <a
                              href={plugin.homepage}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ox-plugin-source"
                            >
                              <span>{p.source}</span>
                              <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="ox-empty-card">
                  <h3>{p.empty_title}</h3>
                  <p>{p.empty_desc}</p>
                  <button
                    type="button"
                    className="ox-btn ox-btn--quiet ox-btn--sm"
                    onClick={resetFilters}
                  >
                    {p.reset_filters}
                  </button>
                </div>
              )}

              <aside className="ox-offline-guide">
                <div className="ox-offline-guide__head">
                  <Package size={14} strokeWidth={1.8} aria-hidden="true" />
                  <strong>{p.install_guide_title}</strong>
                </div>
                <p>{p.install_guide_steps}</p>
              </aside>
            </>
          )}
        </div>
      </section>
    </>
  );
}
