import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type LangKey, t } from "@/i18n";
import { LandingView } from "@/components/landing/LandingView";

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
  const i = t(lang as LangKey);
  return {
    title: i.meta.title,
    description: i.meta.description,
    alternates: { canonical: `/${lang}/` },
  };
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!DYNAMIC_LANGS.includes(lang as LangKey)) {
    notFound();
  }
  return <LandingView lang={lang as LangKey} />;
}
