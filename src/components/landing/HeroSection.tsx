"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, Star } from "lucide-react";
import { downloadPlatform } from "@/lib/download-platform";

export interface QuickDownloadItem {
  label: string;
  fmt: string;
  href: string;
}

interface HeroSectionProps {
  releaseTag: string;
  lead: string;
  definition: string;
  ctaDownload: string;
  ctaDocs: string;
  ctaStar: string;
  installerLabel: string;
  pkgLabel: string;
  navFeatures: string;
  docsHref: string;
  stars: string | null;
  quickDownloads: QuickDownloadItem[];
}

const protocolRows = [
  ["Terminal", "SSH", "SFTP", "Mosh"],
  ["RDP", "VNC"],
  ["Docker", "SPICE"],
  ["Eternal Terminal", "BLE", "Serial", "Telnet"],
];

export function HeroSection({
  releaseTag,
  lead,
  definition,
  ctaDownload,
  ctaDocs,
  ctaStar,
  installerLabel,
  pkgLabel,
  navFeatures,
  docsHref,
  stars,
  quickDownloads,
}: HeroSectionProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [detectedOs, setDetectedOs] = useState<string | null>(null);
  const splitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDetectedOs(downloadPlatform(navigator));
  }, []);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (splitRef.current && !splitRef.current.contains(event.target as Node | null)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const downloadLabel = detectedOs ? `${ctaDownload} · ${detectedOs}` : ctaDownload;

  return (
    <section id="top" data-ox-page="top" className="ox-band ox-band--clean ox-hero">
      <div className="ox-frame">
        <div className="ox-hero__poster">
          <div className="ox-hero__left">
            <div className="ox-hero__masthead">
              <div className="ox-hero__eyebrow">
                <span className="ox-hero__dot" aria-hidden="true" />
                <span>{releaseTag}</span>
                <span aria-hidden="true">·</span>
                <span>Rust &amp; GPUI</span>
                <span aria-hidden="true">·</span>
                <span>GPL-3.0</span>
              </div>

              <h1 className="ox-hero__title">OxideTerm</h1>
              <div className="ox-hero__copy">
                <p className="ox-hero__lead">{lead}</p>
                <p className="ox-hero__definition">{definition}</p>
              </div>

              <div className="ox-hero__actions">
                <div className="ox-dl-split" ref={splitRef}>
                  <a href="#download" className="ox-btn ox-btn--orange ox-dl-split__main">
                    <Download size={15} strokeWidth={2} aria-hidden="true" />
                    <span>{downloadLabel}</span>
                  </a>
                  <button
                    type="button"
                    className="ox-dl-split__toggle"
                    aria-label={installerLabel}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((prev) => !prev)}
                  >
                    <ChevronDown size={14} strokeWidth={2} aria-hidden="true" />
                  </button>

                  {menuOpen && (
                    <div className="ox-dl-menu">
                      {quickDownloads.map((item) => (
                        <a
                          key={`${item.label}-${item.fmt}`}
                          href={item.href}
                          className="ox-dl-menu__item"
                          onClick={() => setMenuOpen(false)}
                        >
                          <span>{item.label}</span>
                          <span className="ox-dl-menu__fmt">{item.fmt}</span>
                        </a>
                      ))}
                      <div className="ox-dl-menu__sep" />
                      <a
                        href="#download"
                        className="ox-dl-menu__item"
                        onClick={() => setMenuOpen(false)}
                      >
                        <span>{pkgLabel} (brew / scoop / AUR)</span>
                        <span className="ox-dl-menu__fmt">↓</span>
                      </a>
                    </div>
                  )}
                </div>

                <a href={docsHref} className="ox-btn ox-btn--quiet">
                  <span>{ctaDocs}</span>
                </a>

                <a href="https://github.com/AnalyseDeCircuit/oxideterm" className="ox-btn ox-btn--quiet">
                  <Star size={13} fill="currentColor" strokeWidth={1.6} aria-hidden="true" />
                  <span>{ctaStar}</span>
                  {stars && <span className="ox-btn__meta">{stars}</span>}
                </a>
              </div>
            </div>

            <div className="ox-hero__meta">
              <div className="ox-hero__meta-specs">
                <span>macOS</span>
                <span aria-hidden="true">·</span>
                <span>Windows</span>
                <span aria-hidden="true">·</span>
                <span>Linux</span>
                <span aria-hidden="true">·</span>
                <span>iOS &amp; Android</span>
              </div>
              <a href="#features" className="ox-hero__next">
                <span className="ox-hero__next-num">01</span>
                <span>{navFeatures}</span>
                <span className="ox-hero__next-arrow" aria-hidden="true">
                  <ChevronDown size={13} strokeWidth={2} />
                </span>
              </a>
            </div>
          </div>

          <div className="ox-hero__right">
            <div className="ox-hero__emblem-plate">
              <span className="ox-cross ox-cross--tl" aria-hidden="true" />
              <span className="ox-cross ox-cross--tr" aria-hidden="true" />
              <span className="ox-cross ox-cross--bl" aria-hidden="true" />
              <span className="ox-cross ox-cross--br" aria-hidden="true" />

              <ul
                className="ox-hero__protocol-backdrop"
                data-hero-protocols
                aria-label="Supported protocols"
              >
                {protocolRows.map((row, idx) => (
                  <li key={idx} className="ox-hero__protocol-row">
                    {row.map((word) => (
                      <span key={word}>{word}</span>
                    ))}
                  </li>
                ))}
              </ul>

              <div className="ox-hero__emblem-center" data-hero-emblem aria-hidden="true">
                <svg
                  className="ox-hero__emblem-svg"
                  viewBox="172 148 168 216"
                  fill="currentColor"
                  role="img"
                  aria-label="OxideTerm Emblem"
                >
                  <path d="M179 187.5L212 154H298.5L303.2 158.7L275.3 196.2H235L222.2 209V220.6L179 195.8Z" />
                  <path d="M312.5 168L332 187.5V306.5L288.8 281.5V209L283.2 203.2Z" />
                  <path d="M332 317.8V325.5L299 359H215.2L243.5 316.2H276.4L288.8 303.8V293Z" />
                  <path d="M179 207L222.2 231.8V304L233 314.8L204.2 350.5L179 325.3Z" />
                </svg>
                <span className="ox-hero__emblem-cross" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
