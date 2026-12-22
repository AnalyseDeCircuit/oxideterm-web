import { createHash } from "node:crypto";
import { githubFetch, githubFetchJson } from "@/lib/github";

export const PLUGIN_CATEGORIES = [
  "remote-connections",
  "acp",
  "host-tools",
  "host-sources",
  "workspace",
  "preview",
  "utilities",
  "language",
  "backgrounds",
] as const;

export type PluginCategory = (typeof PLUGIN_CATEGORIES)[number];

export type PlatformOs = "macos" | "windows" | "linux" | "other";

export interface PluginPackage {
  target: string;
  os: PlatformOs;
  archLabel: string;
  downloadUrl: string;
  filename: string;
  checksum: string;
  size: number;
  sizeLabel: string;
}

export interface PluginPlatformGroup {
  os: PlatformOs;
  packages: PluginPackage[];
}

export interface PluginEntry {
  id: string;
  name: string;
  description: string;
  author: string;
  license: string;
  licenseUrl?: string;
  homepage?: string;
  tags: string[];
  primaryCategory: PluginCategory;
  capabilitiesSummary: string[];
  version: string;
  minOxideTerm?: string;
  latestReleaseAt?: string;
  universalPackage?: PluginPackage;
  platformGroups: PluginPlatformGroup[];
}

export interface PluginCatalog {
  plugins: PluginEntry[];
  categoryCounts: Record<string, number>;
  revisions: Record<string, string>;
}

interface RawRegistryIndex {
  version?: number;
  plugins?: RawIndexPlugin[];
}

interface RawIndexPlugin {
  id: string;
  name: string;
  description?: string;
  author?: string;
  license?: string;
  licenseUrl?: string;
  homepage?: string;
  tags?: string[];
  capabilitiesSummary?: string[];
  version: string;
  engines?: { oxideterm?: string };
  latestReleaseAt?: string;
  updatedAt?: string;
  history?: {
    downloadUrl?: string;
    checksum?: string;
    size?: number;
  };
}

interface RawPackage {
  target?: string;
  downloadUrl?: string;
  checksum?: string;
  size?: number;
}

interface RawHistoryFile {
  id: string;
  minOxideTermVersion?: string;
  releases?: Array<{
    version?: string;
    engines?: { oxideterm?: string };
    packages?: RawPackage[];
  }>;
}

const REGISTRY = "https://raw.githubusercontent.com/AnalyseDeCircuit/oxideterm-plugins/main/registry/v2";
const SHA256 = /^sha256:([a-f0-9]{64})$/;

const OS_ORDER: PlatformOs[] = ["macos", "windows", "linux", "other"];

const TARGET_MAP: Record<string, { os: PlatformOs; archLabel: string }> = {
  "aarch64-apple-darwin": { os: "macos", archLabel: "Apple Silicon (ARM64)" },
  "x86_64-apple-darwin": { os: "macos", archLabel: "Intel (x64)" },
  "x86_64-pc-windows-msvc": { os: "windows", archLabel: "x64" },
  "aarch64-pc-windows-msvc": { os: "windows", archLabel: "ARM64" },
  "x86_64-unknown-linux-gnu": { os: "linux", archLabel: "x64" },
  "aarch64-unknown-linux-gnu": { os: "linux", archLabel: "ARM64" },
  "riscv64gc-unknown-linux-gnu": { os: "linux", archLabel: "RISC-V 64" },
  "loongarch64-unknown-linux-gnu": { os: "linux", archLabel: "LoongArch 64" },
};

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function normalizeCategory(tags: string[]): PluginCategory {
  for (const tag of tags) {
    if ((PLUGIN_CATEGORIES as readonly string[]).includes(tag)) {
      return tag as PluginCategory;
    }
  }
  return "utilities";
}

function publicLink(url?: string): string | undefined {
  if (!url || !URL.canParse(url)) return;
  const parsed = new URL(url);
  if (parsed.protocol === "https:" && !parsed.username && !parsed.password) return parsed.href;
}

function normalizePackage(raw: RawPackage): PluginPackage {
  // Community plugins also publish to their own GitHub release repositories.
  const zip = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\/[\w.+-]+\/([\w.+-]+\.zip)$/;
  const filename = raw.downloadUrl?.match(zip)?.[1];
  const cleanChecksum = raw.checksum?.match(SHA256)?.[1];
  const size = raw.size;
  if (!filename || !raw.downloadUrl || !raw.target || !/^[\w-]+$/.test(raw.target) ||
      !cleanChecksum || !size || !Number.isSafeInteger(size) || size < 1) {
    throw new Error("Invalid registry download, target, size or checksum");
  }
  const mapped = Object.hasOwn(TARGET_MAP, raw.target)
    ? TARGET_MAP[raw.target] : { os: "other" as const, archLabel: raw.target };
  return {
    target: raw.target,
    os: mapped.os,
    archLabel: mapped.archLabel,
    downloadUrl: raw.downloadUrl,
    filename,
    checksum: cleanChecksum,
    size,
    sizeLabel: formatBytes(size),
  };
}

function groupPackages(rawPackages: RawPackage[]): {
  universalPackage?: PluginPackage;
  platformGroups: PluginPlatformGroup[];
} {
  const packages = rawPackages.map(normalizePackage);
  if (!packages.length || new Set(packages.map((p) => p.target)).size !== packages.length) {
    throw new Error("Missing or duplicate plugin targets");
  }
  if (packages.length === 1 && packages[0].target === "any") {
    return {
      universalPackage: {
        ...packages[0],
        archLabel: "Universal",
      },
      platformGroups: [],
    };
  }

  const byOs = new Map<PlatformOs, PluginPackage[]>();
  for (const pkg of packages) {
    const list = byOs.get(pkg.os) ?? [];
    list.push(pkg);
    byOs.set(pkg.os, list);
  }
  const platformGroups: PluginPlatformGroup[] = [];
  for (const os of OS_ORDER) {
    const list = byOs.get(os);
    if (list && list.length > 0) {
      platformGroups.push({ os, packages: list });
    }
  }
  return { platformGroups };
}

async function fetchHistory(plugin: RawIndexPlugin): Promise<RawHistoryFile> {
  const { history, id } = plugin;
  const digest = history?.checksum?.match(SHA256)?.[1];
  if (!/^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)+$/.test(id) || !digest ||
      !history?.size || !Number.isSafeInteger(history.size) || history.size < 1) {
    throw new Error("Invalid plugin history reference");
  }
  const url = REGISTRY + "/plugins/" + id + "/" + digest + ".json";
  if (history.downloadUrl !== url) throw new Error("Unexpected registry path for " + id);
  const response = await githubFetch(url, { accept: "application/json" });
  if (!response) throw new Error("Cannot load plugin history for " + id);
  // Registry V2 binds the package manifest to the index by byte count and digest.
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length !== history.size || createHash("sha256").update(bytes).digest("hex") !== digest) {
    throw new Error("Plugin history failed the registry integrity check: " + id);
  }
  const file: RawHistoryFile = JSON.parse(new TextDecoder().decode(bytes));
  if (file.id !== id) throw new Error("Mismatched plugin history: " + id);
  return file;
}

async function mapPool<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const i = cursor++;
      results[i] = await worker(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run()));
  return results;
}

let cachedCatalog: Promise<PluginCatalog> | undefined;

export function getPluginCatalog(): Promise<PluginCatalog> {
  return (cachedCatalog ??= loadPluginCatalog());
}

async function loadPluginCatalog(): Promise<PluginCatalog> {
  const rawIndex = await githubFetchJson<RawRegistryIndex>(REGISTRY + "/index.json", {
    accept: "application/json",
  });
  if (rawIndex?.version !== 2 || !Array.isArray(rawIndex.plugins) || !rawIndex.plugins.length ||
      new Set(rawIndex.plugins.map((p) => p.id)).size !== rawIndex.plugins.length) {
    throw new Error("OxideTerm registry V2 is unavailable, empty or inconsistent");
  }

  const entries = await mapPool(rawIndex.plugins, 12, async (raw): Promise<PluginEntry> => {
    const history = await fetchHistory(raw);
    const matches = history.releases?.filter((r) => r.version === raw.version);
    if (!raw.version || !raw.name || matches?.length !== 1 || !matches[0].packages?.length) {
      throw new Error("Missing or ambiguous release for " + raw.id + "@" + raw.version);
    }
    const latestRelease = matches[0];
    const { universalPackage, platformGroups } = groupPackages(matches[0].packages);
    const tags = Array.isArray(raw.tags) ? raw.tags : [];
    const primaryCategory = normalizeCategory(tags);
    const minOxideTerm =
      raw.engines?.oxideterm ??
      latestRelease?.engines?.oxideterm ??
      (history?.minOxideTermVersion ? `>=${history.minOxideTermVersion}` : undefined);

    return {
      id: raw.id,
      name: raw.name,
      description: raw.description ?? "",
      author: raw.author ?? "OxideTerm",
      license: raw.license ?? "",
      licenseUrl: publicLink(raw.licenseUrl),
      homepage: publicLink(raw.homepage),
      tags,
      primaryCategory,
      capabilitiesSummary: Array.isArray(raw.capabilitiesSummary) ? raw.capabilitiesSummary : [],
      version: raw.version,
      minOxideTerm,
      latestReleaseAt: raw.latestReleaseAt ?? raw.updatedAt,
      universalPackage,
      platformGroups,
    };
  });

  // Showcase functional plugins first (newest release first), then language packs alphabetically.
  entries.sort((a, b) => {
    const aLang = a.primaryCategory === "language" ? 1 : 0;
    const bLang = b.primaryCategory === "language" ? 1 : 0;
    if (aLang !== bLang) return aLang - bLang;
    if (aLang === 1) return a.name.localeCompare(b.name);
    const aTime = a.latestReleaseAt ? Date.parse(a.latestReleaseAt) : 0;
    const bTime = b.latestReleaseAt ? Date.parse(b.latestReleaseAt) : 0;
    if (bTime !== aTime) return bTime - aTime;
    return a.name.localeCompare(b.name);
  });

  const categoryCounts: Record<string, number> = {};
  for (const cat of PLUGIN_CATEGORIES) categoryCounts[cat] = 0;
  for (const entry of entries) {
    categoryCounts[entry.primaryCategory] = (categoryCounts[entry.primaryCategory] ?? 0) + 1;
  }

  const revisions = Object.fromEntries(rawIndex.plugins.map((p) => [p.id, p.version + ":" + p.history!.checksum]));
  return { plugins: entries, categoryCounts, revisions };
}
