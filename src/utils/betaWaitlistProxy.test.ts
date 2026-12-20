/// <reference types="node" />
import assert from 'node:assert/strict';
import test from 'node:test';
import { POST } from '../../api/beta-waitlist.ts';

const req = (body: string) =>
  new Request('https://example.test/api/beta-waitlist', { method: 'POST', body });

test('waitlist proxy reports unconfigured when MEISTER_API_URL is missing', async () => {
  delete process.env.MEISTER_API_URL;
  const res = await POST(req(JSON.stringify({ email: 'jan.kowalski@gmail.com' })));
  assert.equal(res.status, 503);
  const data = (await res.json()) as { code?: string };
  assert.equal(data.code, 'unconfigured');
});

test('waitlist proxy rejects invalid email and forwards only email to Cloud Run', async () => {
  process.env.MEISTER_API_URL = 'https://meister-test.run.app/';
  const bad = await POST(req(JSON.stringify({ email: 'zly-email' })));
  assert.equal(bad.status, 400);

  const originalFetch = globalThis.fetch;
  let calledUrl = '';
  let sentBody = '';
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calledUrl = String(url);
    sentBody = String(init?.body ?? '');
    return new Response(JSON.stringify({ status: 'pending' }), { status: 200 });
  }) as typeof fetch;
  try {
    const ok = await POST(
      req(
        JSON.stringify({
          email: ' Jan.Kowalski@Gmail.com ',
          note: '  Do firmy ·   kostka   brukowa ',
          extra: 'x',
        })
      )
    );
    assert.equal(ok.status, 200);
    assert.equal(calledUrl, 'https://meister-test.run.app/api/public/beta-waitlist');
    assert.deepEqual(JSON.parse(sentBody), {
      email: 'jan.kowalski@gmail.com',
      note: 'Do firmy · kostka brukowa',
      source: 'meister_strona_vercel',
    });
    const data = (await ok.json()) as { ok: boolean; status: string };
    assert.equal(data.ok, true);
    assert.equal(data.status, 'pending');
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.MEISTER_API_URL;
  }
});
