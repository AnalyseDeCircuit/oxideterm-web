"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import { downloadPlatform } from "@/lib/download-platform";

export interface ResolvedArchGroup {
  id: string;
  label: string;
  items: { label: string; url: string }[];
}

export interface ResolvedPlatformSpec {
  id: "macos" | "windows" | "linux";
  name: string;
  iconHtml: string;
  commands: string[];
  note: string;
  archGroups: ResolvedArchGroup[];
}

interface DownloadSectionProps {
  title: string;
  subtitle: string;
  releaseTag: string;
  changelogHref: string;
  changelogTitle: string;
  detectedLabel: string;
  copyLabel: string;
  copiedLabel: string;
  notesLabel: string;
  requirements: string;
  allReleasesLabel: string;
  allReleasesHref: string;
  platforms: ResolvedPlatformSpec[];
}

export function DownloadSection({
  title,
  subtitle,
  releaseTag,
  changelogHref,
  changelogTitle,
  detectedLabel,
  copyLabel,
  copiedLabel,
  notesLabel,
  requirements,
  allReleasesLabel,
  allReleasesHref,
  platforms,
}: DownloadSectionProps) {
  const [detectedOs, setDetectedOs] = useState<string | null>(null);
  const [selectedArch, setSelectedArch] = useState<Record<string, string>>(() =>
    Object.fromEntries(platforms.map((p) => [p.id, p.archGroups[0]?.id ?? ""])),
  );
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  useEffect(() => {
    setDetectedOs(downloadPlatform(navigator)?.toLowerCase() ?? null);
  }, []);

  const handleCopy = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
      window.setTimeout(() => {
        setCopiedCmd((cur) => (cur === cmd ? null : cur));
      }, 1600);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  };

  return (
    <section id="download" data-ox-page="download" className="ox-band ox-band--tint">
      <div className="ox-frame">
        <div className="ox-download-wrap">
          <div className="ox-download-head ox-reveal">
            <h2>{title}</h2>
            <div className="ox-download-sub">
              <span>{subtitle}</span>
              <a
                href={`${changelogHref}#${releaseTag}`}
                className="ox-version-pill ox-version-pill--link"
                title={changelogTitle}
              >
                {releaseTag}
              </a>
            </div>
          </div>

          <div className="ox-download-grid ox-reveal ox-reveal--delay">
            {platforms.map((platform) => {
              const activeArchId = selectedArch[platform.id] ?? platform.archGroups[0]?.id;
              const isDetected = detectedOs === platform.id;

              return (
                <article
                  key={platform.id}
                  className={`ox-platform${isDetected ? " is-detected" : ""}`}
                >
                  <div className="ox-platform__head">
                    <div className="ox-platform__title-wrap">
                      <span
                        aria-hidden="true"
                        dangerouslySetInnerHTML={{ __html: platform.iconHtml }}
                      />
                      <h3>{platform.name}</h3>
                    </div>
                    <span className="ox-platform__detected">{detectedLabel}</span>
                  </div>

                  {platform.archGroups.length > 0 && (
                    <div className="ox-arch-picker">
                      <div
                        className="ox-arch-tabs"
                        style={
                          { "--arch-cols": platform.archGroups.length } as React.CSSProperties
                        }
                        role="tablist"
                        aria-label={`${platform.name} architecture`}
                      >
                        {platform.archGroups.map((group) => (
                          <button
                            key={group.id}
                            type="button"
                            role="tab"
                            className="ox-arch-tab"
                            aria-selected={activeArchId === group.id}
                            onClick={() =>
                              setSelectedArch((prev) => ({ ...prev, [platform.id]: group.id }))
                            }
                          >
                            {group.label}
                          </button>
                        ))}
                      </div>

                      {platform.archGroups.map((group) => {
                        if (group.id !== activeArchId) return null;
                        const variantClass = [
                          "ox-platform__variants",
                          group.items.length === 1 && "ox-platform__variants--one",
                          group.items.length === 3 && "ox-platform__variants--three",
                        ]
                          .filter(Boolean)
                          .join(" ");

                        return (
                          <div key={group.id} className={variantClass}>
                            {group.items.map((item, vIdx) => (
                              <a
                                key={item.url}
                                href={item.url}
                                className={`ox-btn ox-btn--sm ${vIdx === 0 ? "ox-btn--ink" : "ox-btn--quiet"}`}
                                aria-label={`${platform.name} · ${group.label} · ${item.label}`}
                              >
                                {item.label}
                              </a>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="ox-platform__cmds">
                    {platform.commands.map((cmd) => {
                      const isCopied = copiedCmd === cmd;
                      return (
                        <div key={cmd} className="ox-snippet">
                          <pre>
                            <code>{cmd}</code>
                          </pre>
                          <button
                            type="button"
                            className="ox-snippet__copy"
                            aria-label={isCopied ? copiedLabel : copyLabel}
                            onClick={() => handleCopy(cmd)}
                          >
                            {isCopied ? (
                              <Check size={13} strokeWidth={2} aria-hidden="true" />
                            ) : (
                              <Copy size={13} strokeWidth={1.8} aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {platform.note && (
                    <details className="ox-platform__note">
                      <summary>
                        <span>{notesLabel}</span>
                        <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" />
                      </summary>
                      <p>{platform.note}</p>
                    </details>
                  )}
                </article>
              );
            })}
          </div>

          <div className="ox-download-foot">
            <span>{requirements}</span>
            <div className="ox-download-foot__links">
              <a
                href="https://github.com/AnalyseDeCircuit/OxideTerm-mobile"
                className="ox-text-link"
              >
                OxideTerm Mobile (iOS &amp; Android) →
              </a>
              <a href={allReleasesHref} className="ox-text-link">
                {allReleasesLabel} →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
