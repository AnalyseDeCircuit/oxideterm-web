"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Download, Search, Sparkles, Wrench, X, Zap } from "lucide-react";
import type { LangKey } from "@/i18n";
import { langPath, t } from "@/i18n";
import { releasesUrl } from "@/consts";
import type { ChangelogRelease } from "@/lib/releases";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface ChangelogFeedClientProps {
  lang: LangKey;
  releases: ChangelogRelease[];
}

type ReleaseFilter = "all" | "stable" | "prerelease";
type TopicFilter = "all" | "feat" | "fix" | "perf";

function formatDate(iso: string, isChinese: boolean): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  try {
    return new Intl.DateTimeFormat(isChinese ? "zh-CN" : "en-US", {
      year: "numeric",
      month: isChinese ? "numeric" : "short",
      day: "numeric",
    }).format(date);
  } catch {
    return iso.slice(0, 10);
  }
}

function topicLabels(lang: LangKey) {
  if (lang === "zh-hans") {
    return {
      all: "全部改动",
      feat: "新功能",
      fix: "修复",
      perf: "性能",
      searchPlaceholder: "搜索版本或改动关键词…",
      empty: "当前筛选条件下没有匹配的版本。",
      reset: "重置筛选",
    };
  }
  if (lang === "zh-hant") {
    return {
      all: "全部改動",
      feat: "新功能",
      fix: "修復",
      perf: "效能",
      searchPlaceholder: "搜尋版本或改動關鍵字…",
      empty: "目前篩選條件下沒有符合的版本。",
      reset: "重設篩選",
    };
  }
  return {
    all: "All changes",
    feat: "Features",
    fix: "Fixes",
    perf: "Performance",
    searchPlaceholder: "Search versions or changes…",
    empty: "No releases match the current filters.",
    reset: "Reset filters",
  };
}

function matchesTopic(html: string, topic: TopicFilter): boolean {
  if (topic === "all") return true;
  const text = html.toLowerCase();
  if (topic === "feat") {
    return /(added|features?|new|highlights|新增|新功能|特性|亮点|支持)/.test(text);
  }
  if (topic === "fix") {
    return /(fixed|bug|fixes|repair|修复|修正|问题)/.test(text);
  }
  return /(performance|memory|speed|faster|optimi|latency|scrollback|性能|内存|优化|加速|帧率)/.test(
    text,
  );
}

export function ChangelogFeedClient({ lang, releases }: ChangelogFeedClientProps) {
  const isChinese = lang === "zh-hans" || lang === "zh-hant";
  const c = t(lang).changelog_page;
  const topics = topicLabels(lang);
  const homeBase = langPath(lang);
  const [filter, setFilter] = useState<ReleaseFilter>("all");
  const [topic, setTopic] = useState<TopicFilter>("all");
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string>(releases[0]?.tag ?? "");
  const searchRef = useRef<HTMLInputElement>(null);

  const latestStableTag = useMemo(
    () => releases.find((r) => !r.prerelease)?.tag,
    [releases],
  );
  const stableCount = useMemo(
    () => releases.filter((r) => !r.prerelease).length,
    [releases],
  );
  const prereleaseCount = releases.length - stableCount;
  const hasPrereleases = prereleaseCount > 0;

  const visibleReleases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return releases.filter((rel) => {
      if (filter === "stable" && rel.prerelease) return false;
      if (filter === "prerelease" && !rel.prerelease) return false;
      const bodyHtml = isChinese ? rel.zhHtml : rel.enHtml;
      if (!matchesTopic(bodyHtml, topic)) return false;
      if (q) {
        const haystack = `${rel.tag} ${rel.name} ${bodyHtml.replace(/<[^>]+>/g, " ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [releases, filter, topic, query, isChinese]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "/" && !isEditable) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (visibleReleases.length === 0) return;
    setActiveTag((prev) =>
      visibleReleases.some((r) => r.tag === prev) ? prev : visibleReleases[0].tag,
    );
    if (!("IntersectionObserver" in window)) return;

    const elements = visibleReleases
      .map((r) => document.getElementById(r.tag))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveTag(visible[0].target.id);
        }
      },
      { rootMargin: "-90px 0px -65% 0px", threshold: 0 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [visibleReleases]);

  return (
    <>
      {/* Subpage Hero */}
      <section className="border-b border-rule bg-paper-2 pt-[calc(var(--ox-nav-h)+2.75rem)] pb-8">
        <div className="ox-frame">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-block font-mono text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-brand">
                CHANGELOG
              </span>
              <h1 className="font-serif text-[clamp(2rem,4vw,3rem)] font-bold tracking-tight text-ink">
                {c.title}
              </h1>
              <p className="text-[1rem] text-ink-2">{c.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a href={`${homeBase}#download`} className="ox-btn ox-btn--orange ox-btn--sm">
                <Download className="size-3.5" aria-hidden="true" />
                <span>{c.download_release}</span>
              </a>
              <a
                href={releasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ox-btn ox-btn--quiet ox-btn--sm"
              >
                <span>{c.all_releases_github}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {releases.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {hasPrereleases && (
                  <div
                    className="inline-flex items-center gap-1 rounded-full border border-rule bg-paper p-1"
                    role="tablist"
                  >
                    {(
                      [
                        { id: "all", label: c.filter_all, count: releases.length },
                        { id: "stable", label: c.filter_stable, count: stableCount },
                        { id: "prerelease", label: c.filter_prerelease, count: prereleaseCount },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={filter === tab.id}
                        onClick={() => setFilter(tab.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.76rem] font-medium transition-colors cursor-pointer ${
                          filter === tab.id
                            ? "bg-ink text-[var(--ox-btn-ink-fg)]"
                            : "text-ink-2 hover:text-ink"
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span className="font-mono text-[0.68rem] opacity-75 tabular-nums">
                          {tab.count}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5" role="group">
                  {(
                    [
                      { id: "all", label: topics.all, Icon: null },
                      { id: "feat", label: topics.feat, Icon: Sparkles },
                      { id: "fix", label: topics.fix, Icon: Wrench },
                      { id: "perf", label: topics.perf, Icon: Zap },
                    ] as const
                  ).map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTopic(id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.76rem] font-medium transition-colors cursor-pointer ${
                        topic === id
                          ? "border-brand/50 bg-brand/12 text-brand"
                          : "border-rule bg-paper text-ink-2 hover:border-rule-hover hover:text-ink"
                      }`}
                    >
                      {Icon && <Icon className="size-3" aria-hidden="true" />}
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-ink"
                  aria-hidden="true"
                />
                <Input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={topics.searchPlaceholder}
                  aria-label={topics.searchPlaceholder}
                  className="h-9 rounded-full border-rule bg-paper pl-8 pr-8 text-[0.8rem] text-ink placeholder:text-muted-ink"
                />
                {query.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label={topics.reset}
                    className="absolute top-1/2 right-2.5 inline-grid size-5 -translate-y-1/2 place-items-center rounded-full text-muted-ink hover:text-ink cursor-pointer"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Timeline Body */}
      <section className="bg-paper py-10 pb-20">
        <div className="ox-frame">
          {releases.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-rule bg-paper-2 p-8 text-center">
              <h3 className="font-serif text-xl font-bold text-ink">{c.fallback_title}</h3>
              <p className="mt-2 text-sm text-ink-2">{c.fallback_desc}</p>
              <a
                href={releasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ox-btn ox-btn--orange ox-btn--sm mt-5"
              >
                <span>{c.fallback_cta}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          ) : visibleReleases.length === 0 ? (
            <div className="mx-auto max-w-md rounded-2xl border border-rule bg-paper-2 p-8 text-center">
              <p className="text-sm text-ink-2">{topics.empty}</p>
              <button
                type="button"
                onClick={() => {
                  setFilter("all");
                  setTopic("all");
                  setQuery("");
                }}
                className="ox-btn ox-btn--quiet ox-btn--sm mt-4"
              >
                {topics.reset}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[14.5rem_minmax(0,1fr)]">
              {/* Sticky Left Timeline Rail */}
              <aside className="hidden lg:block" aria-label={c.jump_label}>
                <div className="sticky top-[calc(var(--ox-nav-h)+1.5rem)] max-h-[calc(100vh-var(--ox-nav-h)-3rem)] overflow-y-auto pr-2">
                  <div className="mb-3 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted-ink">
                    {c.jump_label}
                  </div>
                  <nav className="relative border-l border-rule pl-4 space-y-1">
                    {visibleReleases.map((rel) => {
                      const isActive = rel.tag === activeTag;
                      const isLatest = rel.tag === latestStableTag;
                      return (
                        <a
                          key={rel.tag}
                          href={`#${rel.tag}`}
                          onClick={() => setActiveTag(rel.tag)}
                          className={`group relative flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[0.8rem] transition-colors ${
                            isActive
                              ? "bg-paper-2 font-semibold text-ink shadow-2xs"
                              : "text-ink-2 hover:bg-paper-2/60 hover:text-ink"
                          }`}
                        >
                          <span
                            className={`absolute -left-[20.5px] size-2 rounded-full border transition-all ${
                              isActive
                                ? "scale-125 border-brand bg-brand"
                                : isLatest
                                  ? "border-brand/60 bg-paper"
                                  : "border-rule-hover bg-paper group-hover:border-ink"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate font-mono text-[0.76rem]">{rel.tag}</span>
                          <span className="shrink-0 font-mono text-[0.68rem] text-muted-ink tabular-nums">
                            {formatDate(rel.publishedAt, isChinese)}
                          </span>
                        </a>
                      );
                    })}
                  </nav>
                </div>
              </aside>

              {/* Release Cards */}
              <div className="space-y-6">
                {visibleReleases.map((rel) => {
                  const bodyHtml = isChinese ? rel.zhHtml : rel.enHtml;
                  const isLatest = rel.tag === latestStableTag;

                  return (
                    <article
                      key={rel.tag}
                      id={rel.tag}
                      className="scroll-mt-[calc(var(--ox-nav-h)+1.5rem)] rounded-2xl border border-rule bg-paper-2 p-6 sm:p-7 shadow-2xs transition-colors hover:border-rule-hover"
                    >
                      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-5">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={`#${rel.tag}`}
                              className="font-mono text-base font-bold text-ink transition-colors hover:text-brand"
                            >
                              {rel.tag}
                            </a>
                            {isLatest && (
                              <Badge className="rounded-full bg-brand px-2.5 py-0.5 font-mono text-[0.68rem] font-semibold text-white">
                                {c.latest_badge}
                              </Badge>
                            )}
                            {rel.prerelease && (
                              <Badge
                                variant="secondary"
                                className="rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[0.68rem] text-muted-ink"
                              >
                                {c.prerelease_badge}
                              </Badge>
                            )}
                          </div>

                          {rel.name !== rel.tag && (
                            <h2 className="font-serif text-[1.45rem] font-bold leading-snug text-ink">
                              {rel.name}
                            </h2>
                          )}

                          <div className="flex flex-wrap items-center gap-2 font-mono text-[0.75rem] text-muted-ink">
                            {rel.publishedAt && (
                              <time dateTime={rel.publishedAt}>
                                {formatDate(rel.publishedAt, isChinese)}
                              </time>
                            )}
                            {rel.assetCount > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {c.assets_label.replace("{count}", String(rel.assetCount))}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {isLatest && (
                            <a
                              href={`${homeBase}#download`}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-[0.78rem] font-medium text-[var(--ox-btn-ink-fg)] transition-opacity hover:opacity-90"
                            >
                              <Download className="size-3.5" aria-hidden="true" />
                              <span>{c.download_release}</span>
                            </a>
                          )}
                          <a
                            href={rel.htmlUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-3 py-1.5 text-[0.78rem] font-medium text-ink-2 transition-colors hover:border-rule-hover hover:text-ink"
                          >
                            <span>{c.view_github}</span>
                            <ArrowUpRight className="size-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </header>

                      {bodyHtml && (
                        <div
                          className="ox-release-prose mt-5"
                          dangerouslySetInnerHTML={{ __html: bodyHtml }}
                        />
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
