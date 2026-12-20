import crypto from 'node:crypto';

/**
 * Serwerowy pośrednik Vercela dla formularza zapisów na testy Beta.
 *
 * Przeglądarka wysyła e-mail i opcjonalny opis na `/api/beta-waitlist` (ta sama domena),
 * a ta funkcja sprawdza pułapkę na boty (honeypot), wylicza skrót SHA-256 prawdziwego IP
 * odwiedzającego i przekazuje zgłoszenie do serwera Meistra (limit 2/dzień na IP + lista
 * Odrzuceni w Firestore). Adres Cloud Run siedzi wyłącznie w `MEISTER_API_URL` (Secret).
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

function extractVisitorIp(request: Request): string {
  const vercelFwd = request.headers.get('x-vercel-forwarded-for');
  const fwd = vercelFwd || request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '';
  const first = fwd.split(',')[0]?.trim() ?? '';
  return first || 'unknown';
}

function hashVisitorIp(ip: string): string {
  return crypto.createHash('sha256').update(`meister_wl_ip:${ip}`).digest('hex').slice(0, 24);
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
  let honeypot = '';
  try {
    const parsed = JSON.parse(raw) as { email?: unknown; note?: unknown; honeypot?: unknown };
    email = typeof parsed.email === 'string' ? parsed.email.trim().toLowerCase() : '';
    note =
      typeof parsed.note === 'string'
        ? parsed.note.replace(/\s+/g, ' ').trim().slice(0, MAX_NOTE_CHARS)
        : '';
    honeypot = typeof parsed.honeypot === 'string' ? parsed.honeypot.trim() : '';
  } catch {
    return json(400, { ok: false, error: 'Nieprawidłowe zgłoszenie.' });
  }

  // Silent bot trap: if hidden honeypot field was filled, pretend success without hitting Cloud Run.
  if (honeypot.length > 0) {
    return json(200, {
      ok: true,
      status: 'pending',
      message: 'Gotowe! Jesteś na liście testerów — odezwiemy się na Twój adres Gmail.',
    });
  }

  if (email.length < 5 || email.length > 160 || !EMAIL_RE.test(email)) {
    return json(400, {
      ok: false,
      error: 'Wpisz poprawny adres e-mail konta Google (np. jan.kowalski@gmail.com).',
    });
  }

  const clientIpHash = hashVisitorIp(extractVisitorIp(request));

  try {
    const upstream = await fetch(`${baseUrl}/api/public/beta-waitlist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        ...(note ? { note } : {}),
        clientIpHash,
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
