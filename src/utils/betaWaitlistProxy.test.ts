/// <reference types="node" />
import assert from 'node:assert/strict';
import test from 'node:test';
import { POST } from '../../api/beta-waitlist.ts';

const req = (body: string, token?: string) =>
  new Request('https://example.test/api/beta-waitlist', {
    method: 'POST',
    body,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

test('waitlist proxy reports unconfigured when MEISTER_API_URL is missing', async () => {
  delete process.env.MEISTER_API_URL;
  const res = await POST(req('{}', 'google-token'));
  assert.equal(res.status, 503);
  const data = (await res.json()) as { code?: string };
  assert.equal(data.code, 'unconfigured');
});

test('waitlist proxy rejects requests without a Google sign-in token', async () => {
  process.env.MEISTER_API_URL = 'https://meister-test.run.app';
  const originalFetch = globalThis.fetch;
  let upstreamCalled = false;
  globalThis.fetch = (async () => {
    upstreamCalled = true;
    return new Response('{}', { status: 200 });
  }) as typeof fetch;
  try {
    const res = await POST(req(JSON.stringify({ email: 'zmyslony@gmail.com' })));
    assert.equal(res.status, 401);
    assert.equal(upstreamCalled, false);
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.MEISTER_API_URL;
  }
});

test('waitlist proxy forwards the Google token and only the note (never a body email)', async () => {
  process.env.MEISTER_API_URL = 'https://meister-test.run.app/';
  const originalFetch = globalThis.fetch;
  let calledUrl = '';
  let sentBody = '';
  let sentAuth = '';
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calledUrl = String(url);
    sentBody = String(init?.body ?? '');
    sentAuth = String((init?.headers as Record<string, string>)?.Authorization ?? '');
    return new Response(JSON.stringify({ status: 'pending' }), { status: 200 });
  }) as typeof fetch;
  try {
    const ok = await POST(
      req(
        JSON.stringify({
          email: 'podrobiony@gmail.com',
          note: '  Do firmy ·   kostka   brukowa ',
        }),
        'google-id-token-123'
      )
    );
    assert.equal(ok.status, 200);
    assert.equal(calledUrl, 'https://meister-test.run.app/api/public/beta-waitlist');
    assert.equal(sentAuth, 'Bearer google-id-token-123');
    assert.deepEqual(JSON.parse(sentBody), {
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
