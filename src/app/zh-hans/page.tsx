import type { Metadata } from "next";
import { t } from "@/i18n";
import { LandingView } from "@/components/landing/LandingView";

export function generateMetadata(): Metadata {
  const i = t("zh-hans");
  return {
    title: i.meta.title,
    description: i.meta.description,
    alternates: { canonical: "/zh-hans/" },
  };
}

export default function ZhHansHomePage() {
  return <LandingView lang="zh-hans" />;
}
