"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import type { LangKey } from "@/i18n";
import { langPath, t } from "@/i18n";
import { releasesUrl } from "@/consts";
import type { ChangelogRelease } from "@/lib/releases";

interface ChangelogFeedClientProps {
  lang: LangKey;
  releases: ChangelogRelease[];
}

type ReleaseFilter = "all" | "stable" | "prerelease";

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

export function ChangelogFeedClient({ lang, releases }: ChangelogFeedClientProps) {
  const isChinese = lang === "zh-hans" || lang === "zh-hant";
  const c = t(lang).changelog_page;
  const homeBase = langPath(lang);
  const [filter, setFilter] = useState<ReleaseFilter>("all");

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

  const visibleReleases = useMemo(
    () =>
      releases.filter((rel) => {
        if (filter === "stable") return !rel.prerelease;
        if (filter === "prerelease") return rel.prerelease;
        return true;
      }),
    [releases, filter],
  );

  return (
    <>
      <section className="ox-subpage-hero">
        <div className="ox-frame">
          <div className="ox-subpage-head">
            <div className="ox-subpage-head__main">
              <span className="ox-eyebrow">CHANGELOG</span>
              <h1>{c.title}</h1>
              <p className="ox-subpage-sub">{c.subtitle}</p>
            </div>
            <div className="ox-subpage-head__actions">
              <a href={`${homeBase}#download`} className="ox-btn ox-btn--orange ox-btn--sm">
                <Download size={13} strokeWidth={1.9} aria-hidden="true" />
                <span>{c.download_release}</span>
              </a>
              <a
                href={releasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ox-btn ox-btn--quiet ox-btn--sm"
              >
                <span>{c.all_releases_github}</span>
                <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden="true" />
              </a>
            </div>
          </div>

          {hasPrereleases && releases.length > 0 && (
            <div className="ox-filter-pills ox-changelog-filters" role="tablist">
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
                  className={`ox-filter-pill${filter === tab.id ? " is-active" : ""}`}
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                >
                  <span>{tab.label}</span>
                  <span className="ox-filter-pill__count">{tab.count}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="ox-subpage-body">
        <div className="ox-frame">
          {releases.length === 0 ? (
            <div className="ox-empty-card">
              <h3>{c.fallback_title}</h3>
              <p>{c.fallback_desc}</p>
              <a
                href={releasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ox-btn ox-btn--orange ox-btn--sm"
              >
                <span>{c.fallback_cta}</span>
                <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden="true" />
              </a>
            </div>
          ) : (
            <div className="ox-changelog-layout">
              <aside className="ox-changelog-rail" aria-label={c.jump_label}>
                <div className="ox-changelog-rail__title">{c.jump_label}</div>
                <nav className="ox-changelog-rail__list">
                  {visibleReleases.map((rel) => (
                    <a
                      key={rel.tag}
                      href={`#${rel.tag}`}
                      className={`ox-changelog-rail__item${
                        rel.tag === latestStableTag ? " is-latest" : ""
                      }`}
                    >
                      <span className="ox-changelog-rail__tag">{rel.tag}</span>
                      <span className="ox-changelog-rail__date">
                        {formatDate(rel.publishedAt, isChinese)}
                      </span>
                    </a>
                  ))}
                </nav>
              </aside>

              <div className="ox-changelog-list">
                {visibleReleases.map((rel) => {
                  const bodyHtml = isChinese ? rel.zhHtml : rel.enHtml;
                  const isLatest = rel.tag === latestStableTag;

                  return (
                    <article key={rel.tag} id={rel.tag} className="ox-release-card">
                      <header className="ox-release-card__head">
                        <div className="ox-release-card__title-group">
                          <div className="ox-release-card__badges">
                            <a href={`#${rel.tag}`} className="ox-release-card__tag">
                              {rel.tag}
                            </a>
                            {isLatest && (
                              <span className="ox-status-badge ox-status-badge--orange">
                                {c.latest_badge}
                              </span>
                            )}
                            {rel.prerelease && (
                              <span className="ox-status-badge ox-status-badge--muted">
                                {c.prerelease_badge}
                              </span>
                            )}
                          </div>
                          {rel.name !== rel.tag && <h2>{rel.name}</h2>}
                          <div className="ox-release-card__meta">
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

                        <div className="ox-release-card__links">
                          {isLatest && (
                            <a href={`${homeBase}#download`} className="ox-btn ox-btn--ink ox-btn--xs">
                              <Download size={13} strokeWidth={1.9} aria-hidden="true" />
                              <span>{c.download_release}</span>
                            </a>
                          )}
                          <a
                            href={rel.htmlUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ox-btn ox-btn--quiet ox-btn--xs"
                          >
                            <span>{c.view_github}</span>
                            <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden="true" />
                          </a>
                        </div>
                      </header>

                      {bodyHtml && (
                        <div
                          className="ox-release-prose"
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
