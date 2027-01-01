import type { Metadata } from "next";
import { t } from "@/i18n";
import { LandingView } from "@/components/landing/LandingView";

export function generateMetadata(): Metadata {
  const i = t("en");
  return {
    title: i.meta.title,
    description: i.meta.description,
    alternates: { canonical: "/" },
  };
}

export default function HomePage() {
  return <LandingView lang="en" />;
}
