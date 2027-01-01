import type { Metadata } from "next";
import { t } from "@/i18n";
import { SiteShell } from "@/components/site/SiteShell";
import { LegalComplianceView } from "@/components/legal/LegalComplianceView";

export function generateMetadata(): Metadata {
  const l = t("zh-hans").legal;
  return {
    title: `${l.title} — OxideTerm`,
    description: l.subtitle,
    alternates: { canonical: "/zh-hans/legal/" },
  };
}

export default function ZhHansLegalPage() {
  return (
    <SiteShell lang="zh-hans" pageRoute="legal">
      <LegalComplianceView lang="zh-hans" />
    </SiteShell>
  );
}
