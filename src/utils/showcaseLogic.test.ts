/// <reference types="node" />
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildProjectExportJsonV1, createInitialPhoneState } from '../data/initialPhoneState.ts';
import { DEMO_SCENARIOS } from '../data/scenariosData.ts';
import { buildPermanentApkUrl, isValidWaitlistEmail } from './releaseAndWaitlistApi.ts';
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

test('scenario-01 creates Kowalski project and merges cement to 15 bags', () => {
  const initial = createInitialPhoneState();
  const s1 = DEMO_SCENARIOS.find((s) => s.id === 'scenario-01');
  assert.ok(s1);
  if (!s1) return;

  const next = s1.applyMutation(initial, 1_700_000_010_000);
  assert.equal(next.activeProjectId, 'kowalski');
  const cement = next.shopping.find(
    (i) => i.projectId === 'kowalski' && i.name.toLowerCase().includes('cement')
  );
  assert.equal(cement?.quantity, 15);
  assert.ok(next.history[0]?.snapshotBefore);
});

test('scenario-05 creates SOP checklist with 3 steps', () => {
  const initial = createInitialPhoneState();
  const s5 = DEMO_SCENARIOS.find((s) => s.id === 'scenario-05');
  assert.ok(s5);
  if (!s5) return;

  const next = s5.applyMutation(initial, 1_700_000_050_000);
  assert.equal(next.sops.length, 1);
  assert.equal(next.sops[0]?.steps.length, 3);
  assert.equal(next.sops[0]?.title, 'Zagęszczanie podbudowy');
});

test('scenario-09 teaches slang in 1 memory slot and writes DE order in Polish at Nowak', () => {
  const initial = createInitialPhoneState();
  const s9 = DEMO_SCENARIOS.find((s) => s.id === 'scenario-09');
  assert.ok(s9);
  if (!s9) return;

  const next = s9.applyMutation(initial, 1_700_000_090_000);
  assert.equal(next.voiceLanguage, 'de');
  assert.equal(next.memories.length, 1);
  assert.match(next.memories[0]?.content ?? '', /szlug\s*=\s*przerwa/i);
  const added = next.shopping.find(
    (i) => i.projectId === 'nowak' && i.name === 'Beton jastrychowy'
  );
  assert.equal(added?.quantity, 20);
  assert.equal(next.activeSession?.kind, 'break');
});

test('all 9 scenarios run sequentially with zero private owner names', () => {
  let state = createInitialPhoneState();
  assert.equal(DEMO_SCENARIOS.length, 9);
  for (const scenario of DEMO_SCENARIOS) {
    state = scenario.applyMutation(state, 1_700_000_050_000);
    const combined = `${scenario.title} ${scenario.userUtterance} ${scenario.meisterReply}`;
    assert.doesNotMatch(combined, /Rubi|Leimen|Heidelberg|Zakopiańsk/i);
  }
  assert.ok(state.shopping.length > 0);
  assert.ok(state.scope.length > 0);
  assert.ok(state.sops.length > 0);
});

test('buildProjectExportJsonV1 returns strict schemaVersion 1.0 contract after scenes 01+02', () => {
  let state = createInitialPhoneState();
  const s1 = DEMO_SCENARIOS.find((s) => s.id === 'scenario-01');
  const s2 = DEMO_SCENARIOS.find((s) => s.id === 'scenario-02');
  assert.ok(s1 && s2);
  if (!s1 || !s2) return;
  state = s1.applyMutation(state, 1);
  state = s2.applyMutation(state, 2);

  const parsed = JSON.parse(buildProjectExportJsonV1(state, 'kowalski')) as {
    schemaVersion: string;
    shoppingItems: Array<{ source: string }>;
    workScopeItems: Array<{ source: string }>;
  };
  assert.equal(parsed.schemaVersion, '1.0');
  assert.ok(parsed.shoppingItems.length > 0);
  assert.ok(parsed.workScopeItems.length > 0);
});

test('buildVisemeTimelineFromText creates valid sequence ending in closed mouth', () => {
  const frames = buildVisemeTimelineFromText('Złożyłem checklistę SOP.', 2000);
  assert.ok(frames.length > 5);
  assert.equal(frames[frames.length - 1]?.viseme, 'closed');
  assert.equal(frames[frames.length - 1]?.mouthLevel, 0);
});

test('waitlist email validation and permanent APK URL builder', () => {
  assert.equal(isValidWaitlistEmail('marek.budowa@gmail.com'), true);
  assert.equal(isValidWaitlistEmail('zly-email'), false);
  assert.equal(
    buildPermanentApkUrl('wporebski-ai/MEISTER-STRONA'),
    'https://github.com/wporebski-ai/MEISTER-STRONA/releases/latest/download/meister.apk'
  );
});
