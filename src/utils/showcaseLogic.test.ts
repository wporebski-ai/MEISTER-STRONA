/// <reference types="node" />
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { buildProjectExportJsonV1, createInitialPhoneState } from '../data/initialPhoneState.ts';
import { DEMO_SCENARIOS } from '../data/scenariosData.ts';
import {
  buildPermanentApkUrl,
  buildWaitlistNote,
  isValidWaitlistEmail,
} from './releaseAndWaitlistApi.ts';
import { buildVisemeTimelineFromText } from './visemeSimulator.ts';

test('initial phone state starts completely empty like fresh APK install', () => {
  const initial = createInitialPhoneState();
  assert.equal(initial.activeProjectId, null);
  assert.equal(initial.dayMode, 'normal');
  assert.equal(initial.shopping.length, 0);
  assert.equal(initial.scope.length, 0);
  assert.equal(initial.dailyTasks.length, 0);
  assert.equal(initial.reminders.length, 0);
  assert.equal(initial.sops.length, 0);
  assert.equal(initial.memories.length, 0);
  assert.equal(initial.history.length, 0);
  assert.equal(initial.gpsLabel, 'Wrocław');
});

test('all 6 movie scenarios run sequentially with zero private names and valid mutations', () => {
  assert.equal(DEMO_SCENARIOS.length, 6);
  let state = createInitialPhoneState();
  let t = 1_700_000_000_000;

  for (const sc of DEMO_SCENARIOS) {
    t += 10_000;
    const textBlob = `${sc.shortTitle} ${sc.hint} ${sc.humanText} ${sc.meisterText} ${sc.resultSummaryPl}`;
    assert.doesNotMatch(textBlob, /Rubi|Leimen|Heidelberg|Zakopiańsk/i);
    if (sc.prepareBeforeHuman) {
      state = sc.prepareBeforeHuman(state, t);
    }
    state = sc.applyAfterMeister(state, t + 2_000);
  }

  // Scene 01: Kowalski cement merged to 15 bags + 2 diamond blades
  const cement = state.shopping.find(
    (i) => i.projectId === 'kowalski' && i.name.toLowerCase().includes('cement')
  );
  assert.equal(cement?.quantity, 15);
  assert.ok(state.shopping.some((i) => i.projectId === 'kowalski' && i.name.includes('Tarcza')));

  // Scene 02: Nowak obmiar (48 m2 + 30 mb + narrow entrance note)
  assert.ok(state.scope.some((s) => s.projectId === 'nowak' && s.measure === '48 m²'));
  assert.ok(state.scope.some((s) => s.projectId === 'nowak' && s.measure === '30 mb'));
  assert.ok(state.scope.some((s) => s.projectId === 'nowak' && s.title.includes('ciasny wjazd')));

  // Scene 04: Concrete truck reminder at 09:00 (-30 min)
  assert.ok(
    state.reminders.some(
      (r) => r.timeLabel === '09:00' && r.remindBeforeMinutes === 30 && r.dayOffset === 1
    )
  );

  // Scene 05: Memory entry with gate code 2480 and basalt grout
  assert.ok(
    state.memories.some((m) => m.content.includes('2480') && m.content.includes('bazaltowa'))
  );

  // Scene 06: Active timer stopped, 6h30m total closed sessions, morning cement task added
  assert.equal(state.activeSession, null);
  const totalMins = state.completedSessions.reduce((acc, s) => acc + (s.durationMinutes ?? 0), 0);
  assert.equal(totalMins, 390);
  assert.ok(
    state.dailyTasks.some((d) => d.dayOffset === 1 && d.title.toLowerCase().includes('cement'))
  );
});

test('all 12 static WAV voice recordings exist, have no C2PA chunk, and have >= 500 ms tail silence', () => {
  const publicDir = resolve(process.cwd(), 'public');
  for (const sc of DEMO_SCENARIOS) {
    for (const url of [sc.humanAudioUrl, sc.meisterAudioUrl]) {
      const absPath = resolve(publicDir, url.replace(/^\//, ''));
      assert.equal(existsSync(absPath), true, `Missing audio file: ${url}`);
      const buf = readFileSync(absPath);
      assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `Invalid RIFF header: ${url}`);
      assert.equal(buf.includes(Buffer.from('C2PA')), false, `Unexpected C2PA chunk in: ${url}`);
      const sampleRate = buf.readUInt32LE(24);
      const dataLen = buf.readUInt32LE(40);
      assert.equal(buf.length - 44 - dataLen, 0, `Trailing extra bytes in: ${url}`);
      const samples = new Int16Array(buf.buffer, buf.byteOffset + 44, dataLen / 2);
      let tailSilentSamples = 0;
      for (let i = samples.length - 1; i >= 0 && Math.abs(samples[i]) <= 2; i -= 1) {
        tailSilentSamples += 1;
      }
      const tailMs = Math.round((tailSilentSamples * 1000) / sampleRate);
      assert.ok(tailMs >= 500, `Tail silence too short (${tailMs} ms) in: ${url}`);
    }
  }
});

test('buildProjectExportJsonV1 returns strict schemaVersion 1.0 contract after scenes 01+02', () => {
  let state = createInitialPhoneState();
  const s1 = DEMO_SCENARIOS[0];
  const s2 = DEMO_SCENARIOS[1];
  state = s1.prepareBeforeHuman!(state, 1);
  state = s1.applyAfterMeister(state, 2);
  state = s2.prepareBeforeHuman!(state, 3);
  state = s2.applyAfterMeister(state, 4);

  const kowalskiJson = JSON.parse(buildProjectExportJsonV1(state, 'kowalski')) as {
    schemaVersion: string;
    shoppingItems: Array<{ source: string }>;
  };
  const nowakJson = JSON.parse(buildProjectExportJsonV1(state, 'nowak')) as {
    schemaVersion: string;
    workScopeItems: Array<{ source: string }>;
  };
  assert.equal(kowalskiJson.schemaVersion, '1.0');
  assert.ok(kowalskiJson.shoppingItems.length >= 2);
  assert.equal(nowakJson.schemaVersion, '1.0');
  assert.ok(nowakJson.workScopeItems.length >= 3);
});

test('buildVisemeTimelineFromText creates valid sequence ending in closed mouth', () => {
  const frames = buildVisemeTimelineFromText('Dobra, szefie, zapisane.', 2000);
  assert.ok(frames.length > 5);
  assert.equal(frames[frames.length - 1]?.viseme, 'closed');
  assert.equal(frames[frames.length - 1]?.mouthLevel, 0);
});

test('waitlist email, note builder and permanent APK URL builder', () => {
  assert.equal(isValidWaitlistEmail('marek.budowa@gmail.com'), true);
  assert.equal(isValidWaitlistEmail('zly-email'), false);
  assert.equal(buildWaitlistNote('firma', '  kostka   i ogrody '), 'Do firmy · kostka i ogrody');
  assert.equal(buildWaitlistNote('prywatnie', ''), 'Prywatnie');
  assert.equal(buildWaitlistNote(null, ''), '');
  assert.ok(buildWaitlistNote('firma', 'x'.repeat(400)).length <= 240);
  assert.equal(
    buildPermanentApkUrl('wporebski-ai/MEISTER-STRONA'),
    'https://github.com/wporebski-ai/MEISTER-STRONA/releases/latest/download/meister.apk'
  );
});

test('parseEcosystemReleasePayload uses asset updated_at and clean /pobierz/*.apk URLs', async () => {
  const {
    SAME_ORIGIN_DZIALKA_APK_PATH,
    SAME_ORIGIN_MEISTER_APK_PATH,
    SZKLANY_SILNIK_WEB_URL,
    parseEcosystemReleasePayload,
  } = await import('./releaseAndWaitlistApi.ts');
  const parsed = parseEcosystemReleasePayload(
    {
      tag_name: 'v-latest',
      published_at: '2026-12-20T18:20:20Z',
      assets: [
        {
          name: 'meister.apk',
          browser_download_url: 'https://github.com/wporebski-ai/MEISTER-STRONA/releases/download/v-latest/meister.apk',
          size: 18 * 1024 * 1024,
          updated_at: '2026-12-29T20:30:00Z',
        },
        {
          name: 'dzialka-3d.apk',
          browser_download_url: 'https://github.com/wporebski-ai/MEISTER-STRONA/releases/download/v-latest/dzialka-3d.apk',
          size: 9.3 * 1024 * 1024,
          updated_at: '2026-12-29T20:31:00Z',
        },
      ],
    },
    'wporebski-ai/MEISTER-STRONA'
  );
  assert.equal(parsed.meister.available, true);
  assert.equal(parsed.meister.downloadUrl, SAME_ORIGIN_MEISTER_APK_PATH);
  assert.equal(parsed.meister.publishedAtIso, '2026-12-29T20:30:00Z');
  assert.equal(parsed.meister.sizeMb, '18.0');
  assert.equal(parsed.dzialka.available, true);
  assert.equal(parsed.dzialka.downloadUrl, SAME_ORIGIN_DZIALKA_APK_PATH);
  assert.equal(parsed.dzialka.publishedAtIso, '2026-12-29T20:31:00Z');
  assert.equal(parsed.dzialka.sizeMb, '9.3');
  assert.equal(parsed.silnikUrl, SZKLANY_SILNIK_WEB_URL);
});

test('formatReleaseDatePl returns both date and 24h time in Europe/Warsaw', async () => {
  const { formatReleaseDatePl } = await import('./releaseAndWaitlistApi.ts');
  const formatted = formatReleaseDatePl('2026-12-29T21:00:38Z');
  assert.ok(formatted && formatted.includes('29.12.2026'), `Unexpected date: ${formatted}`);
  assert.ok(formatted && formatted.includes('22:00'), `Missing 24h time: ${formatted}`);
  assert.equal(formatReleaseDatePl(null), null);
  assert.equal(formatReleaseDatePl('invalid-date'), null);
});

test('releases-meta API probes both APKs via HEAD and returns updated_at and size without caching', async () => {
  const { GET } = await import('../../api/releases-meta.ts');
  const originalFetch = globalThis.fetch;
  const methods: string[] = [];
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    const u = String(url);
    methods.push(init?.method ?? 'GET');
    if (u.endsWith('/meister.apk')) {
      return new Response(null, {
        status: 200,
        headers: {
          'last-modified': 'Tue, 29 Dec 2026 21:00:38 GMT',
          'content-length': '17826908',
        },
      });
    }
    return new Response(null, {
      status: 200,
      headers: {
        'last-modified': 'Tue, 29 Dec 2026 20:36:24 GMT',
        'content-length': '9678794',
      },
    });
  }) as typeof fetch;
  try {
    const res = await GET();
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.deepEqual(methods, ['HEAD', 'HEAD']);
    const data = (await res.json()) as {
      tag_name: string;
      assets: Array<{ name: string; updated_at?: string; size?: number }>;
    };
    assert.equal(data.tag_name, 'v-latest');
    assert.equal(data.assets.length, 2);
    assert.equal(data.assets[0]?.name, 'meister.apk');
    assert.equal(data.assets[0]?.updated_at, '2026-12-29T21:00:38.000Z');
    assert.equal(data.assets[0]?.size, 17826908);
    assert.equal(data.assets[1]?.name, 'dzialka-3d.apk');
    assert.equal(data.assets[1]?.updated_at, '2026-12-29T20:36:24.000Z');
    assert.equal(data.assets[1]?.size, 9678794);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('all 3 optimized hardware trigger illustrations exist and stay lightweight (< 100 KB)', () => {
  const triggersDir = resolve(process.cwd(), 'public', 'assets', 'triggers');
  for (const file of [
    'trigger-phone-side.jpg',
    'trigger-ble-ptt.jpg',
    'trigger-bt-headset.jpg',
  ]) {
    const absPath = resolve(triggersDir, file);
    assert.equal(existsSync(absPath), true, `Missing trigger image: ${file}`);
    const bytes = readFileSync(absPath).byteLength;
    assert.ok(bytes > 5_000 && bytes < 100_000, `Unexpected size (${bytes} B) for ${file}`);
  }
});
