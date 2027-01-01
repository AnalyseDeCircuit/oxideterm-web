import type { Metadata } from "next";
import { t } from "@/i18n";
import { getChangelogReleases } from "@/lib/releases";
import { SiteShell } from "@/components/site/SiteShell";
import { ChangelogFeedClient } from "@/components/changelog/ChangelogFeedClient";

export function generateMetadata(): Metadata {
  const c = t("zh-hans").changelog_page;
  return {
    title: `${c.title} — OxideTerm`,
    description: c.subtitle,
    alternates: { canonical: "/zh-hans/changelog/" },
  };
}

export default async function ZhHansChangelogPage() {
  const releases = await getChangelogReleases();
  return (
    <SiteShell lang="zh-hans" pageRoute="changelog">
      <ChangelogFeedClient lang="zh-hans" releases={releases} />
    </SiteShell>
  );
}
