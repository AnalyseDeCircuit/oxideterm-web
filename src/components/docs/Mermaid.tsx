"use client";

import { useEffect, useId, useState } from "react";
import { useTheme } from "fumadocs-ui/provider/base";

export function Mermaid({ chart }: { chart: string }) {
  const id = useId().replace(/:/g, "");
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    async function renderChart() {
      try {
        const mermaid = (await import("mermaid")).default;
        const isDark =
          resolvedTheme === "dark" ||
          (resolvedTheme === undefined && document.documentElement.classList.contains("dark"));
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: isDark ? "dark" : "neutral",
        });
        const suffix = isDark ? "dark" : "light";
        const result = await mermaid.render(`mermaid-${id}-${suffix}`, chart.trim());
        if (!cancelled) {
          setSvg(result.svg);
        }
      } catch {
        // Fallback to raw code block when diagram fails to parse.
      }
    }
    renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, id, resolvedTheme]);

  if (!svg) {
    return (
      <pre className="my-4 overflow-x-auto rounded-lg border border-fd-border bg-fd-card p-4 text-xs">
        <code>{chart}</code>
      </pre>
    );
  }

  return (
    <div
      className="my-6 flex justify-center overflow-x-auto rounded-lg border border-fd-border bg-fd-card p-4"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
