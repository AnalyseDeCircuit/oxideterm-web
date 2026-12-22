import { appendFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";

const api = "https://api.github.com/repos/AnalyseDeCircuit/oxideterm/releases";

async function read(url) {
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(url + " returned HTTP " + response.status);
  return response.json();
}

const [deployed, stable, releases, index] = await Promise.all([
  read("https://oxideterm.app/site-data.json"),
  read(api + "/latest"),
  read(api + "?per_page=25"),
  read("https://raw.githubusercontent.com/AnalyseDeCircuit/oxideterm-plugins/main/registry/v2/index.json"),
]);
if (!stable.tag_name || !stable.assets?.length || !releases.length ||
    index.version !== 2 || !index.plugins?.length) {
  throw new Error("Cannot determine the published site data");
}
const current = {
  stable: stable.tag_name,
  assets: stable.assets.filter((a) => a.state === "uploaded").map((a) => a.name).sort(),
  releases: releases.filter((r) => !r.draft).map((r) => [
    r.tag_name, r.published_at, r.prerelease, r.assets.filter((a) => a.state === "uploaded").length,
  ]),
  plugins: Object.fromEntries(index.plugins.map((p) => [p.id, p.version + ":" + p.history.checksum])),
};
const changed = !isDeepStrictEqual(current, deployed);
console.log(changed ? "Published data changed." : "Site is up to date.");
if (process.env.GITHUB_OUTPUT) {
  await appendFile(process.env.GITHUB_OUTPUT, "changed=" + changed + "\n");
}
