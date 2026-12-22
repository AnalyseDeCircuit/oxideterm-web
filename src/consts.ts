import { githubFetchJson } from "@/lib/github";

export const releasesUrl = "https://github.com/AnalyseDeCircuit/oxideterm/releases";
export const pluginsRepoUrl = "https://github.com/AnalyseDeCircuit/oxideterm-plugins";

type StableRelease = {
  tag: string;
  version: string;
  assets: ReadonlySet<string>;
};

let stableRelease: Promise<StableRelease> | undefined;

export function getStableRelease(): Promise<StableRelease> {
  return (stableRelease ??= fetchStableRelease());
}

async function fetchStableRelease(): Promise<StableRelease> {
  const data = await githubFetchJson<{
    tag_name?: string;
    draft?: boolean;
    prerelease?: boolean;
    assets?: Array<{ name?: string; state?: string }>;
  }>("https://api.github.com/repos/AnalyseDeCircuit/oxideterm/releases/latest");
  if (!data) throw new Error("Unable to load the latest OxideTerm release");
  const version =
    typeof data.tag_name === "string"
      ? /^v(\d+\.\d+\.\d+)$/.exec(data.tag_name)?.[1]
      : undefined;
  if (!version || data.draft || data.prerelease || !Array.isArray(data.assets)) {
    throw new Error("Invalid stable release metadata");
  }
  const assets = new Set<string>();
  for (const asset of data.assets) {
    if (typeof asset?.name === "string" && asset.state === "uploaded") assets.add(asset.name);
  }
  if (!assets.size) throw new Error("Stable release has no uploaded files");
  return { tag: data.tag_name!, version, assets };
}

// GitHub star count — fetched from GitHub repo API at build time.
// Returns null if the API call fails (button degrades gracefully).
let _cachedStars: Promise<string | null> | undefined;

export function getGitHubStars(): Promise<string | null> {
  return (_cachedStars ??= fetchGitHubStars());
}

async function fetchGitHubStars(): Promise<string | null> {
  const data = await githubFetchJson<{ stargazers_count?: number }>(
    "https://api.github.com/repos/AnalyseDeCircuit/oxideterm",
    { timeoutMs: 6000 },
  );
  if (!data || typeof data.stargazers_count !== "number") return null;
  const count = data.stargazers_count;
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(count);
}
