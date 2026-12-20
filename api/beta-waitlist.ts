/**
 * Serwerowy pośrednik Vercela dla formularza zapisów na testy Beta.
 *
 * Przeglądarka wysyła e-mail na `/api/beta-waitlist` (ta sama domena),
 * a dopiero ta funkcja przekazuje go do serwera Meistra na Cloud Run.
 * Adres Cloud Run siedzi wyłącznie w zmiennej `MEISTER_API_URL` (typ Secret
 * w panelu Vercel) i nigdy nie trafia do przeglądarki ani do repozytorium.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_BODY_BYTES = 2_000;
const MAX_NOTE_CHARS = 240;
const UPSTREAM_TIMEOUT_MS = 8_000;

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  const baseUrl = (process.env.MEISTER_API_URL ?? '').trim().replace(/\/+$/, '');
  if (!/^https:\/\/[^\s]+$/i.test(baseUrl)) {
    return json(503, {
      ok: false,
      code: 'unconfigured',
      error: 'Zapisy chwilowo nieaktywne — spróbuj ponownie później.',
    });
  }

  const raw = await request.text().catch(() => '');
  if (raw.length === 0 || raw.length > MAX_BODY_BYTES) {
    return json(400, { ok: false, error: 'Nieprawidłowe zgłoszenie.' });
  }

  let email = '';
  let note = '';
  try {
    const parsed = JSON.parse(raw) as { email?: unknown; note?: unknown };
    email = typeof parsed.email === 'string' ? parsed.email.trim().toLowerCase() : '';
    note =
      typeof parsed.note === 'string'
        ? parsed.note.replace(/\s+/g, ' ').trim().slice(0, MAX_NOTE_CHARS)
        : '';
  } catch {
    return json(400, { ok: false, error: 'Nieprawidłowe zgłoszenie.' });
  }

  if (email.length < 5 || email.length > 160 || !EMAIL_RE.test(email)) {
    return json(400, {
      ok: false,
      error: 'Wpisz poprawny adres e-mail konta Google (np. jan.kowalski@gmail.com).',
    });
  }

  try {
    const upstream = await fetch(`${baseUrl}/api/public/beta-waitlist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        ...(note ? { note } : {}),
        source: 'meister_strona_vercel',
      }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    const data = (await upstream.json().catch(() => ({}))) as {
      status?: 'pending' | 'approved';
      message?: string;
      error?: string;
    };
    if (!upstream.ok) {
      return json(upstream.status >= 500 ? 502 : upstream.status, {
        ok: false,
        error: data.error || 'Nie udało się zapisać zgłoszenia. Spróbuj za chwilę.',
      });
    }
    return json(200, {
      ok: true,
      status: data.status === 'approved' ? 'approved' : 'pending',
      message: data.message,
    });
  } catch {
    return json(502, {
      ok: false,
      error: 'Serwer zapisów nie odpowiada. Spróbuj za chwilę.',
    });
  }
}
