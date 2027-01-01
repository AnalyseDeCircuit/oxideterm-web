import type { Metadata } from "next";
import { t } from "@/i18n";
import { getPluginCatalog } from "@/lib/plugins";
import { SiteShell } from "@/components/site/SiteShell";
import { PluginsCatalogClient } from "@/components/plugins/PluginsCatalogClient";

export function generateMetadata(): Metadata {
  const p = t("zh-hans").plugins_page;
  return {
    title: `${p.title} — OxideTerm`,
    description: p.subtitle,
    alternates: { canonical: "/zh-hans/plugins/" },
  };
}

export default async function ZhHansPluginsPage() {
  const catalog = await getPluginCatalog();
  return (
    <SiteShell lang="zh-hans" pageRoute="plugins">
      <PluginsCatalogClient lang="zh-hans" catalog={catalog} />
    </SiteShell>
  );
}
