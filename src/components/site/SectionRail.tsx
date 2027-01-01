"use client";

import { useEffect, useState } from "react";

interface Chapter {
  id: string;
  num: string;
  label: string;
}

export function SectionRail({ chapters }: { chapters: Chapter[] }) {
  const [activeId, setActiveId] = useState(chapters[0]?.id ?? "top");

  useEffect(() => {
    let ticking = false;
    const sync = () => {
      ticking = false;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-ox-page]"));
      if (sections.length === 0) return;
      const probe = window.innerHeight * 0.36;
      let current = sections[0].dataset.oxPage ?? "top";
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= probe) {
          current = sec.dataset.oxPage ?? current;
        }
      }
      setActiveId(current);
    };
    sync();
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(sync);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className="ox-rail" aria-label="Sections">
      {chapters.map((ch) => {
        const active = ch.id === activeId;
        return (
          <a
            key={ch.id}
            href={`#${ch.id}`}
            className={`ox-rail__dot${active ? " is-active" : ""}`}
            aria-label={ch.label}
            aria-current={active ? "location" : undefined}
          >
            <span className="ox-rail__label">{ch.label}</span>
            <span className="ox-rail__pip" aria-hidden="true" />
          </a>
        );
      })}
    </nav>
  );
}
