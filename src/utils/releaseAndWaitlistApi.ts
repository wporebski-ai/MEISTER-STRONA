import type { ApkReleaseInfo } from '../types/showcase';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const DEFAULT_GITHUB_RELEASE_REPO = 'wporebski-ai/MEISTER-STRONA';

export function getEnvReleaseRepo(): string {
  const envRepo = import.meta.env?.VITE_GITHUB_RELEASE_REPO?.trim();
  return envRepo && envRepo.includes('/') ? envRepo : DEFAULT_GITHUB_RELEASE_REPO;
}

export function getEnvApiBaseUrl(): string {
  return (import.meta.env?.VITE_MEISTER_API_URL ?? '').trim().replace(/\/+$/, '');
}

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

export function formatReleaseDatePl(iso: string | null): string | null {
  if (!iso) return null;
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return null;
  try {
    return new Intl.DateTimeFormat('pl-PL', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date(parsed));
  } catch {
    return iso.slice(0, 10);
  }
}

interface GitHubReleaseAsset {
  name?: string;
  browser_download_url?: string;
  size?: number;
}

interface GitHubReleasePayload {
  tag_name?: string;
  published_at?: string;
  html_url?: string;
  assets?: GitHubReleaseAsset[];
}

export async function fetchLatestApkRelease(): Promise<ApkReleaseInfo> {
  const repo = getEnvReleaseRepo();
  const overrideUrl = (import.meta.env?.VITE_APK_DOWNLOAD_URL ?? '').trim();
  const fallbackDownloadUrl = buildPermanentApkUrl(repo, overrideUrl);
  const releasePageUrl = `https://github.com/${repo}/releases/latest`;

  if (overrideUrl && /^https:\/\/[^\s]+$/i.test(overrideUrl)) {
    return {
      available: true,
      downloadUrl: overrideUrl,
      releasePageUrl,
      versionTag: 'latest',
      publishedAtIso: null,
      sizeMb: null,
      repo,
    };
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) {
      return {
        available: false,
        downloadUrl: fallbackDownloadUrl,
        releasePageUrl,
        versionTag: null,
        publishedAtIso: null,
        sizeMb: null,
        repo,
      };
    }
    const data = (await res.json()) as GitHubReleasePayload;
    const apkAsset = (data.assets ?? []).find((a) =>
      (a.name ?? '').toLowerCase().endsWith('.apk')
    );
    if (!apkAsset?.browser_download_url) {
      return {
        available: false,
        downloadUrl: fallbackDownloadUrl,
        releasePageUrl: data.html_url || releasePageUrl,
        versionTag: data.tag_name ?? null,
        publishedAtIso: data.published_at ?? null,
        sizeMb: null,
        repo,
      };
    }
    const sizeMb =
      typeof apkAsset.size === 'number' && apkAsset.size > 0
        ? (apkAsset.size / (1024 * 1024)).toFixed(1)
        : null;
    return {
      available: true,
      downloadUrl: apkAsset.browser_download_url,
      releasePageUrl: data.html_url || releasePageUrl,
      versionTag: data.tag_name ?? 'v-latest',
      publishedAtIso: data.published_at ?? null,
      sizeMb,
      repo,
    };
  } catch {
    return {
      available: false,
      downloadUrl: fallbackDownloadUrl,
      releasePageUrl,
      versionTag: null,
      publishedAtIso: null,
      sizeMb: null,
      repo,
    };
  }
}

export interface WaitlistSubmitResult {
  ok: boolean;
  status: 'pending' | 'approved' | 'unconfigured' | 'error';
  message: string;
}

export async function submitBetaWaitlistRequest(input: {
  email: string;
  name?: string;
  note?: string;
}): Promise<WaitlistSubmitResult> {
  const email = input.email.trim().toLowerCase();
  if (!isValidWaitlistEmail(email)) {
    return {
      ok: false,
      status: 'error',
      message: 'Wpisz poprawny adres e-mail konta Google (np. jan.kowalski@gmail.com).',
    };
  }

  const baseUrl = getEnvApiBaseUrl();
  if (!baseUrl) {
    return {
      ok: false,
      status: 'unconfigured',
      message:
        'Formularz jest gotowy — ustaw zmienną VITE_MEISTER_API_URL w panelu Vercel na adres swojego Cloud Run (https://...run.app), żeby zapisy trafiały bezpośrednio do Firebase Firestore.',
    };
  }

  try {
    const res = await fetch(`${baseUrl}/api/public/beta-waitlist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        name: input.name?.trim() || undefined,
        note: input.note?.trim() || undefined,
        source: 'meister_strona_vercel',
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      status?: 'pending' | 'approved';
      message?: string;
      error?: string;
    };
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
        'Zgłoszenie zapisane w Firebase — Właściciel widzi Cię na liście oczekujących.',
    };
  } catch {
    return {
      ok: false,
      status: 'error',
      message: 'Brak połączenia z serwerem rejestracji Beta. Spróbuj za chwilę.',
    };
  }
}
