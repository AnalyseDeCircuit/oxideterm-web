"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Layers, MemoryStick, X } from "lucide-react";
import type { LangKey } from "@/i18n";

interface PerformanceBenchmarksProps {
  lang: LangKey;
  title: string;
  desc: string;
  tabMemory: string;
  tabScrollback: string;
}

interface CopyBundle {
  eyebrowMemory: string;
  eyebrowScrollback: string;
  legendWebview: string;
  legendNative: string;
  from: string;
  lighter: string;
  smaller: string;
  saved: string;
  macSub: string;
  winSub: string;
  macLegacyLabel: string;
  macNativeLabel: string;
  winLegacyLabel: string;
  winNativeLabel: string;
  memoryFootnote: string;
  scrollTotalTitle: string;
  scrollTotalSub: string;
  ramRef: string;
  scrollCallout: string;
  perLineTitle: string;
  perLineSub: string;
  smallerPerRow: string;
  breakdownTitle: string;
  workloadCol: string;
  row1Line: string;
  row1Term: string;
  row20Terms: string;
  scrollFootnote: string;
  rawCaptureBtn: string;
  closeModal: string;
}

function getCopy(lang: LangKey): CopyBundle {
  if (lang === "zh-hans") {
    return {
      eyebrowMemory: "空载进程内存 · 实测对比",
      eyebrowScrollback: "20 终端 × 100 万行回滚存储 · 64 位估算",
      legendWebview: "Tauri 1.x (WebView)",
      legendNative: "GPUI 2.0 (原生)",
      from: "较旧版",
      lighter: "更轻",
      smaller: "更省空间",
      saved: "节省",
      macSub: "活动监视器 · 空载",
      winSub: "任务管理器 · 空载",
      macLegacyLabel: "4 个进程（WebView + 辅助进程）",
      macNativeLabel: "1 个原生单进程",
      winLegacyLabel: "WebView2 Manager + Host 进程组",
      winNativeLabel: "1 个原生可执行进程",
      memoryFootnote: "数据来自各系统自带进程监视器对同一空载工作区下全部 OxideTerm 相关进程的内存汇总（GPUI 2.0 早期版本实测）。",
      scrollTotalTitle: "20 个终端总计",
      scrollTotalSub: "20,000,000 行历史记录",
      ramRef: "16 GiB 物理内存参考线",
      scrollCallout: "在 2000 万行纯 ASCII 历史下，xterm.js 超出 16 GiB 机器上限 10.82 GiB；OxideTerm 仅占 3.28 GiB。",
      perLineTitle: "单行存储开销",
      perLineSub: "120 列纯 ASCII",
      smallerPerRow: "每行省 8.2×",
      breakdownTitle: "规模分级对照",
      workloadCol: "负载规模",
      row1Line: "1 行（120 列）",
      row1Term: "1 终端 · 100 万行",
      row20Terms: "20 终端 · 2000 万行",
      scrollFootnote: "仅计历史行存储，不含进程总内存；Unicode 宽字符与样式属性会影响实际占用。",
      rawCaptureBtn: "查看原始实测图",
      closeModal: "关闭预览",
    };
  }
  if (lang === "zh-hant") {
    return {
      eyebrowMemory: "空載行程記憶體 · 實測對比",
      eyebrowScrollback: "20 終端機 × 100 萬行捲動儲存 · 64 位元估算",
      legendWebview: "Tauri 1.x (WebView)",
      legendNative: "GPUI 2.0 (原生)",
      from: "原為",
      lighter: "更輕",
      smaller: "更省空間",
      saved: "節省",
      macSub: "活動監視器 · 空載",
      winSub: "工作管理員 · 空載",
      macLegacyLabel: "4 個行程（WebView + 輔助行程）",
      macNativeLabel: "1 個原生單一行程",
      winLegacyLabel: "WebView2 Manager + Host 行程組",
      winNativeLabel: "1 個原生執行檔",
      memoryFootnote: "數據來自各系統內建行程監視器於相同空載狀態下之全部 OxideTerm 相關行程記憶體總計。",
      scrollTotalTitle: "20 個終端機總計",
      scrollTotalSub: "20,000,000 行歷史記錄",
      ramRef: "16 GiB 系統記憶體參考線",
      scrollCallout: "在 2000 萬行純 ASCII 歷史下，xterm.js 超出 16 GiB 主機上限 10.82 GiB；OxideTerm 僅需 3.28 GiB。",
      perLineTitle: "單行儲存開銷",
      perLineSub: "120 欄純 ASCII",
      smallerPerRow: "每行省 8.2×",
      breakdownTitle: "規模分級對照",
      workloadCol: "負載規模",
      row1Line: "1 行（120 欄）",
      row1Term: "1 終端機 · 100 萬行",
      row20Terms: "20 終端機 · 2000 萬行",
      scrollFootnote: "僅計歷史行儲存，不含行程總記憶體；Unicode 寬字元與樣式屬性會影響實際佔用。",
      rawCaptureBtn: "檢視原始實測圖",
      closeModal: "關閉預覽",
    };
  }
  return {
    eyebrowMemory: "Idle Process Memory · OS Monitor Capture",
    eyebrowScrollback: "20 Terminals × 1M Lines · 120 ASCII Cols · 64-bit Estimate",
    legendWebview: "Tauri 1.x (WebView)",
    legendNative: "GPUI 2.0 (Native)",
    from: "from",
    lighter: "lighter",
    smaller: "smaller",
    saved: "saved",
    macSub: "Activity Monitor · idle",
    winSub: "Task Manager · idle",
    macLegacyLabel: "4 processes (WebView + helpers)",
    macNativeLabel: "1 single native process",
    winLegacyLabel: "WebView2 Manager + Host tree",
    winNativeLabel: "1 native executable",
    memoryFootnote:
      "Totals sum all OxideTerm-related processes measured in each OS process monitor before and after rewriting from Tauri 1.x to GPUI 2.0.",
    scrollTotalTitle: "20-Terminal Total",
    scrollTotalSub: "20,000,000 history rows",
    ramRef: "16 GiB RAM reference",
    scrollCallout:
      "Across 20M plain-ASCII lines, xterm.js exceeds a 16 GiB machine by 10.82 GiB; OxideTerm uses 3.28 GiB.",
    perLineTitle: "Per-Line Storage",
    perLineSub: "120 ASCII cols",
    smallerPerRow: "8.2× smaller per row",
    breakdownTitle: "Scale Breakdown",
    workloadCol: "Workload",
    row1Line: "1 line (120 cols)",
    row1Term: "1 term · 1M lines",
    row20Terms: "20 terms · 20M lines",
    scrollFootnote:
      "History rows only, not total process memory. Unicode, wide glyphs, and cell styling can change the result.",
    rawCaptureBtn: "View raw capture",
    closeModal: "Close preview",
  };
}

export function PerformanceBenchmarks({
  lang,
  title,
  desc,
  tabMemory,
  tabScrollback,
}: PerformanceBenchmarksProps) {
  const [perfTab, setPerfTab] = useState<"memory" | "scrollback">("memory");
  const [inView, setInView] = useState(false);
  const [rawPreview, setRawPreview] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const copy = getCopy(lang);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!rawPreview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRawPreview(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [rawPreview]);

  const rawSrc =
    perfTab === "memory"
      ? "/images/screenshots/memory-comparison.png"
      : "/images/screenshots/scrollback-comparison.png";

  return (
    <section
      id="performance"
      data-ox-page="performance"
      className="ox-band ox-band--tint ox-page-band"
    >
      <div className="ox-frame">
        <div className="ox-page-inner" ref={containerRef}>
          <div className="ox-showcase-head ox-reveal" style={{ marginBottom: 0 }}>
            <h2>{title}</h2>
            <p>{desc}</p>
          </div>

          {/* Segmented switcher */}
          <div className="flex justify-center ox-reveal ox-reveal--delay">
            <div
              role="tablist"
              aria-label={title}
              className="inline-flex items-center gap-1 rounded-full border border-rule bg-paper-2 p-1 shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={perfTab === "memory"}
                onClick={() => setPerfTab("memory")}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[0.84rem] font-medium transition-all cursor-pointer ${
                  perfTab === "memory"
                    ? "bg-ink text-[var(--ox-btn-ink-fg)] shadow-xs"
                    : "text-ink-2 hover:text-ink"
                }`}
              >
                <MemoryStick className="size-3.5" aria-hidden="true" />
                <span>{tabMemory}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={perfTab === "scrollback"}
                onClick={() => setPerfTab("scrollback")}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[0.84rem] font-medium transition-all cursor-pointer ${
                  perfTab === "scrollback"
                    ? "bg-ink text-[var(--ox-btn-ink-fg)] shadow-xs"
                    : "text-ink-2 hover:text-ink"
                }`}
              >
                <Layers className="size-3.5" aria-hidden="true" />
                <span>{tabScrollback}</span>
              </button>
            </div>
          </div>

          {/* Animated benchmark stage */}
          <div className="rounded-2xl border border-rule bg-paper-2 p-5 sm:p-7 shadow-[0_20px_56px_-24px_var(--ox-shadow-md)]">
            {/* Top metadata bar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
              <div className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.12em] text-muted-ink">
                {perfTab === "memory" ? copy.eyebrowMemory : copy.eyebrowScrollback}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[0.78rem]">
                <span className="inline-flex items-center gap-1.5 text-ink-2">
                  <span className="size-2.5 rounded-[2px] bg-rule-hover" aria-hidden="true" />
                  <span>{perfTab === "memory" ? copy.legendWebview : "xterm.js 6.0.0"}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                  <span className="size-2.5 rounded-[2px] bg-brand" aria-hidden="true" />
                  <span>{perfTab === "memory" ? copy.legendNative : "OxideTerm 2.5.3"}</span>
                </span>
              </div>
            </div>

            {perfTab === "memory" ? (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {[
                  {
                    os: "macOS",
                    sub: copy.macSub,
                    delta: "-74%",
                    factor: `3.9× ${copy.lighter}`,
                    nativeVal: "81.3 MB",
                    legacyVal: "318.7 MB",
                    nativePct: (81.3 / 318.7) * 100,
                    legacyBreakdown: copy.macLegacyLabel,
                    nativeBreakdown: copy.macNativeLabel,
                    rows: [
                      { name: "tauri://localhost", value: "202.0 MB" },
                      { name: "OxideTerm + Helpers", value: "116.7 MB" },
                    ],
                  },
                  {
                    os: "Windows",
                    sub: copy.winSub,
                    delta: "-87%",
                    factor: `7.8× ${copy.lighter}`,
                    nativeVal: "23.5 MB",
                    legacyVal: "182.4 MB",
                    nativePct: (23.5 / 182.4) * 100,
                    legacyBreakdown: copy.winLegacyLabel,
                    nativeBreakdown: copy.winNativeLabel,
                    rows: [
                      { name: "WebView2 Manager + Renderer", value: "125.6 MB" },
                      { name: "OxideTerm Host", value: "56.8 MB" },
                    ],
                  },
                ].map((item) => (
                  <div
                    key={item.os}
                    className="flex flex-col justify-between gap-5 rounded-xl border border-rule bg-paper p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-baseline gap-2.5">
                            <h3 className="font-serif text-[1.25rem] font-bold text-ink">
                              {item.os}
                            </h3>
                            <span className="font-mono text-[0.72rem] text-muted-ink">
                              {item.sub}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                            <span className="font-mono text-[2rem] font-bold tracking-tight text-ink tabular-nums">
                              {item.nativeVal}
                            </span>
                            <span className="font-mono text-[0.82rem] text-muted-ink tabular-nums">
                              {copy.from} {item.legacyVal}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <span className="inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[0.78rem] font-semibold text-emerald-700 dark:text-emerald-400">
                            {item.delta}
                          </span>
                          <span className="font-mono text-[0.72rem] text-muted-ink">
                            {item.factor}
                          </span>
                        </div>
                      </div>

                      {/* Animated comparison bars */}
                      <div className="mt-5 space-y-3">
                        <div>
                          <div className="mb-1 flex items-center justify-between font-mono text-[0.75rem]">
                            <span className="text-muted-ink">Tauri 1.x</span>
                            <span className="text-ink-2 tabular-nums">{item.legacyVal}</span>
                          </div>
                          <div className="h-3 w-full overflow-hidden rounded-full bg-paper-3">
                            <div
                              className="h-full rounded-full bg-rule-hover transition-[width] duration-700 ease-out"
                              style={{ width: inView ? "100%" : "0%" }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="mb-1 flex items-center justify-between font-mono text-[0.75rem]">
                            <span className="font-semibold text-brand">GPUI 2.0</span>
                            <span className="font-semibold text-brand tabular-nums">
                              {item.nativeVal}
                            </span>
                          </div>
                          <div className="h-3 w-full overflow-hidden rounded-full bg-paper-3">
                            <div
                              className="h-full rounded-full bg-brand transition-[width] duration-700 delay-100 ease-out"
                              style={{ width: inView ? `${item.nativePct.toFixed(1)}%` : "0%" }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Compact process structure breakdown */}
                    <div className="rounded-lg border border-rule bg-paper-2 p-3 text-[0.76rem]">
                      <div className="flex items-center justify-between border-b border-rule pb-2 text-muted-ink">
                        <span className="font-mono">{item.legacyBreakdown}</span>
                        <span className="font-mono tabular-nums">{item.legacyVal}</span>
                      </div>
                      <div className="mt-2 space-y-1">
                        {item.rows.map((r) => (
                          <div
                            key={r.name}
                            className="flex items-center justify-between font-mono text-[0.72rem] text-muted-ink"
                          >
                            <span>{r.name}</span>
                            <span className="tabular-nums">{r.value}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-rule pt-2 font-mono font-semibold text-ink">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
                          {item.nativeBreakdown}
                        </span>
                        <span className="text-brand tabular-nums">{item.nativeVal}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
                {/* Left primary 20-terminal total bar chart with 16 GiB RAM reference line */}
                <div className="flex flex-col justify-between gap-5 rounded-xl border border-rule bg-paper p-5">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2.5">
                          <h3 className="font-serif text-[1.25rem] font-bold text-ink">
                            {copy.scrollTotalTitle}
                          </h3>
                          <span className="font-mono text-[0.72rem] text-muted-ink">
                            {copy.scrollTotalSub}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                          <span className="font-mono text-[2rem] font-bold tracking-tight text-ink tabular-nums">
                            3.28 GiB
                          </span>
                          <span className="font-mono text-[0.82rem] text-muted-ink tabular-nums">
                            {copy.from} 26.82 GiB
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span className="inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[0.78rem] font-semibold text-emerald-700 dark:text-emerald-400">
                          -87.8%
                        </span>
                        <span className="font-mono text-[0.72rem] text-muted-ink">
                          8.2× {copy.smaller} · -23.54 GiB {copy.saved}
                        </span>
                      </div>
                    </div>

                    {/* Bar chart with 16 GiB vertical reference line (scale 0..30 GiB) */}
                    <div className="relative mt-6 space-y-4 pb-6">
                      {/* 16 GiB reference vertical line at 16/30 = 53.33% */}
                      <div
                        className="pointer-events-none absolute top-0 bottom-0 z-10 border-l border-dashed border-muted-ink/60"
                        style={{ left: "53.33%" }}
                        aria-hidden="true"
                      >
                        <span className="absolute -bottom-0.5 left-1.5 whitespace-nowrap font-mono text-[0.68rem] text-muted-ink">
                          {copy.ramRef}
                        </span>
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[0.76rem]">
                          <span className="text-ink-2">
                            xterm.js 6.0.0{" "}
                            <span className="text-muted-ink">(1,440 B / line)</span>
                          </span>
                          <span className="font-semibold text-ink tabular-nums">26.82 GiB</span>
                        </div>
                        <div className="h-5 w-full overflow-hidden rounded-md bg-paper-3">
                          <div
                            className="h-full rounded-md bg-rule-hover transition-[width] duration-700 ease-out"
                            style={{ width: inView ? `${((26.82 / 30) * 100).toFixed(1)}%` : "0%" }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[0.76rem]">
                          <span className="font-semibold text-brand">
                            OxideTerm 2.5.3{" "}
                            <span className="font-normal text-muted-ink">(176 B / line)</span>
                          </span>
                          <span className="font-semibold text-brand tabular-nums">3.28 GiB</span>
                        </div>
                        <div className="h-5 w-full overflow-hidden rounded-md bg-paper-3">
                          <div
                            className="h-full rounded-md bg-brand transition-[width] duration-700 delay-100 ease-out"
                            style={{ width: inView ? `${((3.28 / 30) * 100).toFixed(1)}%` : "0%" }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border-l-2 border-brand bg-paper-2 px-3.5 py-2.5 text-[0.8rem] text-ink-2">
                    {copy.scrollCallout}
                  </div>
                </div>

                {/* Right detail stack: Per-line density + Scale breakdown */}
                <div className="flex flex-col gap-5">
                  <div className="rounded-xl border border-rule bg-paper p-5">
                    <div className="mb-3 flex items-baseline justify-between gap-2">
                      <span className="font-mono text-[0.74rem] font-semibold uppercase tracking-[0.08em] text-ink">
                        {copy.perLineTitle}
                      </span>
                      <span className="font-mono text-[0.72rem] text-muted-ink">
                        {copy.perLineSub}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="mb-1 flex justify-between font-mono text-[0.74rem]">
                          <span className="text-ink-2">xterm.js 6.0.0</span>
                          <span className="text-muted-ink tabular-nums">1,440 B (12.0 B/col)</span>
                        </div>
                        <div className="grid grid-cols-8 gap-1">
                          {Array.from({ length: 8 }).map((_, idx) => (
                            <span
                              key={idx}
                              className="h-2.5 rounded-[2px] bg-rule-hover"
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between font-mono text-[0.74rem]">
                          <span className="font-semibold text-brand">OxideTerm 2.5.3</span>
                          <span className="font-semibold text-brand tabular-nums">
                            176 B (1.47 B/col)
                          </span>
                        </div>
                        <div className="grid grid-cols-8 gap-1">
                          <span className="h-2.5 rounded-[2px] bg-brand" aria-hidden="true" />
                          {Array.from({ length: 7 }).map((_, idx) => (
                            <span
                              key={idx}
                              className="h-2.5 rounded-[2px] bg-paper-3"
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <div className="mt-1.5 font-mono text-[0.7rem] text-emerald-700 dark:text-emerald-400">
                          {copy.smallerPerRow}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 rounded-xl border border-rule bg-paper p-5">
                    <div className="mb-3 font-mono text-[0.74rem] font-semibold uppercase tracking-[0.08em] text-ink">
                      {copy.breakdownTitle}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse font-mono text-[0.76rem]">
                        <thead>
                          <tr className="border-b border-rule text-left text-[0.68rem] uppercase text-muted-ink">
                            <th className="pb-2 font-medium">{copy.workloadCol}</th>
                            <th className="pb-2 text-right font-medium">xterm.js</th>
                            <th className="pb-2 text-right font-medium text-brand">OxideTerm</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-rule tabular-nums">
                          <tr>
                            <td className="py-2 text-ink-2">{copy.row1Line}</td>
                            <td className="py-2 text-right text-muted-ink">1,440 B</td>
                            <td className="py-2 text-right font-semibold text-brand">176 B</td>
                          </tr>
                          <tr>
                            <td className="py-2 text-ink-2">{copy.row1Term}</td>
                            <td className="py-2 text-right text-muted-ink">1.34 GiB</td>
                            <td className="py-2 text-right font-semibold text-brand">168 MiB</td>
                          </tr>
                          <tr>
                            <td className="py-2 font-semibold text-ink">{copy.row20Terms}</td>
                            <td className="py-2 text-right font-semibold text-ink-2">26.82 GiB</td>
                            <td className="py-2 text-right font-bold text-brand">3.28 GiB</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Footnote & raw screenshot modal trigger */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 text-[0.74rem] text-muted-ink">
              <span>{perfTab === "memory" ? copy.memoryFootnote : copy.scrollFootnote}</span>
              <button
                type="button"
                onClick={() => setRawPreview(rawSrc)}
                className="inline-flex items-center gap-1.5 font-mono text-[0.74rem] font-medium text-ink-2 underline decoration-rule-hover underline-offset-4 transition-colors hover:text-brand hover:decoration-brand cursor-pointer"
              >
                <span>{copy.rawCaptureBtn}</span>
                <ExternalLink className="size-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Raw capture lightbox */}
      {rawPreview && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setRawPreview(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-xl border border-rule bg-paper-2 p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setRawPreview(null)}
              aria-label={copy.closeModal}
              className="absolute top-3 right-3 z-10 inline-grid size-8 place-items-center rounded-full border border-rule bg-paper-2/90 text-ink shadow-sm transition-colors hover:bg-paper-3 cursor-pointer"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
            <img
              src={rawPreview}
              alt={perfTab === "memory" ? tabMemory : tabScrollback}
              className="max-h-[85vh] w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
