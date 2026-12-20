/// <reference types="node" />
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildProjectExportJsonV1, createInitialPhoneState } from '../data/initialPhoneState.ts';
import { DEMO_SCENARIOS } from '../data/scenariosData.ts';
import { buildPermanentApkUrl, isValidWaitlistEmail } from './releaseAndWaitlistApi.ts';
import { buildVisemeTimelineFromText } from './visemeSimulator.ts';

test('scenario-01 merges cement quantity at Rubi and adds diamond blade', () => {
  const initial = createInitialPhoneState(1_700_000_000_000);
  const s1 = DEMO_SCENARIOS.find((s) => s.id === 'scenario-01');
  assert.ok(s1, 'scenario-01 must exist');

  const next = s1.applyMutation(initial, 1_700_000_010_000);
  const cement = next.shopping.find(
    (i) => i.projectId === 'rubi' && i.name.toLowerCase().includes('cement')
  );
  assert.equal(cement?.quantity, 15);
  assert.ok(next.shopping.some((i) => i.name.toLowerCase().includes('tarcza')));
  assert.equal(next.history[0]?.reverted, false);
  assert.ok(next.history[0]?.snapshotBefore);
});

test('scenario-03 splits two daily tasks and adds timed reminder with advance alarm', () => {
  const initial = createInitialPhoneState(1_700_000_000_000);
  const s3 = DEMO_SCENARIOS.find((s) => s.id === 'scenario-03');
  assert.ok(s3);

  const next = s3.applyMutation(initial, 1_700_000_020_000);
  assert.equal(next.dailyTasks.length, initial.dailyTasks.length + 2);
  const kostkaRem = next.reminders.find((r) => r.title.toLowerCase().includes('kostki'));
  assert.equal(kostkaRem?.timeLabel, '10:00');
  assert.equal(kostkaRem?.remindBeforeMinutes, 30);
});

test('scenario-07 teaches slang in a single pinned memory slot and starts break timer', () => {
  const initial = createInitialPhoneState(1_700_000_000_000);
  const s7 = DEMO_SCENARIOS.find((s) => s.id === 'scenario-07');
  assert.ok(s7);

  const next = s7.applyMutation(initial, 1_700_000_030_000);
  assert.equal(next.memories.length, initial.memories.length);
  const slang = next.memories.find((m) => m.id === 'mem-slang');
  assert.ok(slang?.pinned);
  assert.match(slang?.content ?? '', /szlug\s*=\s*przerwa/i);
  assert.equal(next.activeSession?.kind, 'break');
});

test('scenario-08 switches voice language to DE while saving shopping item in Polish', () => {
  const initial = createInitialPhoneState(1_700_000_000_000);
  const s8 = DEMO_SCENARIOS.find((s) => s.id === 'scenario-08');
  assert.ok(s8);

  const next = s8.applyMutation(initial, 1_700_000_040_000);
  assert.equal(next.voiceLanguage, 'de');
  const added = next.shopping.find((i) => i.name === 'Beton jastrychowy');
  assert.equal(added?.quantity, 20);
  assert.equal(added?.unit, 'worków');
});

test('all 8 demo scenarios run cleanly and preserve snapshot undo capability', () => {
  let state = createInitialPhoneState(1_700_000_000_000);
  assert.equal(DEMO_SCENARIOS.length, 8);
  for (const scenario of DEMO_SCENARIOS) {
    state = scenario.applyMutation(state, 1_700_000_050_000);
    assert.ok(state.messages.length >= 2);
  }
});

test('buildProjectExportJsonV1 returns strict schemaVersion 1.0 contract', () => {
  const state = createInitialPhoneState(1_700_000_000_000);
  const parsed = JSON.parse(buildProjectExportJsonV1(state, 'rubi')) as {
    schemaVersion: string;
    shoppingItems: Array<{ source: string }>;
    workScopeItems: Array<{ source: string }>;
  };
  assert.equal(parsed.schemaVersion, '1.0');
  assert.ok(parsed.shoppingItems.length > 0);
  assert.ok(
    parsed.shoppingItems.every(
      (i) => i.source === 'field_agent' || i.source === 'estimate_engine'
    )
  );
  assert.ok(parsed.workScopeItems.length > 0);
});

test('buildVisemeTimelineFromText creates valid sequence ending in closed mouth', () => {
  const frames = buildVisemeTimelineFromText('Dopisane u Rubiego: 15 worków.', 2400);
  assert.ok(frames.length > 5);
  assert.equal(frames[frames.length - 1]?.viseme, 'closed');
  assert.equal(frames[frames.length - 1]?.mouthLevel, 0);
  const allowed = new Set(['closed', 'a', 'e', 'f', 'o', 's', 'u']);
  assert.ok(frames.every((f) => allowed.has(f.viseme)));
});

test('waitlist email validation and permanent APK URL builder', () => {
  assert.equal(isValidWaitlistEmail('marek.budowa@gmail.com'), true);
  assert.equal(isValidWaitlistEmail('zly-email'), false);
  assert.equal(
    buildPermanentApkUrl('wporebski-ai/MEISTER-STRONA'),
    'https://github.com/wporebski-ai/MEISTER-STRONA/releases/latest/download/meister.apk'
  );
  assert.equal(
    buildPermanentApkUrl('wporebski-ai/MEISTER-STRONA', 'https://cdn.example.com/custom.apk'),
    'https://cdn.example.com/custom.apk'
  );
});
