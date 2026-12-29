/**
 * Serwerowy odczyt dokładnej daty (co do sekundy) i rozmiaru obu plików .apk
 * przez lekkie zapytania HEAD na publiczne przekierowania GitHub Releases.
 * Omija limit 60 zapytań/h anonimowego GitHub REST API na współdzielonych IP.
 */

const DEFAULT_REPO = 'wporebski-ai/MEISTER-STRONA';
const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const UPSTREAM_TIMEOUT_MS = 6_000;

interface ReleaseAssetMeta {
  name: string;
  browser_download_url: string;
  updated_at?: string;
  size?: number;
}

const TRACKED_ASSETS = [
  { name: 'meister.apk', downloadPath: '/pobierz/meister.apk' },
  { name: 'dzialka-3d.apk', downloadPath: '/pobierz/dzialka-3d.apk' },
] as const;

async function probeAsset(
  repo: string,
  name: string,
  downloadPath: string
): Promise<ReleaseAssetMeta | null> {
  try {
    const res = await fetch(`https://github.com/${repo}/releases/latest/download/${name}`, {
      method: 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!res.ok) return null;

    const lastModifiedRaw = res.headers.get('last-modified');
    const parsedMs = lastModifiedRaw ? Date.parse(lastModifiedRaw) : Number.NaN;
    const updatedAt = Number.isFinite(parsedMs) ? new Date(parsedMs).toISOString() : undefined;

    const sizeNum = Number(res.headers.get('content-length') ?? 0);
    const size = Number.isFinite(sizeNum) && sizeNum > 0 ? sizeNum : undefined;

    return {
      name,
      browser_download_url: downloadPath,
      ...(updatedAt ? { updated_at: updatedAt } : {}),
      ...(size ? { size } : {}),
    };
  } catch {
    return null;
  }
}

export async function GET(): Promise<Response> {
  const envRepo = (process.env.VITE_GITHUB_RELEASE_REPO ?? '').trim();
  const repo = REPO_RE.test(envRepo) ? envRepo : DEFAULT_REPO;

  const results = await Promise.all(
    TRACKED_ASSETS.map((a) => probeAsset(repo, a.name, a.downloadPath))
  );
  const assets = results.filter((item): item is ReleaseAssetMeta => item !== null);

  return new Response(
    JSON.stringify({
      tag_name: 'v-latest',
      assets,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}
