import type { Metadata } from "next";
import { t } from "@/i18n";
import { getPluginCatalog } from "@/lib/plugins";
import { SiteShell } from "@/components/site/SiteShell";
import { PluginsCatalogClient } from "@/components/plugins/PluginsCatalogClient";

export function generateMetadata(): Metadata {
  const p = t("en").plugins_page;
  return {
    title: `${p.title} — OxideTerm`,
    description: p.subtitle,
    alternates: { canonical: "/plugins/" },
  };
}

export default async function PluginsPage() {
  const catalog = await getPluginCatalog();
  return (
    <SiteShell lang="en" pageRoute="plugins">
      <PluginsCatalogClient lang="en" catalog={catalog} />
    </SiteShell>
  );
}
