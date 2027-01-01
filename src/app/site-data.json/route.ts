import { getStableRelease } from "@/consts";
import { getPluginCatalog } from "@/lib/plugins";
import { getChangelogReleases } from "@/lib/releases";

export const dynamic = "force-static";

export async function GET() {
  const [stable, releases, catalog] = await Promise.all([
    getStableRelease(),
    getChangelogReleases(),
    getPluginCatalog(),
  ]);
  return Response.json({
    stable: stable.tag,
    assets: [...stable.assets].sort(),
    releases: releases.map((r) => [r.tag, r.publishedAt, r.prerelease, r.assetCount]),
    plugins: catalog.revisions,
  });
}
