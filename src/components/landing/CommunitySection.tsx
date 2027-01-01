import type { LangKey } from "@/i18n";
import { t } from "@/i18n";

interface ReviewMeta {
  author: string;
  source: "V2EX" | "LINUX DO" | "NodeSeek";
  url: string;
}

const row1: ReviewMeta[] = [
  { author: "Leon6868", source: "V2EX", url: "https://www.v2ex.com/t/1229777#r_17905021" },
  { author: "jrerrq", source: "LINUX DO", url: "https://linux.do/t/topic/2825359/12" },
  { author: "liuliuliuliu", source: "V2EX", url: "https://www.v2ex.com/t/1229777#r_17904108" },
  { author: "geek", source: "NodeSeek", url: "https://www.nodeseek.com/post-831977-2#11" },
  { author: "leeechsh", source: "LINUX DO", url: "https://linux.do/t/topic/2267282/78" },
  { author: "Nanase", source: "NodeSeek", url: "https://www.nodeseek.com/post-679087-13#125" },
  { author: "alex701", source: "NodeSeek", url: "https://www.nodeseek.com/post-831977-2#14" },
];

const row2: ReviewMeta[] = [
  { author: "hutday", source: "V2EX", url: "https://www.v2ex.com/t/1229777#r_18338146" },
  { author: "fscarmen", source: "NodeSeek", url: "https://www.nodeseek.com/post-1048067-4#32" },
  { author: "sysz", source: "LINUX DO", url: "https://linux.do/t/topic/3205705/58" },
  { author: "626", source: "LINUX DO", url: "https://linux.do/t/topic/3205705/3" },
  { author: "thexsx", source: "LINUX DO", url: "https://linux.do/t/topic/2771051" },
  { author: "smilenceX", source: "V2EX", url: "https://www.v2ex.com/t/1229777#r_17904645" },
  { author: "xmlys", source: "NodeSeek", url: "https://www.nodeseek.com/post-1048067-1#10" },
];

function initialOf(name: string): string {
  const ch = name.trim().charAt(0);
  return ch ? ch.toUpperCase() : "O";
}

export function CommunitySection({ lang }: { lang: LangKey }) {
  const i = t(lang);
  const quotes = i.reviews.quotes as Record<string, string>;

  return (
    <section
      id="community"
      data-ox-page="community"
      className="ox-band ox-band--clean ox-page-band ox-community-band"
    >
      <div className="ox-community-wrap">
        <div className="ox-frame">
          <div className="ox-community-head ox-reveal">
            <h2>{i.reviews.title}</h2>
            <div className="ox-community-sources" aria-hidden="true">
              <span>V2EX</span>
              <span>·</span>
              <span>LINUX DO</span>
              <span>·</span>
              <span>NodeSeek</span>
            </div>
          </div>
        </div>

        <div className="ox-marquee-stack ox-reveal ox-reveal--delay">
          {[
            { rows: row1, dir: "left" as const },
            { rows: row2, dir: "right" as const },
          ].map(({ rows, dir }) => (
            <div key={dir} className="ox-marquee-row">
              <div className={`ox-marquee-track ox-marquee-track--${dir}`}>
                {[0, 1].map((dup) => (
                  <div
                    key={dup}
                    className="ox-marquee-group"
                    aria-hidden={dup === 1 ? "true" : undefined}
                  >
                    {rows.map((item) => (
                      <a
                        key={`${dup}-${item.author}`}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={dup === 1 ? -1 : undefined}
                        className="ox-review-card"
                      >
                        <div className="ox-review-body">
                          <span className="ox-review-mark" aria-hidden="true">
                            “
                          </span>
                          <blockquote className="ox-review-quote">
                            {quotes[item.author]}
                          </blockquote>
                        </div>
                        <div className="ox-review-foot">
                          <div className="ox-review-meta">
                            <span className="ox-review-avatar" aria-hidden="true">
                              {initialOf(item.author)}
                            </span>
                            <span className="ox-review-author">@{item.author}</span>
                          </div>
                          <span className="ox-review-src">{item.source}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
