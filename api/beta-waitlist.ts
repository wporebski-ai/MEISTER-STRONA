/**
 * Serwerowy pośrednik Vercela dla formularza zapisów na testy Beta.
 *
 * Przyjmuje WYŁĄCZNIE zgłoszenia z zalogowanego konta Google (nagłówek
 * `Authorization: Bearer <Google ID token>`). Serwer Meistra sam weryfikuje
 * token i bierze z niego adres e-mail — zmyślonych adresów nie da się wysłać.
 * Adres Cloud Run siedzi tylko w zmiennej `MEISTER_API_URL` (Secret w Vercel).
 */

const MAX_BODY_BYTES = 2_000;
const MAX_NOTE_CHARS = 240;
const MAX_TOKEN_CHARS = 4_096;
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

  const authHeader = request.headers.get('authorization') ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || token.length > MAX_TOKEN_CHARS) {
    return json(401, { ok: false, error: 'Zaloguj się kontem Google, żeby wysłać zgłoszenie.' });
  }

  const raw = await request.text().catch(() => '');
  if (raw.length > MAX_BODY_BYTES) {
    return json(400, { ok: false, error: 'Nieprawidłowe zgłoszenie.' });
  }

  let note = '';
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { note?: unknown };
      note =
        typeof parsed.note === 'string'
          ? parsed.note.replace(/\s+/g, ' ').trim().slice(0, MAX_NOTE_CHARS)
          : '';
    } catch {
      return json(400, { ok: false, error: 'Nieprawidłowe zgłoszenie.' });
    }
  }

  try {
    const upstream = await fetch(`${baseUrl}/api/public/beta-waitlist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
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
