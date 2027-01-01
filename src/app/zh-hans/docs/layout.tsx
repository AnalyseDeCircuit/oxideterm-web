import type { ReactNode } from "react";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { zhSource } from "@/lib/source";
import { OxideMark } from "@/components/site/OxideMark";

export default function ZhDocsLayout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      tree={zhSource.getPageTree()}
      nav={{
        title: (
          <span className="inline-flex items-center gap-2 font-[family-name:var(--ox-font-serif)] text-[1.08rem] font-bold tracking-[-0.015em]">
            <span className="text-[var(--primary)]">
              <OxideMark width={16} height={20} />
            </span>
            <span>OxideTerm</span>
            <span className="font-[family-name:var(--ox-font-sans)] text-[0.75rem] font-medium text-[var(--muted-foreground)]">
              文档
            </span>
          </span>
        ),
        url: "/zh-hans/",
      }}
      links={[
        { text: "首页", url: "/zh-hans/" },
        { text: "插件市场", url: "/zh-hans/plugins/" },
        { text: "更新日志", url: "/zh-hans/changelog/" },
        { text: "English", url: "/docs/" },
      ]}
      githubUrl="https://github.com/AnalyseDeCircuit/oxideterm"
    >
      {children}
    </DocsLayout>
  );
}
