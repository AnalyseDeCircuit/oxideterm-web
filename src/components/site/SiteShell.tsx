import type { ReactNode } from "react";
import type { LangKey, PageRoute } from "@/i18n";
import { getGitHubStars } from "@/consts";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

interface SiteShellProps {
  lang: LangKey;
  pageRoute?: PageRoute;
  children: ReactNode;
}

export async function SiteShell({ lang, pageRoute = "home", children }: SiteShellProps) {
  const stars = await getGitHubStars();

  return (
    <div className="ox-site-root ox-body">
      <SiteHeader lang={lang} stars={stars} pageRoute={pageRoute} />
      <main className="ox-main">{children}</main>
      <SiteFooter lang={lang} pageRoute={pageRoute} />
    </div>
  );
}
