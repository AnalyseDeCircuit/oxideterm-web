import type { Element, ElementContent, Root, Text } from "hast";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import { getStableRelease, releasesUrl } from "@/consts";
import { githubFetch, githubFetchJson } from "@/lib/github";

export interface ChangelogRelease {
  tag: string;
  name: string;
  publishedAt: string;
  prerelease: boolean;
  htmlUrl: string;
  zhHtml: string;
  enHtml: string;
  assetCount: number;
}

interface RawGitHubRelease {
  tag_name?: string;
  name?: string;
  published_at?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: Array<{ name?: string; state?: string; size?: number }>;
}

const RELEASES_API_URL =
  "https://api.github.com/repos/AnalyseDeCircuit/oxideterm/releases?per_page=25";

const PROJECT = "https://github.com/AnalyseDeCircuit/oxideterm";

function linkIssues(node: Text): ElementContent[] {
  const parts: ElementContent[] = [];
  const pattern = /(?<![\w/#])#([1-9]\d*)\b/g;
  let offset = 0;
  for (const match of node.value.matchAll(pattern)) {
    if (match.index > offset) parts.push({ type: "text", value: node.value.slice(offset, match.index) });
    parts.push({
      type: "element",
      tagName: "a",
      properties: { href: PROJECT + "/issues/" + match[1], target: "_blank", rel: ["noopener", "noreferrer"] },
      children: [{ type: "text", value: match[0] }],
    });
    offset = match.index + match[0].length;
  }
  if (offset === 0) return [node];
  if (offset < node.value.length) parts.push({ type: "text", value: node.value.slice(offset) });
  return parts;
}

function prepareProse(parent: Root | Element, insideLink = false) {
  const children: ElementContent[] = [];
  for (const node of parent.children) {
    if (node.type === "text") {
      if (insideLink) children.push(node);
      else children.push(...linkIssues(node));
      continue;
    }
    if (node.type !== "element") continue;
    if (node.tagName === "img") {
      children.push({ type: "text", value: String(node.properties.alt ?? "") });
      continue;
    }
    if (node.tagName === "a") {
      prepareProse(node, true);
      const href = String(node.properties.href ?? "");
      if (!/^https?:\/\//i.test(href) || !URL.canParse(href)) {
        node.tagName = "span";
        node.properties = {};
      } else {
        node.properties = { href, target: "_blank", rel: ["noopener", "noreferrer"] };
      }
    } else if (node.tagName !== "code" && node.tagName !== "pre") {
      prepareProse(node, insideLink);
    }
    children.push(node);
  }
  parent.children = children;
}

// Raw HTML stays disabled. Resolve issue numbers only in prose, never inside links or code.
const markdown = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(() => (tree: Root) => prepareProse(tree))
  .use(rehypeStringify);

function renderNotes(source: string, tag: string) {
  // CommonMark cannot close emphasis between a full-width colon and a Han character.
  const prose = source.replace(/^(\*\*[^*\n]+)：\*\*(?=\p{Script=Han})/gmu, "$1**：");
  const html = String(markdown.processSync(prose)).trim();
  if (!html) throw new Error("Empty release notes for " + tag);
  return html;
}

async function versionedNotes(tag: string, file: string) {
  const url = "https://raw.githubusercontent.com/AnalyseDeCircuit/oxideterm/" +
    tag + "/.github/release-notes/" + file + ".md";
  const response = await githubFetch(url, { accept: "text/plain" });
  if (!response) throw new Error("Cannot load " + file + " for " + tag);
  const sections = new Map<string, string>();
  for (const part of (await response.text()).split(/^## /m).slice(1)) {
    const end = part.indexOf("\n");
    if (end > 0) sections.set(part.slice(0, end).trim(), part.slice(end).trim());
  }
  return sections;
}

async function previewNotes(tag: string, version: string) {
  const file = version.includes("preview") ? "gpui-preview-changelog" : "beta-changelog";
  const entry = (await versionedNotes(tag, file)).get(version);
  const parts = entry?.match(/^### 中文\s+([\s\S]+?)^### English\s+([\s\S]+)$/m);
  if (!parts) throw new Error("Missing bilingual preview notes for " + tag);
  return { zh: parts[1], en: parts[2] };
}

let cachedReleases: Promise<ChangelogRelease[]> | undefined;

export function getChangelogReleases(): Promise<ChangelogRelease[]> {
  return (cachedReleases ??= fetchChangelogReleases());
}

async function fetchChangelogReleases(): Promise<ChangelogRelease[]> {
  const [data, stable] = await Promise.all([
    githubFetchJson<RawGitHubRelease[]>(RELEASES_API_URL),
    getStableRelease(),
  ]);
  if (!Array.isArray(data) || !data.some((r) => !r.draft && !r.prerelease && r.tag_name === stable.tag)) {
    throw new Error("Published releases are missing or out of sync with the latest download");
  }

  // Both stable files contain every historical section. Pin them to the same published
  // tag as the download buttons, not main or the installation footer of a GitHub Release.
  const [english, chinese] = await Promise.all([
    versionedNotes(stable.tag, "stable-changelog"),
    versionedNotes(stable.tag, "stable-changelog.zh"),
  ]);
  return Promise.all(data.filter((r) => !r.draft).map(async (rel) => {
    const tag = rel.tag_name;
    const version = tag?.match(/^(?:(?:native|gpui)-)?v(\d+\.\d+\.\d+(?:-[\w.-]+)?)$/)?.[1];
    if (!tag || !version || !rel.published_at || !Number.isFinite(Date.parse(rel.published_at))) {
      throw new Error("Invalid published release metadata");
    }
    const notes = rel.prerelease
      ? await previewNotes(tag, version)
      : { en: english.get(version), zh: chinese.get(version) };
    if (!notes.en || !notes.zh) throw new Error("Missing bilingual release notes for " + tag);
    return {
      tag,
      name: rel.name?.trim() || tag,
      publishedAt: rel.published_at,
      prerelease: Boolean(rel.prerelease),
      htmlUrl: releasesUrl + "/tag/" + tag,
      zhHtml: renderNotes(notes.zh, tag),
      enHtml: renderNotes(notes.en, tag),
      assetCount: rel.assets?.filter((a) => a.state === "uploaded").length ?? 0,
    };
  }));
}
