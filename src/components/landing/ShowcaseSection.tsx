"use client";

import { useEffect, useRef, useState } from "react";

export interface ShowcaseFeature {
  id: string;
  num: string;
  title: string;
  desc: string;
  points: string[];
  src: string;
}

interface ShowcaseSectionProps {
  features: ShowcaseFeature[];
  importTitle: string;
  importShort: string;
  perfTitle: string;
  perfDesc: string;
  perfTabMemory: string;
  perfTabScrollback: string;
}

const importers = [
  { name: "~/.ssh/config", key: true },
  { name: "Termius" },
  { name: "FinalShell" },
  { name: "Xshell" },
  { name: "SecureCRT" },
  { name: "MobaXterm" },
  { name: "WindTerm" },
  { name: "Tabby" },
  { name: "Electerm" },
  { name: "XTerminal" },
  { name: "PuTTY" },
  { name: "SuperPuTTY" },
  { name: "WinSCP" },
  { name: "FileZilla" },
  { name: "mRemoteNG" },
  { name: "RDM" },
  { name: "Royal TS" },
  { name: "Cyberduck" },
  { name: "Transmit" },
  { name: "ZOC" },
  { name: "CSV" },
  { name: "XML" },
  { name: ".oxide", key: true },
  { name: "AI Smart Import", key: true },
];

export function ShowcaseSection({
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
  const [perfTab, setPerfTab] = useState<"memory" | "scrollback">("memory");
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

  return (
    <>
      <section id="features" data-ox-page="features" className="ox-band ox-band--tint ox-sticky-section">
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
                            <div className="ox-sticky-mobile-shot">
                              <img
                                src={feat.src}
                                alt={feat.title}
                                loading={idx === 0 ? "eager" : "lazy"}
                              />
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

                <div className="ox-sticky-stage" aria-live="polite">
                  {features.map((feat, idx) => (
                    <div
                      key={feat.id}
                      className={`ox-sticky-frame${idx === activeIdx ? " is-active" : ""}`}
                    >
                      <img
                        src={feat.src}
                        alt={feat.title}
                        loading={idx === 0 ? "eager" : "lazy"}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="import" data-ox-page="import" className="ox-band ox-band--clean ox-page-band">
        <div className="ox-frame">
          <div className="ox-page-inner">
            <div className="ox-import-split">
              <div className="ox-import-copy ox-reveal">
                <h2>{importTitle}</h2>
                <p>{importShort}</p>
                <ul className="ox-import-grid" aria-label={importTitle}>
                  {importers.map((item) => (
                    <li
                      key={item.name}
                      className={`ox-import-cell${item.key ? " ox-import-cell--key" : ""}`}
                    >
                      {item.name}
                    </li>
                  ))}
                </ul>
              </div>

              <figure className="ox-shot ox-shot--fit ox-reveal ox-reveal--delay">
                <img
                  src="/images/screenshots/session-manager.webp"
                  alt={importTitle}
                  loading="lazy"
                />
              </figure>
            </div>
          </div>
        </div>
      </section>

      <section
        id="performance"
        data-ox-page="performance"
        className="ox-band ox-band--tint ox-page-band"
      >
        <div className="ox-frame">
          <div className="ox-page-inner">
            <div className="ox-showcase-head ox-reveal" style={{ marginBottom: 0 }}>
              <h2>{perfTitle}</h2>
              <p>{perfDesc}</p>
            </div>

            <div className="ox-seg__wrap ox-reveal ox-reveal--delay">
              <div
                className="ox-seg"
                role="tablist"
                aria-label={perfTitle}
                style={{ marginBottom: 0 }}
              >
                <button
                  type="button"
                  role="tab"
                  className="ox-seg__btn"
                  aria-selected={perfTab === "memory"}
                  onClick={() => setPerfTab("memory")}
                >
                  {perfTabMemory}
                </button>
                <button
                  type="button"
                  role="tab"
                  className="ox-seg__btn"
                  aria-selected={perfTab === "scrollback"}
                  onClick={() => setPerfTab("scrollback")}
                >
                  {perfTabScrollback}
                </button>
              </div>
            </div>

            {perfTab === "memory" ? (
              <figure className="ox-shot ox-shot--chart ox-reveal ox-reveal--delay">
                <img
                  src="/images/screenshots/memory-comparison.png"
                  alt={perfTabMemory}
                  loading="lazy"
                />
              </figure>
            ) : (
              <figure className="ox-shot ox-shot--chart">
                <img
                  src="/images/screenshots/scrollback-comparison.png"
                  alt={perfTabScrollback}
                  loading="lazy"
                />
              </figure>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
