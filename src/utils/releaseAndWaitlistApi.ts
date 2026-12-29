import type { ApkReleaseInfo, EcosystemReleasesInfo } from '../types/showcase';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const DEFAULT_GITHUB_RELEASE_REPO = 'wporebski-ai/MEISTER-STRONA';
export const SAME_ORIGIN_MEISTER_APK_PATH = '/pobierz/meister.apk';
export const SAME_ORIGIN_DZIALKA_APK_PATH = '/pobierz/dzialka-3d.apk';
export const SZKLANY_SILNIK_WEB_URL = 'https://wplogik.vercel.app';

export function getEnvReleaseRepo(): string {
  const envRepo = import.meta.env?.VITE_GITHUB_RELEASE_REPO?.trim();
  return envRepo && envRepo.includes('/') ? envRepo : DEFAULT_GITHUB_RELEASE_REPO;
}

/** Same-origin Vercel proxy — the Cloud Run URL lives only in server-side MEISTER_API_URL. */
export const WAITLIST_PROXY_PATH = '/api/beta-waitlist';
export const RELEASES_META_PROXY_PATH = '/api/releases-meta';

export function buildPermanentApkUrl(repo = getEnvReleaseRepo(), overrideUrl = ''): string {
  const cleanOverride = overrideUrl.trim();
  if (/^https:\/\/[^\s]+$/i.test(cleanOverride)) {
    return cleanOverride;
  }
  return `https://github.com/${repo}/releases/latest/download/meister.apk`;
}

export function isValidWaitlistEmail(raw: string): boolean {
  const cleaned = raw.trim().toLowerCase();
  return cleaned.length >= 5 && cleaned.length <= 160 && EMAIL_RE.test(cleaned);
}

export function formatReleaseDatePl(
  iso: string | null,
  timeZone = 'Europe/Warsaw'
): string | null {
  if (!iso) return null;
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return null;
  try {
    return new Intl.DateTimeFormat('pl-PL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone,
    }).format(new Date(parsed));
  } catch {
    return iso.slice(0, 16).replace('T', ', ');
  }
}

export interface GitHubReleaseAsset {
  name?: string;
  browser_download_url?: string;
  size?: number;
  updated_at?: string;
  created_at?: string;
}

export interface GitHubReleasePayload {
  tag_name?: string;
  published_at?: string;
  html_url?: string;
  assets?: GitHubReleaseAsset[];
}

function formatAssetSizeMb(size: number | undefined): string | null {
  return typeof size === 'number' && size > 0 ? (size / (1024 * 1024)).toFixed(1) : null;
}

function buildMissingApkInfo(downloadUrl: string, releasePageUrl: string, repo: string): ApkReleaseInfo {
  return {
    available: false,
    downloadUrl,
    releasePageUrl,
    versionTag: null,
    publishedAtIso: null,
    sizeMb: null,
    repo,
  };
}

export function parseEcosystemReleasePayload(
  data: GitHubReleasePayload,
  repo: string,
  meisterOverrideUrl = ''
): EcosystemReleasesInfo {
  const releasePageUrl = data.html_url || `https://github.com/${repo}/releases/latest`;
  const cleanOverride = meisterOverrideUrl.trim();
  const hasOverride = /^https:\/\/[^\s]+$/i.test(cleanOverride);
  const assets = data.assets ?? [];

  const meisterAsset = assets.find((a) => (a.name ?? '').toLowerCase() === 'meister.apk');
  const dzialkaAsset = assets.find((a) => (a.name ?? '').toLowerCase() === 'dzialka-3d.apk');

  const meister: ApkReleaseInfo = hasOverride
    ? {
        available: true,
        downloadUrl: cleanOverride,
        releasePageUrl,
        versionTag: data.tag_name ?? 'latest',
        publishedAtIso: meisterAsset?.updated_at ?? meisterAsset?.created_at ?? data.published_at ?? null,
        sizeMb: formatAssetSizeMb(meisterAsset?.size),
        repo,
      }
    : meisterAsset?.browser_download_url
      ? {
          available: true,
          downloadUrl: SAME_ORIGIN_MEISTER_APK_PATH,
          releasePageUrl,
          versionTag: data.tag_name ?? 'v-latest',
          publishedAtIso: meisterAsset.updated_at ?? meisterAsset.created_at ?? data.published_at ?? null,
          sizeMb: formatAssetSizeMb(meisterAsset.size),
          repo,
        }
      : buildMissingApkInfo(SAME_ORIGIN_MEISTER_APK_PATH, releasePageUrl, repo);

  const dzialka: ApkReleaseInfo = dzialkaAsset?.browser_download_url
    ? {
        available: true,
        downloadUrl: SAME_ORIGIN_DZIALKA_APK_PATH,
        releasePageUrl,
        versionTag: data.tag_name ?? 'v-latest',
        publishedAtIso: dzialkaAsset.updated_at ?? dzialkaAsset.created_at ?? data.published_at ?? null,
        sizeMb: formatAssetSizeMb(dzialkaAsset.size),
        repo,
      }
    : buildMissingApkInfo(SAME_ORIGIN_DZIALKA_APK_PATH, releasePageUrl, repo);

  return {
    meister,
    dzialka,
    silnikUrl: SZKLANY_SILNIK_WEB_URL,
  };
}

export async function fetchLatestEcosystemReleases(): Promise<EcosystemReleasesInfo> {
  const repo = getEnvReleaseRepo();
  const overrideUrl = (import.meta.env?.VITE_APK_DOWNLOAD_URL ?? '').trim();
  const releasePageUrl = `https://github.com/${repo}/releases/latest`;

  try {
    const metaRes = await fetch(RELEASES_META_PROXY_PATH, { cache: 'no-store' });
    if (metaRes.ok && metaRes.headers.get('content-type')?.includes('application/json')) {
      const data = (await metaRes.json()) as GitHubReleasePayload;
      const parsed = parseEcosystemReleasePayload(data, repo, overrideUrl);
      if (parsed.meister.available || parsed.dzialka.available) {
        return parsed;
      }
    }
  } catch {
    // Fall through to GitHub REST API (e.g. local vite dev without serverless api/)
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as GitHubReleasePayload;
      const parsed = parseEcosystemReleasePayload(data, repo, overrideUrl);
      if (parsed.meister.available || parsed.dzialka.available) {
        return parsed;
      }
    }
  } catch {
    // Fall through to safe direct-download fallback below
  }

  const meisterUrl = /^https:\/\/[^\s]+$/i.test(overrideUrl)
    ? overrideUrl
    : SAME_ORIGIN_MEISTER_APK_PATH;

  return {
    meister: {
      available: true,
      downloadUrl: meisterUrl,
      releasePageUrl,
      versionTag: 'v-latest',
      publishedAtIso: null,
      sizeMb: null,
      repo,
    },
    dzialka: {
      available: true,
      downloadUrl: SAME_ORIGIN_DZIALKA_APK_PATH,
      releasePageUrl,
      versionTag: 'v-latest',
      publishedAtIso: null,
      sizeMb: null,
      repo,
    },
    silnikUrl: SZKLANY_SILNIK_WEB_URL,
  };
}

export async function fetchLatestApkRelease(): Promise<ApkReleaseInfo> {
  const eco = await fetchLatestEcosystemReleases();
  return eco.meister;
}

export interface WaitlistSubmitResult {
  ok: boolean;
  status: 'pending' | 'approved' | 'unconfigured' | 'error';
  message: string;
}

/** Joins the chosen usage type and free-text description into one backend `note` (max 240). */
export function buildWaitlistNote(usage: 'firma' | 'prywatnie' | null, description: string): string {
  const label = usage === 'firma' ? 'Do firmy' : usage === 'prywatnie' ? 'Prywatnie' : '';
  const text = description.replace(/\s+/g, ' ').trim();
  return [label, text].filter(Boolean).join(' · ').slice(0, 240);
}

export async function submitBetaWaitlistRequest(input: {
  email: string;
  note?: string;
  honeypot?: string;
}): Promise<WaitlistSubmitResult> {
  const email = input.email.trim().toLowerCase();
  if (!isValidWaitlistEmail(email)) {
    return {
      ok: false,
      status: 'error',
      message: 'Wpisz poprawny adres e-mail konta Google (np. jan.kowalski@gmail.com).',
    };
  }

  try {
    const res = await fetch(WAITLIST_PROXY_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        note: input.note?.trim() || undefined,
        honeypot: input.honeypot?.trim() || undefined,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      code?: string;
      status?: 'pending' | 'approved';
      message?: string;
      error?: string;
    };
    if (data.code === 'unconfigured') {
      return {
        ok: false,
        status: 'unconfigured',
        message: data.error || 'Zapisy chwilowo nieaktywne — spróbuj ponownie później.',
      };
    }
    if (!res.ok) {
      return {
        ok: false,
        status: 'error',
        message: data.error || 'Nie udało się wysłać zgłoszenia. Spróbuj ponownie za chwilę.',
      };
    }
    return {
      ok: true,
      status: data.status === 'approved' ? 'approved' : 'pending',
      message:
        data.message ||
        'Gotowe! Jesteś na liście testerów — odezwiemy się na Twój adres Gmail.',
    };
  } catch {
    return {
      ok: false,
      status: 'error',
      message: 'Brak połączenia z serwerem rejestracji Beta. Spróbuj za chwilę.',
    };
  }
}
