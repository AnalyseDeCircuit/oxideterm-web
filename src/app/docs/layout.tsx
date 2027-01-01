import type { ReactNode } from "react";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { enSource } from "@/lib/source";
import { OxideMark } from "@/components/site/OxideMark";

export default function EnglishDocsLayout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      tree={enSource.getPageTree()}
      nav={{
        title: (
          <span className="inline-flex items-center gap-2 font-[family-name:var(--ox-font-serif)] text-[1.08rem] font-bold tracking-[-0.015em]">
            <span className="text-[var(--primary)]">
              <OxideMark width={16} height={20} />
            </span>
            <span>OxideTerm</span>
            <span className="font-[family-name:var(--ox-font-sans)] text-[0.75rem] font-medium text-[var(--muted-foreground)]">
              Docs
            </span>
          </span>
        ),
        url: "/",
      }}
      links={[
        { text: "Home", url: "/" },
        { text: "Plugins", url: "/plugins/" },
        { text: "Changelog", url: "/changelog/" },
        { text: "简体中文", url: "/zh-hans/docs/" },
      ]}
      githubUrl="https://github.com/AnalyseDeCircuit/oxideterm"
    >
      {children}
    </DocsLayout>
  );
}
