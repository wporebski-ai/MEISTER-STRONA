/// <reference types="node" />
import assert from 'node:assert/strict';
import test from 'node:test';
import { POST } from '../../api/beta-waitlist.ts';

const req = (body: string, ip = '203.0.113.42') =>
  new Request('https://example.test/api/beta-waitlist', {
    method: 'POST',
    body,
    headers: { 'x-forwarded-for': `${ip}, 10.0.0.1` },
  });

test('waitlist proxy reports unconfigured when MEISTER_API_URL is missing', async () => {
  delete process.env.MEISTER_API_URL;
  const res = await POST(req(JSON.stringify({ email: 'jan.kowalski@gmail.com' })));
  assert.equal(res.status, 503);
  const data = (await res.json()) as { code?: string };
  assert.equal(data.code, 'unconfigured');
});

test('waitlist proxy silently traps bots filling the hidden honeypot without hitting Cloud Run', async () => {
  process.env.MEISTER_API_URL = 'https://meister-test.run.app';
  const originalFetch = globalThis.fetch;
  let upstreamCalled = false;
  globalThis.fetch = (async () => {
    upstreamCalled = true;
    return new Response('{}', { status: 200 });
  }) as typeof fetch;
  try {
    const res = await POST(
      req(JSON.stringify({ email: 'bot@spam.example', honeypot: 'http://spam.example' }))
    );
    assert.equal(res.status, 200);
    assert.equal(upstreamCalled, false);
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.MEISTER_API_URL;
  }
});

test('waitlist proxy validates email and forwards email, note, and hashed visitor IP to Cloud Run', async () => {
  process.env.MEISTER_API_URL = 'https://meister-test.run.app/';
  const bad = await POST(req(JSON.stringify({ email: 'zly-email' })));
  assert.equal(bad.status, 400);

  const originalFetch = globalThis.fetch;
  let calledUrl = '';
  let sentPayload: Record<string, unknown> = {};
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calledUrl = String(url);
    sentPayload = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
    return new Response(JSON.stringify({ status: 'pending' }), { status: 200 });
  }) as typeof fetch;
  try {
    const ok = await POST(
      req(
        JSON.stringify({
          email: ' Jan.Kowalski@Gmail.com ',
          note: '  Do firmy ·   kostka   brukowa ',
        }),
        '198.51.100.7'
      )
    );
    assert.equal(ok.status, 200);
    assert.equal(calledUrl, 'https://meister-test.run.app/api/public/beta-waitlist');
    assert.equal(sentPayload.email, 'jan.kowalski@gmail.com');
    assert.equal(sentPayload.note, 'Do firmy · kostka brukowa');
    assert.equal(sentPayload.source, 'meister_strona_vercel');
    assert.match(String(sentPayload.clientIpHash ?? ''), /^[a-f0-9]{24}$/);
    // Raw visitor IP must never be sent to Cloud Run
    assert.equal(JSON.stringify(sentPayload).includes('198.51.100.7'), false);
    const data = (await ok.json()) as { ok: boolean; status: string };
    assert.equal(data.ok, true);
    assert.equal(data.status, 'pending');
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.MEISTER_API_URL;
  }
});
