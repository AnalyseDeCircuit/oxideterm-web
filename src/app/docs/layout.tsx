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
          <span className="inline-flex items-center gap-2 font-semibold">
            <span className="text-[var(--primary)]">
              <OxideMark width={16} height={20} />
            </span>
            <span>OxideTerm Docs</span>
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
