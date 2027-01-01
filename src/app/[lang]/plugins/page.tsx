import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type LangKey, t } from "@/i18n";
import { getPluginCatalog } from "@/lib/plugins";
import { SiteShell } from "@/components/site/SiteShell";
import { PluginsCatalogClient } from "@/components/plugins/PluginsCatalogClient";

const DYNAMIC_LANGS: LangKey[] = [
  "zh-hant",
  "ja",
  "ko",
  "fr",
  "de",
  "es",
  "it",
  "pt-br",
  "vi",
  "ru",
  "uk",
  "pl",
  "tr",
  "id",
];

export function generateStaticParams() {
  return DYNAMIC_LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!DYNAMIC_LANGS.includes(lang as LangKey)) return {};
  const p = t(lang as LangKey).plugins_page;
  return {
    title: `${p.title} — OxideTerm`,
    description: p.subtitle,
    alternates: { canonical: `/${lang}/plugins/` },
  };
}

export default async function LocalizedPluginsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!DYNAMIC_LANGS.includes(lang as LangKey)) {
    notFound();
  }
  const catalog = await getPluginCatalog();
  return (
    <SiteShell lang={lang as LangKey} pageRoute="plugins">
      <PluginsCatalogClient lang={lang as LangKey} catalog={catalog} />
    </SiteShell>
  );
}
