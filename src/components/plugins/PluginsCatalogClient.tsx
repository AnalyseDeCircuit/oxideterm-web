"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Copy,
  Download,
  Package,
  Search,
  Shield,
  X,
} from "lucide-react";
import type { LangKey } from "@/i18n";
import { docsPath, t } from "@/i18n";
import { pluginDescription } from "@/i18n/plugin-descriptions";
import { pluginsRepoUrl } from "@/consts";
import { filledIcon } from "@/lib/icons";
import {
  PLUGIN_CATEGORIES,
  type PlatformOs,
  type PluginCatalog,
  type PluginEntry,
} from "@/lib/plugins";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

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

function drawerLabels(lang: LangKey) {
  if (lang === "zh-hans") {
    return {
      details: "详情与下载",
      capabilities: "能力与权限",
      close: "关闭详情",
      shortcutHint: "按 / 搜索",
    };
  }
  if (lang === "zh-hant") {
    return {
      details: "詳情與下載",
      capabilities: "能力與權限",
      close: "關閉詳情",
      shortcutHint: "按 / 搜尋",
    };
  }
  return {
    details: "Details & Downloads",
    capabilities: "Capabilities",
    close: "Close details",
    shortcutHint: "Press / to search",
  };
}

export function PluginsCatalogClient({ lang, catalog }: PluginsCatalogClientProps) {
  const p = t(lang).plugins_page;
  const ui = drawerLabels(lang);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [copiedSha, setCopiedSha] = useState<string | null>(null);
  const [selectedPlugin, setSelectedPlugin] = useState<{
    plugin: PluginEntry;
    description: string;
  } | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedPlugin) {
        setSelectedPlugin(null);
        return;
      }
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === "/" && !isEditable && !selectedPlugin) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedPlugin]);

  useEffect(() => {
    if (!selectedPlugin) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [selectedPlugin]);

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
      {/* Subpage Hero */}
      <section className="border-b border-rule bg-paper-2 pt-[calc(var(--ox-nav-h)+2.75rem)] pb-8">
        <div className="ox-frame">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-block font-mono text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-brand">
                {p.eyebrow}
              </span>
              <h1 className="font-serif text-[clamp(2rem,4vw,3rem)] font-bold tracking-tight text-ink">
                {p.title}
              </h1>
              <p className="text-[1rem] text-ink-2">{p.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={`${docsPath(lang)}features/plugins/`}
                className="ox-btn ox-btn--quiet ox-btn--sm"
              >
                {p.docs_link}
              </a>
              <a
                href={pluginsRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ox-btn ox-btn--ink ox-btn--sm"
              >
                <span>{p.repo_link}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {catalog.plugins.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5 font-mono text-[0.78rem] text-muted-ink">
              <span>
                <strong className="font-semibold text-ink">{catalog.plugins.length}</strong>{" "}
                {p.count_label}
              </span>
              <span aria-hidden="true">·</span>
              <span>{p.offline_note}</span>
            </div>
          )}
        </div>
      </section>

      {/* Catalog Body */}
      <section className="bg-paper py-10 pb-20">
        <div className="ox-frame">
          {catalog.plugins.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-rule bg-paper-2 p-8 text-center">
              <h3 className="font-serif text-xl font-bold text-ink">{p.fallback_title}</h3>
              <p className="mt-2 text-sm text-ink-2">{p.fallback_desc}</p>
              <a
                href={pluginsRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ox-btn ox-btn--orange ox-btn--sm mt-5"
              >
                <span>{p.fallback_cta}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Search + Category Pills Toolbar */}
              <div className="space-y-3.5 rounded-2xl border border-rule bg-paper-2 p-4 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative min-w-[16rem] flex-1 max-w-md">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-ink"
                      aria-hidden="true"
                    />
                    <Input
                      ref={searchInputRef}
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={p.search_placeholder}
                      aria-label={p.search_placeholder}
                      autoComplete="off"
                      spellCheck={false}
                      className="h-10 rounded-xl border-rule bg-paper pl-9 pr-16 text-sm text-ink placeholder:text-muted-ink"
                    />
                    {query.trim().length > 0 ? (
                      <button
                        type="button"
                        aria-label={p.reset_filters}
                        onClick={() => setQuery("")}
                        className="absolute top-1/2 right-2.5 inline-grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-ink transition-colors hover:bg-paper-3 hover:text-ink cursor-pointer"
                      >
                        <X className="size-3.5" aria-hidden="true" />
                      </button>
                    ) : (
                      <kbd
                        title={ui.shortcutHint}
                        className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-rule bg-paper-2 px-1.5 py-0.5 font-mono text-[0.68rem] text-muted-ink sm:inline-block"
                      >
                        /
                      </kbd>
                    )}
                  </div>

                  <div className="font-mono text-[0.78rem] text-muted-ink tabular-nums">
                    {p.showing_label
                      .replace("{shown}", String(filteredPlugins.length))
                      .replace("{total}", String(catalog.plugins.length))}
                  </div>
                </div>

                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="tablist"
                  aria-label={p.all_categories}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === "all"}
                    onClick={() => setActiveCategory("all")}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.78rem] font-medium transition-all cursor-pointer ${
                      activeCategory === "all"
                        ? "border-ink bg-ink text-[var(--ox-btn-ink-fg)]"
                        : "border-rule bg-paper text-ink-2 hover:border-rule-hover hover:text-ink"
                    }`}
                  >
                    <span>{p.all_categories}</span>
                    <span className="font-mono text-[0.7rem] opacity-75 tabular-nums">
                      {catalog.plugins.length}
                    </span>
                  </button>
                  {activeCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={activeCategory === cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.78rem] font-medium transition-all cursor-pointer ${
                        activeCategory === cat
                          ? "border-ink bg-ink text-[var(--ox-btn-ink-fg)]"
                          : "border-rule bg-paper text-ink-2 hover:border-rule-hover hover:text-ink"
                      }`}
                    >
                      <span>{p.categories[cat]}</span>
                      <span className="font-mono text-[0.7rem] opacity-75 tabular-nums">
                        {catalog.categoryCounts[cat]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Clean, uniform card grid */}
              {filteredPlugins.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filteredPlugins.map(({ plugin, description }) => {
                    const hasPackages =
                      Boolean(plugin.universalPackage) || plugin.platformGroups.length > 0;
                    const totalTargets = plugin.universalPackage
                      ? 1
                      : plugin.platformGroups.reduce((acc, g) => acc + g.packages.length, 0);

                    return (
                      <article
                        key={plugin.id}
                        onClick={() => setSelectedPlugin({ plugin, description })}
                        className="group flex flex-col justify-between gap-4 rounded-2xl border border-rule bg-paper-2 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-[0_18px_40px_-24px_var(--ox-shadow-lg)] cursor-pointer"
                      >
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <Badge
                              variant="secondary"
                              className="rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[0.68rem] font-medium text-ink-2"
                            >
                              {p.categories[plugin.primaryCategory]}
                            </Badge>
                            <div className="flex items-center gap-1.5 font-mono text-[0.7rem] text-muted-ink">
                              <span className="rounded bg-paper px-1.5 py-0.5 text-ink-2">
                                v{plugin.version}
                              </span>
                              {plugin.license && (
                                <span className="rounded bg-paper px-1.5 py-0.5">
                                  {plugin.license}
                                </span>
                              )}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="font-serif text-[1.12rem] font-bold text-ink transition-colors group-hover:text-brand">
                                {plugin.name}
                              </h3>
                              <span className="shrink-0 font-mono text-[0.72rem] text-muted-ink">
                                {plugin.author}
                              </span>
                            </div>
                            <code className="mt-0.5 block truncate font-mono text-[0.72rem] text-muted-ink">
                              {plugin.id}
                            </code>
                          </div>

                          <p className="line-clamp-3 text-[0.88rem] leading-relaxed text-ink-2">
                            {description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-rule pt-3.5">
                          <div className="flex items-center gap-2 font-mono text-[0.72rem] text-muted-ink">
                            {plugin.universalPackage ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-paper px-2 py-0.5 text-ink-2">
                                <Package className="size-3" aria-hidden="true" />
                                {p.universal_package}
                              </span>
                            ) : plugin.platformGroups.length > 0 ? (
                              <span className="inline-flex items-center gap-1.5">
                                {plugin.platformGroups.map((g) => {
                                  const icon = osIconHtml(g.os);
                                  return icon ? (
                                    <span
                                      key={g.os}
                                      title={osLabel(g.os)}
                                      className="inline-grid size-5 place-items-center rounded bg-paper text-ink-2"
                                      dangerouslySetInnerHTML={{ __html: icon }}
                                    />
                                  ) : null;
                                })}
                                <span className="text-[0.7rem] text-muted-ink tabular-nums">
                                  {totalTargets}
                                </span>
                              </span>
                            ) : (
                              <span>{p.no_packages}</span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {plugin.homepage && (
                              <a
                                href={plugin.homepage}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                aria-label={p.source}
                                title={p.source}
                                className="inline-grid size-7 place-items-center rounded-lg border border-rule bg-paper text-muted-ink transition-colors hover:border-rule-hover hover:text-ink"
                              >
                                <ArrowUpRight className="size-3.5" aria-hidden="true" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedPlugin({ plugin, description });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-2.5 py-1 text-[0.76rem] font-medium text-ink transition-colors group-hover:border-brand/40 group-hover:text-brand cursor-pointer"
                            >
                              <span>{hasPackages ? ui.details : p.offline_packages}</span>
                              <ChevronRight className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="mx-auto max-w-md rounded-2xl border border-rule bg-paper-2 p-8 text-center">
                  <h3 className="font-serif text-lg font-bold text-ink">{p.empty_title}</h3>
                  <p className="mt-1.5 text-sm text-ink-2">{p.empty_desc}</p>
                  <button
                    type="button"
                    className="ox-btn ox-btn--quiet ox-btn--sm mt-4"
                    onClick={resetFilters}
                  >
                    {p.reset_filters}
                  </button>
                </div>
              )}

              {/* Offline Install Guide */}
              <aside className="rounded-2xl border border-rule bg-paper-2 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Package className="size-4 text-brand" aria-hidden="true" />
                  <strong>{p.install_guide_title}</strong>
                </div>
                <p className="mt-1.5 text-[0.86rem] leading-relaxed text-ink-2">
                  {p.install_guide_steps}
                </p>
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* Slide-over Plugin Detail Sheet */}
      {selectedPlugin && (
        <div
          className="fixed inset-0 z-[280] flex justify-end bg-black/50 backdrop-blur-[2px]"
          onClick={() => setSelectedPlugin(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedPlugin.plugin.name}
        >
          <div
            className="flex h-full w-full max-w-xl flex-col border-l border-rule bg-paper-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sheet Header */}
            <div className="flex items-start justify-between gap-4 border-b border-rule px-6 py-5">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant="secondary"
                    className="rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[0.68rem] text-ink-2"
                  >
                    {p.categories[selectedPlugin.plugin.primaryCategory]}
                  </Badge>
                  <span className="rounded bg-paper px-2 py-0.5 font-mono text-[0.72rem] text-ink">
                    v{selectedPlugin.plugin.version}
                  </span>
                  {selectedPlugin.plugin.minOxideTerm && (
                    <span className="rounded bg-paper px-2 py-0.5 font-mono text-[0.72rem] text-muted-ink">
                      OxideTerm {selectedPlugin.plugin.minOxideTerm}
                    </span>
                  )}
                </div>
                <h2 className="font-serif text-2xl font-bold text-ink">
                  {selectedPlugin.plugin.name}
                </h2>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[0.74rem] text-muted-ink">
                  <span>{selectedPlugin.plugin.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedPlugin.plugin.author}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPlugin(null)}
                aria-label={ui.close}
                className="inline-grid size-8 shrink-0 place-items-center rounded-lg border border-rule bg-paper text-ink-2 transition-colors hover:border-rule-hover hover:text-ink cursor-pointer"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {/* Sheet Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              <p className="text-[0.94rem] leading-relaxed text-ink-2">
                {selectedPlugin.description}
              </p>

              {/* Metadata & Links */}
              <div className="flex flex-wrap items-center gap-2">
                {selectedPlugin.plugin.license &&
                  (selectedPlugin.plugin.licenseUrl ? (
                    <a
                      href={selectedPlugin.plugin.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-2.5 py-1 font-mono text-[0.74rem] text-ink-2 transition-colors hover:border-brand/40 hover:text-brand"
                    >
                      <span>{selectedPlugin.plugin.license}</span>
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center rounded-lg border border-rule bg-paper px-2.5 py-1 font-mono text-[0.74rem] text-muted-ink">
                      {selectedPlugin.plugin.license}
                    </span>
                  ))}
                {selectedPlugin.plugin.homepage && (
                  <a
                    href={selectedPlugin.plugin.homepage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-2.5 py-1 font-mono text-[0.74rem] text-ink-2 transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    <span>{p.source}</span>
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                )}
              </div>

              {/* Capabilities */}
              {selectedPlugin.plugin.capabilitiesSummary.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-muted-ink">
                    <Shield className="size-3.5 text-brand" aria-hidden="true" />
                    <span>{ui.capabilities}</span>
                  </div>
                  <ul className="m-0 space-y-1.5 rounded-xl border border-rule bg-paper p-3.5 list-none">
                    {selectedPlugin.plugin.capabilitiesSummary.map((cap, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-[0.84rem] leading-snug text-ink-2"
                      >
                        <span
                          className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand"
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Offline Packages */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-muted-ink">
                  <Download className="size-3.5 text-brand" aria-hidden="true" />
                  <span>{p.offline_packages}</span>
                </div>

                {selectedPlugin.plugin.universalPackage ? (
                  <div className="rounded-xl border border-rule bg-paper p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium text-ink">{p.universal_desc}</div>
                        {selectedPlugin.plugin.universalPackage.sizeLabel && (
                          <div className="font-mono text-[0.72rem] text-muted-ink">
                            {selectedPlugin.plugin.universalPackage.sizeLabel}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {selectedPlugin.plugin.universalPackage.checksum && (
                          <button
                            type="button"
                            onClick={() =>
                              handleCopySha(selectedPlugin.plugin.universalPackage!.checksum)
                            }
                            title={`SHA-256: ${selectedPlugin.plugin.universalPackage.checksum}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper-2 px-2.5 py-1.5 font-mono text-[0.72rem] text-ink-2 transition-colors hover:border-rule-hover hover:text-ink cursor-pointer"
                          >
                            {copiedSha === selectedPlugin.plugin.universalPackage.checksum ? (
                              <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="size-3" />
                            )}
                            <span>
                              {copiedSha === selectedPlugin.plugin.universalPackage.checksum
                                ? p.copied
                                : shortSha(selectedPlugin.plugin.universalPackage.checksum)}
                            </span>
                          </button>
                        )}
                        <a
                          href={selectedPlugin.plugin.universalPackage.downloadUrl}
                          className="ox-btn ox-btn--orange ox-btn--sm"
                        >
                          <Download className="size-3.5" aria-hidden="true" />
                          <span>{p.download_zip}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                ) : selectedPlugin.plugin.platformGroups.length > 0 ? (
                  <div className="space-y-3">
                    {selectedPlugin.plugin.platformGroups.map((group) => {
                      const osSvg = osIconHtml(group.os);
                      return (
                        <div
                          key={group.os}
                          className="overflow-hidden rounded-xl border border-rule bg-paper"
                        >
                          <div className="flex items-center gap-2 border-b border-rule bg-paper-3/60 px-3.5 py-2 text-[0.78rem] font-semibold text-ink">
                            {osSvg ? (
                              <span
                                aria-hidden="true"
                                dangerouslySetInnerHTML={{ __html: osSvg }}
                              />
                            ) : (
                              <Package className="size-3.5" aria-hidden="true" />
                            )}
                            <span>{osLabel(group.os)}</span>
                          </div>

                          <div className="divide-y divide-rule">
                            {group.packages.map((pkg) => {
                              const isCopied = copiedSha === pkg.checksum;
                              return (
                                <div
                                  key={pkg.target}
                                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
                                >
                                  <div className="flex items-baseline gap-2">
                                    <span className="font-mono text-[0.8rem] font-medium text-ink">
                                      {pkg.archLabel}
                                    </span>
                                    {pkg.sizeLabel && (
                                      <span className="font-mono text-[0.72rem] text-muted-ink">
                                        {pkg.sizeLabel}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    {pkg.checksum && (
                                      <button
                                        type="button"
                                        title={`SHA-256: ${pkg.checksum}`}
                                        onClick={() => handleCopySha(pkg.checksum)}
                                        className="inline-flex items-center gap-1 rounded-md border border-rule bg-paper-2 px-2 py-1 font-mono text-[0.7rem] text-muted-ink transition-colors hover:border-rule-hover hover:text-ink cursor-pointer"
                                      >
                                        {isCopied ? (
                                          <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                                        ) : (
                                          <Copy className="size-3" />
                                        )}
                                        <span>{isCopied ? p.copied : shortSha(pkg.checksum)}</span>
                                      </button>
                                    )}
                                    <a
                                      href={pkg.downloadUrl}
                                      className="inline-flex items-center gap-1 rounded-md border border-rule-hover bg-paper-2 px-2.5 py-1 font-mono text-[0.74rem] font-medium text-ink transition-colors hover:border-brand hover:text-brand"
                                    >
                                      <Download className="size-3" aria-hidden="true" />
                                      <span>.zip</span>
                                    </a>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-ink">{p.no_packages}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
