const DEFAULT_TIMEOUT_MS = 15_000;
const REPOSITORY = "https://api.github.com/repos/AnalyseDeCircuit/oxideterm";
const API_ENDPOINTS = new Set([
  REPOSITORY,
  REPOSITORY + "/releases/latest",
  REPOSITORY + "/releases?per_page=25",
]);

function getGitHubToken(): string | undefined {
  const token =
    process.env.GITHUB_TOKEN ||
    process.env.GH_TOKEN ||
    (import.meta.env?.GITHUB_TOKEN as string | undefined);
  const trimmed = token?.trim();
  return trimmed ? trimmed : undefined;
}

export async function githubFetch(
  url: string,
  opts: { accept?: string; timeoutMs?: number } = {},
): Promise<Response | null> {
  const headers: Record<string, string> = {
    Accept: opts.accept ?? "application/vnd.github.v3+json",
    "User-Agent": "oxideterm-web-builder",
  };
  // Registry and release-note files are public; never forward credentials to content URLs.
  const token = API_ENDPOINTS.has(url) ? getGitHubToken() : undefined;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers,
        redirect: "error",
        signal: AbortSignal.timeout(opts.timeoutMs ?? DEFAULT_TIMEOUT_MS),
      });
      if (res.ok) return res;
      await res.body?.cancel();
      if (res.status < 500 && res.status !== 429) return null;
    } catch {
      // Retry transient connection failures, never a different URL or snapshot.
    }
    if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
  }
  return null;
}

export async function githubFetchJson<T>(
  url: string,
  opts: { accept?: string; timeoutMs?: number } = {},
): Promise<T | null> {
  const res = await githubFetch(url, opts);
  if (!res) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
