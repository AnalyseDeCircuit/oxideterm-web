import type { Metadata } from "next";
import { t } from "@/i18n";
import { getChangelogReleases } from "@/lib/releases";
import { SiteShell } from "@/components/site/SiteShell";
import { ChangelogFeedClient } from "@/components/changelog/ChangelogFeedClient";

export function generateMetadata(): Metadata {
  const c = t("en").changelog_page;
  return {
    title: `${c.title} — OxideTerm`,
    description: c.subtitle,
    alternates: { canonical: "/changelog/" },
  };
}

export default async function ChangelogPage() {
  const releases = await getChangelogReleases();
  return (
    <SiteShell lang="en" pageRoute="changelog">
      <ChangelogFeedClient lang="en" releases={releases} />
    </SiteShell>
  );
}
