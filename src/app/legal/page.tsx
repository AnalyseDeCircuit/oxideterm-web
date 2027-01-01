import type { Metadata } from "next";
import { t } from "@/i18n";
import { SiteShell } from "@/components/site/SiteShell";
import { LegalComplianceView } from "@/components/legal/LegalComplianceView";

export function generateMetadata(): Metadata {
  const l = t("en").legal;
  return {
    title: `${l.title} — OxideTerm`,
    description: l.subtitle,
    alternates: { canonical: "/legal/" },
  };
}

export default function LegalPage() {
  return (
    <SiteShell lang="en" pageRoute="legal">
      <LegalComplianceView lang="en" />
    </SiteShell>
  );
}
