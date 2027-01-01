"use client";

import { useEffect, useRef, useState } from "react";
import { KeyRound, Pause, Play, ShieldCheck } from "lucide-react";
import type { LangKey } from "@/i18n";
import { PerformanceBenchmarks } from "./PerformanceBenchmarks";

export interface ShowcaseFeature {
  id: string;
  num: string;
  title: string;
  desc: string;
  points: string[];
  src: string;
  videoWebm?: string;
  videoMp4?: string;
  poster?: string;
}

interface ShowcaseSectionProps {
  lang: LangKey;
  features: ShowcaseFeature[];
  importTitle: string;
  importShort: string;
  perfTitle: string;
  perfDesc: string;
  perfTabMemory: string;
  perfTabScrollback: string;
}

interface ImporterGroup {
  id: string;
  labelEn: string;
  labelZhHans: string;
  labelZhHant: string;
  badgeEn?: string;
  badgeZhHans?: string;
  badgeZhHant?: string;
  items: {
    name: string;
    highlight?: boolean;
    tagEn?: string;
    tagZhHans?: string;
    tagZhHant?: string;
  }[];
}

const importerGroups: ImporterGroup[] = [
  {
    id: "ssh-clients",
    labelEn: "SSH Clients & Encrypted Vaults",
    labelZhHans: "主流 SSH 客户端 · 凭据与配置迁移",
    labelZhHant: "主流 SSH 客戶端 · 憑證與設定遷移",
    badgeEn: "Credential Decryption",
    badgeZhHans: "支持凭据解密",
    badgeZhHant: "支援憑證解密",
    items: [
      {
        name: "WindTerm",
        highlight: true,
        tagEn: "Master Password",
        tagZhHans: "主密码解密",
        tagZhHant: "主密碼解密",
      },
      { name: "FinalShell", highlight: true },
      { name: "Xshell", highlight: true },
      { name: "MobaXterm" },
      { name: "Termius" },
      { name: "SecureCRT" },
      { name: "Tabby" },
      { name: "Electerm" },
      { name: "XTerminal" },
      { name: "PuTTY" },
    ],
  },
  {
    id: "transfer-remote",
    labelEn: "SFTP, Transfer & Remote Desktop",
    labelZhHans: "文件传输与远程桌面工具",
    labelZhHant: "檔案傳輸與遠端桌面工具",
    items: [
      { name: "WinSCP" },
      { name: "FileZilla" },
      { name: "Cyberduck" },
      { name: "Transmit" },
      { name: "mRemoteNG" },
      { name: "RDM" },
      { name: "Royal TS" },
      { name: "SuperPuTTY" },
      { name: "ZOC" },
    ],
  },
  {
    id: "open-ai",
    labelEn: "Open Standards & AI Smart Import",
    labelZhHans: "开放格式与 AI 智能识别",
    labelZhHant: "開放格式與 AI 智慧識別",
    items: [
      { name: "~/.ssh/config", highlight: true },
      { name: ".oxide", highlight: true },
      { name: "AI Smart Import", highlight: true },
      { name: "CSV" },
      { name: "XML" },
    ],
  },
];

function localizedPick(lang: LangKey, en: string, zhHans: string, zhHant: string): string {
  if (lang === "zh-hans") return zhHans;
  if (lang === "zh-hant") return zhHant;
  return en;
}

function FeatureMedia({
  feat,
  active,
  eager,
}: {
  feat: ShowcaseFeature;
  active: boolean;
  eager: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      vid.pause();
      setPaused(true);
      return;
    }
    if (active && !paused) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [active, paused]);

  if (feat.videoWebm || feat.videoMp4) {
    return (
      <div className="relative h-full w-full bg-[#0f1116]">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload={active ? "auto" : "metadata"}
          poster={feat.poster}
          aria-label={feat.title}
          className="h-full w-full object-cover"
        >
          {feat.videoWebm && <source src={feat.videoWebm} type="video/webm" />}
          {feat.videoMp4 && <source src={feat.videoMp4} type="video/mp4" />}
        </video>
        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={paused ? "Play demo video" : "Pause demo video"}
          className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[0.7rem] text-white/90 backdrop-blur-md transition-colors hover:bg-black/80 cursor-pointer"
        >
          {paused ? (
            <Play className="size-3 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="size-3 fill-current" aria-hidden="true" />
          )}
          <span>{paused ? "Play" : "Pause"}</span>
        </button>
      </div>
    );
  }

  return (
    <img
      src={feat.src}
      alt={feat.title}
      loading={eager ? "eager" : "lazy"}
      className="h-full w-full object-cover"
    />
  );
}

export function ShowcaseSection({
  lang,
  features,
  importTitle,
  importShort,
  perfTitle,
  perfDesc,
  perfTabMemory,
  perfTabScrollback,
}: ShowcaseSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [stepProgress, setStepProgress] = useState(0.25);
  const trackRef = useRef<HTMLDivElement>(null);
  const count = features.length;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let ticking = false;

    const syncFromScroll = () => {
      ticking = false;
      if (!window.matchMedia("(min-width: 60rem)").matches) return;
      const navH = document.getElementById("ox-nav")?.offsetHeight ?? 64;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - navH));
      const passed = navH - rect.top;
      if (passed <= 0) {
        setActiveIdx(0);
        setStepProgress(0.15);
        return;
      }
      if (passed >= scrollable) {
        setActiveIdx(count - 1);
        setStepProgress(1);
        return;
      }
      const progress = passed / scrollable;
      const scaled = progress * count;
      const idx = Math.min(count - 1, Math.floor(scaled));
      setActiveIdx(idx);
      setStepProgress(Math.max(0, Math.min(1, scaled - idx)));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(syncFromScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [count]);

  const handleSelectFeature = (idx: number) => {
    setActiveIdx(idx);
    setStepProgress(1);
    const track = trackRef.current;
    if (track && window.matchMedia("(min-width: 60rem)").matches) {
      const navH = document.getElementById("ox-nav")?.offsetHeight ?? 64;
      const scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - navH));
      const targetTop =
        track.getBoundingClientRect().top +
        window.scrollY -
        navH +
        (scrollable * idx) / Math.max(1, count - 1);
      window.scrollTo({ top: targetTop, behavior: "smooth" });
    }
  };

  const activeFeature = features[activeIdx] ?? features[0];

  return (
    <>
      <section
        id="features"
        data-ox-page="features"
        className="ox-band ox-band--tint ox-sticky-section"
      >
        <div className="ox-sticky-track" ref={trackRef}>
          <div className="ox-sticky-viewport">
            <div className="ox-frame">
              <div className="ox-sticky-grid">
                <div className="ox-sticky-col">
                  <div className="ox-sticky-list" role="tablist" aria-orientation="vertical">
                    {features.map((feat, idx) => {
                      const isActive = idx === activeIdx;
                      const progressVal = isActive ? stepProgress : idx < activeIdx ? 1 : 0;
                      return (
                        <div
                          key={feat.id}
                          className={`ox-sticky-item${isActive ? " is-active" : ""}`}
                          style={
                            { "--ox-step-progress": progressVal.toFixed(3) } as React.CSSProperties
                          }
                        >
                          <span className="ox-sticky-progress" aria-hidden="true" />
                          <button
                            type="button"
                            role="tab"
                            className="ox-sticky-trigger"
                            aria-selected={isActive}
                            onClick={() => handleSelectFeature(idx)}
                          >
                            <span className="ox-sticky-num">{feat.num}</span>
                            <span className="ox-sticky-title">{feat.title}</span>
                          </button>

                          <div className="ox-sticky-body">
                            <p className="ox-sticky-desc">{feat.desc}</p>
                            <ul className="ox-sticky-points">
                              {feat.points.map((pt, ptIdx) => (
                                <li key={ptIdx}>
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="ox-sticky-mobile-shot overflow-hidden rounded-xl border border-rule bg-paper-2 shadow-sm">
                              <div className="flex items-center gap-1.5 border-b border-rule bg-paper-3/70 px-3 py-1.5">
                                <span className="size-2 rounded-full bg-rule-hover" />
                                <span className="size-2 rounded-full bg-rule-hover" />
                                <span className="size-2 rounded-full bg-rule-hover" />
                                <span className="ml-2 font-mono text-[0.66rem] text-muted-ink">
                                  oxideterm — {feat.num}
                                </span>
                              </div>
                              <div className="aspect-video w-full overflow-hidden">
                                <FeatureMedia feat={feat} active={isActive} eager={idx === 0} />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="ox-sticky-foot" aria-hidden="true">
                    <span className="ox-sticky-counter">
                      0{activeIdx + 1} / 0{count}
                    </span>
                    <div className="ox-sticky-pips">
                      {features.map((feat, idx) => (
                        <span
                          key={feat.id}
                          className={`ox-sticky-pip${idx === activeIdx ? " is-active" : ""}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Desktop framed window stage */}
                <div
                  className="ox-sticky-stage flex-col rounded-2xl border border-rule bg-paper-2 shadow-[0_28px_68px_-24px_var(--ox-shadow-lg)] ring-1 ring-inset ring-white/10"
                  aria-live="polite"
                >
                  <div className="flex shrink-0 items-center justify-between border-b border-rule bg-paper-3/65 px-4 py-2.5">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="size-2.5 rounded-full bg-[#e56b5e]/80" />
                      <span className="size-2.5 rounded-full bg-[#e6b450]/80" />
                      <span className="size-2.5 rounded-full bg-[#5cb874]/80" />
                    </div>
                    <div className="font-mono text-[0.72rem] text-muted-ink">
                      OxideTerm — {activeFeature.num} · {activeFeature.title}
                    </div>
                    <div className="font-mono text-[0.68rem] text-muted-ink tabular-nums">
                      0{activeIdx + 1}/0{count}
                    </div>
                  </div>

                  <div className="relative flex-1 overflow-hidden bg-[#0f1116]">
                    {features.map((feat, idx) => (
                      <div
                        key={feat.id}
                        className={`ox-sticky-frame${idx === activeIdx ? " is-active" : ""}`}
                      >
                        <FeatureMedia
                          feat={feat}
                          active={idx === activeIdx}
                          eager={idx === 0}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Migration & Categorized Importers */}
      <section id="import" data-ox-page="import" className="ox-band ox-band--clean ox-page-band">
        <div className="ox-frame">
          <div className="ox-page-inner">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
              <div className="space-y-6 ox-reveal">
                <div className="space-y-2.5">
                  <h2 className="text-[clamp(1.75rem,3.1vw,2.45rem)]">{importTitle}</h2>
                  <p className="max-w-[54ch] text-[0.98rem] text-ink-2">{importShort}</p>
                </div>

                <div className="space-y-3.5" aria-label={importTitle}>
                  {importerGroups.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-xl border border-rule bg-paper p-3.5 transition-colors hover:border-rule-hover"
                    >
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-muted-ink">
                          {localizedPick(
                            lang,
                            group.labelEn,
                            group.labelZhHans,
                            group.labelZhHant,
                          )}
                        </span>
                        {group.badgeEn && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-brand/25 bg-brand/10 px-2 py-0.5 font-mono text-[0.68rem] font-medium text-brand">
                            <ShieldCheck className="size-3" aria-hidden="true" />
                            <span>
                              {localizedPick(
                                lang,
                                group.badgeEn,
                                group.badgeZhHans ?? group.badgeEn,
                                group.badgeZhHant ?? group.badgeEn,
                              )}
                            </span>
                          </span>
                        )}
                      </div>

                      <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                        {group.items.map((item) => (
                          <li
                            key={item.name}
                            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[0.76rem] transition-colors ${
                              item.highlight
                                ? "border-brand/35 bg-paper-2 font-medium text-ink shadow-2xs"
                                : "border-rule bg-paper-2/70 text-ink-2"
                            }`}
                          >
                            <span>{item.name}</span>
                            {item.tagEn && (
                              <span className="inline-flex items-center gap-0.5 rounded bg-brand/12 px-1.5 py-0.5 text-[0.64rem] font-semibold text-brand">
                                <KeyRound className="size-2.5" aria-hidden="true" />
                                {localizedPick(
                                  lang,
                                  item.tagEn,
                                  item.tagZhHans ?? item.tagEn,
                                  item.tagZhHant ?? item.tagEn,
                                )}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <figure className="m-0 overflow-hidden rounded-2xl border border-rule bg-paper-2 shadow-[0_24px_60px_-24px_var(--ox-shadow-md)] ox-reveal ox-reveal--delay">
                <div className="flex items-center gap-1.5 border-b border-rule bg-paper-3/65 px-3.5 py-2">
                  <span className="size-2.5 rounded-full bg-[#e56b5e]/80" />
                  <span className="size-2.5 rounded-full bg-[#e6b450]/80" />
                  <span className="size-2.5 rounded-full bg-[#5cb874]/80" />
                  <span className="ml-2 font-mono text-[0.7rem] text-muted-ink">
                    Session Manager · 24+ Formats
                  </span>
                </div>
                <img
                  src="/images/screenshots/session-manager.webp"
                  alt={importTitle}
                  loading="lazy"
                  className="block w-full h-auto"
                />
              </figure>
            </div>
          </div>
        </div>
      </section>

      <PerformanceBenchmarks
        lang={lang}
        title={perfTitle}
        desc={perfDesc}
        tabMemory={perfTabMemory}
        tabScrollback={perfTabScrollback}
      />
    </>
  );
}
