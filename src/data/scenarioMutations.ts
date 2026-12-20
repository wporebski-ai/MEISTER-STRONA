import type {
  ScenarioInspectTarget,
  SimPhoneState,
  SimProject,
} from '../types/showcase';
import { currentTimeHhMm, takeSimSnapshot } from './initialPhoneState';

const PROJ_KOWALSKI: SimProject = {
  id: 'kowalski',
  name: 'Taras i kostka',
  clientName: 'Kowalski',
  status: 'active',
  gpsRadiusM: 80,
  siteLabel: 'Wrocław',
};

const PROJ_NOWAK: SimProject = {
  id: 'nowak',
  name: 'Podjazd i ogród',
  clientName: 'Nowak',
  status: 'active',
  gpsRadiusM: 80,
  siteLabel: 'Wrocław',
};

function ensureProject(prev: SimPhoneState, project: SimProject): SimProject[] {
  if (prev.projects.some((p) => p.id === project.id)) return prev.projects;
  return [project, ...prev.projects];
}

function withReplyAndHistory(
  prev: SimPhoneState,
  nextPartial: Partial<SimPhoneState>,
  opts: {
    sceneNumber: string;
    nowMs: number;
    meisterText: string;
    opBadge: string;
    historySummary: string;
    resultNote: string;
    inspectTarget: ScenarioInspectTarget;
  }
): SimPhoneState {
  const snap = takeSimSnapshot(prev);
  const time = currentTimeHhMm(opts.nowMs);
  return {
    ...prev,
    ...nextPartial,
    lastScenarioNote: opts.resultNote,
    lastScenarioInspect: opts.inspectTarget,
    messages: [
      ...prev.messages,
      {
        id: `m-${opts.sceneNumber}-a-${opts.nowMs}`,
        sender: 'assistant',
        text: opts.meisterText,
        timeLabel: time,
        channel: 'ptt',
        opBadge: opts.opBadge,
      },
    ],
    history: [
      {
        id: `h-${opts.sceneNumber}-${opts.nowMs}`,
        timestampLabel: time,
        channel: 'PTT kieszeń',
        summary: opts.historySummary,
        reverted: false,
        snapshotBefore: snap,
      },
      ...prev.history,
    ],
  };
}

function upsertKowalskiCement(
  shopping: SimPhoneState['shopping'],
  quantity: number
): SimPhoneState['shopping'] {
  const exists = shopping.some((i) => i.id === 'sh-cement-kowalski');
  if (exists) {
    return shopping.map((i) =>
      i.id === 'sh-cement-kowalski' ? { ...i, quantity, done: false } : i
    );
  }
  return [
    ...shopping,
    {
      id: 'sh-cement-kowalski',
      projectId: 'kowalski',
      name: 'Cement montażowy 25 kg',
      quantity,
      unit: 'worków',
      done: false,
      source: 'field_agent',
    },
  ];
}

export function prepareScene01(prev: SimPhoneState): SimPhoneState {
  const hasMorningCement = prev.shopping.some((i) => i.id === 'sh-cement-kowalski');
  return {
    ...prev,
    projects: ensureProject(prev, PROJ_KOWALSKI),
    activeProjectId: 'kowalski',
    dayMode: 'work',
    unreadBanner: null,
    shopping: hasMorningCement ? prev.shopping : upsertKowalskiCement(prev.shopping, 5),
  };
}

export function applyScene01(
  prev: SimPhoneState,
  nowMs: number,
  meisterText: string,
  inspectTarget: ScenarioInspectTarget
): SimPhoneState {
  let shopping = upsertKowalskiCement(prev.shopping, 15);
  if (!shopping.some((i) => i.id === 'sh-tarcze-kowalski')) {
    shopping = [
      ...shopping,
      {
        id: 'sh-tarcze-kowalski',
        projectId: 'kowalski',
        name: 'Tarcza diamentowa do betonu',
        quantity: 2,
        unit: 'szt.',
        done: false,
        source: 'field_agent',
      },
    ];
  }

  return withReplyAndHistory(
    prev,
    {
      projects: ensureProject(prev, PROJ_KOWALSKI),
      activeProjectId: 'kowalski',
      dayMode: 'work',
      shopping,
      inboxBadge: prev.inboxBadge + 2,
    },
    {
      sceneNumber: '01',
      nowMs,
      meisterText,
      opBadge: 'Zakupy · Cement 5 → 15 worków + 2 tarcze',
      historySummary: 'Zakupy Kowalski: Cement 15 worków + 2 tarcze do betonu',
      resultNote: 'Kowalski → Cement: 15 worków (zsumowane z poranną piątką) + 2 tarcze do betonu.',
      inspectTarget,
    }
  );
}

export function prepareScene02(prev: SimPhoneState): SimPhoneState {
  return {
    ...prev,
    projects: ensureProject(prev, PROJ_NOWAK),
    activeProjectId: 'nowak',
    dayMode: 'work',
    unreadBanner: null,
  };
}

export function applyScene02(
  prev: SimPhoneState,
  nowMs: number,
  meisterText: string,
  inspectTarget: ScenarioInspectTarget
): SimPhoneState {
  const nextItems = [
    {
      id: 'sc-nowak-kostka',
      projectId: 'nowak',
      title: 'Kostka brukowa',
      measure: '48 m²',
      status: 'open' as const,
      source: 'field_agent' as const,
    },
    {
      id: 'sc-nowak-obrzeza',
      projectId: 'nowak',
      title: 'Obrzeża betonowe',
      measure: '30 mb',
      status: 'open' as const,
      source: 'field_agent' as const,
    },
    {
      id: 'sc-nowak-wjazd',
      projectId: 'nowak',
      title: 'Uwaga: ciasny wjazd pod koparkę',
      measure: 'Notatka',
      status: 'open' as const,
      source: 'field_agent' as const,
    },
  ];
  const existingIds = new Set(prev.scope.map((s) => s.id));
  const scope = [...prev.scope, ...nextItems.filter((item) => !existingIds.has(item.id))];

  return withReplyAndHistory(
    prev,
    {
      projects: ensureProject(prev, PROJ_NOWAK),
      activeProjectId: 'nowak',
      dayMode: 'work',
      scope,
      inboxBadge: prev.inboxBadge + 3,
    },
    {
      sceneNumber: '02',
      nowMs,
      meisterText,
      opBadge: 'Pomiary Nowak · 48 m² + 30 mb + notatka',
      historySummary: 'Obmiar Nowak: 48 m² kostki, 30 mb obrzeży, ciasny wjazd',
      resultNote: 'Nowak → Obmiar: kostka 48 m², obrzeża 30 mb + uwaga „ciasny wjazd pod koparkę”.',
      inspectTarget,
    }
  );
}

export function prepareScene03(prev: SimPhoneState, nowMs: number): SimPhoneState {
  return {
    ...prev,
    projects: ensureProject(prev, PROJ_KOWALSKI),
    activeProjectId: 'kowalski',
    dayMode: 'work',
    unreadBanner: null,
    activeSession: {
      id: 'sess-korytowanie',
      projectId: 'kowalski',
      taskTitle: 'Korytowanie',
      kind: 'field_work',
      startedAtMs: nowMs - 140 * 60_000,
      running: true,
      paused: false,
    },
  };
}

export function applyScene03(
  prev: SimPhoneState,
  nowMs: number,
  meisterText: string,
  inspectTarget: ScenarioInspectTarget
): SimPhoneState {
  const closedKorytowanie = {
    id: 'sess-korytowanie-done',
    projectId: 'kowalski',
    taskTitle: 'Korytowanie (Kowalski)',
    kind: 'field_work' as const,
    startedAtMs: nowMs - 140 * 60_000,
    durationMinutes: 140,
    running: false,
    paused: false,
  };
  const completedSessions = prev.completedSessions.some((s) => s.id === closedKorytowanie.id)
    ? prev.completedSessions
    : [closedKorytowanie, ...prev.completedSessions];

  return withReplyAndHistory(
    prev,
    {
      projects: ensureProject(prev, PROJ_KOWALSKI),
      activeProjectId: 'kowalski',
      dayMode: 'work',
      completedSessions,
      activeSession: {
        id: `sess-obrzeza-${nowMs}`,
        projectId: 'kowalski',
        taskTitle: 'Ustawianie obrzeży',
        kind: 'field_work',
        startedAtMs: nowMs,
        running: true,
        paused: false,
      },
    },
    {
      sceneNumber: '03',
      nowMs,
      meisterText,
      opBadge: 'Stoper · Korytowanie 2h 20m → Obrzeża start',
      historySummary: 'Stoper Kowalski: zamknięto Korytowanie (2h 20m), start Ustawianie obrzeży',
      resultNote: 'Korytowanie zapisane (2h 20m) → ruszył stoper „Ustawianie obrzeży” u Kowalskiego.',
      inspectTarget,
    }
  );
}

export function prepareScene04(prev: SimPhoneState): SimPhoneState {
  return {
    ...prev,
    projects: ensureProject(prev, PROJ_KOWALSKI),
    activeProjectId: 'kowalski',
    dayMode: 'planning',
    unreadBanner: null,
  };
}

export function applyScene04(
  prev: SimPhoneState,
  nowMs: number,
  meisterText: string,
  inspectTarget: ScenarioInspectTarget
): SimPhoneState {
  const newReminder = {
    id: 'rem-beton-kowalski',
    title: 'Gruszka z betonem (Kowalski) · uwaga: mróz −3°C',
    dayOffset: 1,
    timeLabel: '09:00',
    remindBeforeMinutes: 30,
    done: false,
    projectId: 'kowalski',
  };
  const reminders = prev.reminders.some((r) => r.id === newReminder.id)
    ? prev.reminders
    : [newReminder, ...prev.reminders];

  return withReplyAndHistory(
    prev,
    {
      projects: ensureProject(prev, PROJ_KOWALSKI),
      activeProjectId: 'kowalski',
      dayMode: 'planning',
      reminders,
      inboxBadge: prev.inboxBadge + 1,
      unreadBanner: {
        id: `banner-frost-${nowMs}`,
        tier: 'advance',
        title: 'Budzik 08:30 · Przymrozek −3°C',
        subtitle: 'Gruszka z betonem (09:00) — szykuj plandeki lub plastyfikator',
        readoutText:
          'Przypomnienie o 08:30: o 09:00 jedzie gruszka z betonem do Kowalskiego. Nad ranem ma być minus trzy — szykuj plandeki albo plastyfikator.',
        soundUrl: '/audio/system/meister_advance.wav',
      },
    },
    {
      sceneNumber: '04',
      nowMs,
      meisterText,
      opBadge: 'Budzik 08:30 · Ostrzeżenie pogodowe −3°C',
      historySummary: 'Termin: Gruszka z betonem 09:00 (budzik 08:30) + alert mróz −3°C',
      resultNote: 'Termin jutro 09:00 (budzik 08:30) + ostrzeżenie o przymrozku −3°C nad ranem.',
      inspectTarget,
    }
  );
}

export function prepareScene05(prev: SimPhoneState): SimPhoneState {
  const memId = 'mem-nowak-brama-fuga';
  const memories = prev.memories.some((m) => m.id === memId)
    ? prev.memories
    : [
        {
          id: memId,
          category: 'preferencje' as const,
          pinned: true,
          content: 'Nowak — kod do bramy: 2480 · ustalona fuga: bazaltowa.',
        },
        ...prev.memories,
      ];
  return {
    ...prev,
    projects: ensureProject(prev, PROJ_NOWAK),
    activeProjectId: 'nowak',
    unreadBanner: null,
    memories,
  };
}

export function applyScene05(
  prev: SimPhoneState,
  nowMs: number,
  meisterText: string,
  inspectTarget: ScenarioInspectTarget
): SimPhoneState {
  const prepared = prepareScene05(prev);
  return withReplyAndHistory(
    prev,
    {
      projects: prepared.projects,
      activeProjectId: 'nowak',
      memories: prepared.memories,
    },
    {
      sceneNumber: '05',
      nowMs,
      meisterText,
      opBadge: 'Pamięć Nowak · Brama 2480 · Fuga bazaltowa',
      historySummary: 'Odczyt z Pamięci Nowak: kod bramy 2480, fuga bazaltowa',
      resultNote: 'Pamięć budowy Nowak → Kod do bramy: 2480 · Fuga: bazaltowa.',
      inspectTarget,
    }
  );
}

export function prepareScene06(prev: SimPhoneState, nowMs: number): SimPhoneState {
  const hasCement = prev.shopping.some((i) => i.id === 'sh-cement-kowalski');
  return {
    ...prev,
    projects: ensureProject(prev, PROJ_KOWALSKI),
    activeProjectId: 'kowalski',
    dayMode: 'work',
    unreadBanner: null,
    shopping: hasCement ? prev.shopping : upsertKowalskiCement(prev.shopping, 15),
    activeSession: prev.activeSession ?? {
      id: 'sess-obrzeza-running',
      projectId: 'kowalski',
      taskTitle: 'Ustawianie obrzeży',
      kind: 'field_work',
      startedAtMs: nowMs - 250 * 60_000,
      running: true,
      paused: false,
    },
  };
}

export function applyScene06(
  prev: SimPhoneState,
  nowMs: number,
  meisterText: string,
  inspectTarget: ScenarioInspectTarget
): SimPhoneState {
  const sessionsToEnsure = [
    {
      id: 'sess-korytowanie-done',
      projectId: 'kowalski',
      taskTitle: 'Korytowanie (Kowalski)',
      kind: 'field_work' as const,
      startedAtMs: nowMs - 390 * 60_000,
      durationMinutes: 140,
      running: false,
      paused: false,
    },
    {
      id: 'sess-obrzeza-done',
      projectId: 'kowalski',
      taskTitle: 'Ustawianie obrzeży (Kowalski)',
      kind: 'field_work' as const,
      startedAtMs: nowMs - 250 * 60_000,
      durationMinutes: 250,
      running: false,
      paused: false,
    },
  ];
  const existingSessIds = new Set(prev.completedSessions.map((s) => s.id));
  const completedSessions = [
    ...sessionsToEnsure.filter((s) => !existingSessIds.has(s.id)),
    ...prev.completedSessions,
  ];

  const morningTask = {
    id: 'task-morning-cement',
    title: 'Skład budowlany — kupić cement (15 worków · Kowalski)',
    dayOffset: 1,
    done: false,
    tag: '#auto' as const,
    projectId: 'kowalski',
  };
  const dailyTasks = prev.dailyTasks.some((t) => t.id === morningTask.id)
    ? prev.dailyTasks
    : [morningTask, ...prev.dailyTasks];

  return withReplyAndHistory(
    prev,
    {
      projects: ensureProject(prev, PROJ_KOWALSKI),
      activeProjectId: 'kowalski',
      dayMode: 'normal',
      activeSession: null,
      completedSessions,
      dailyTasks,
      inboxBadge: prev.inboxBadge + 1,
    },
    {
      sceneNumber: '06',
      nowMs,
      meisterText,
      opBadge: 'Raport dnia · 6h 30m · Przypomnienie na rano',
      historySummary: 'Raport dnia: 6h 30m zamknięte, dopisano cement na jutro rano',
      resultNote:
        'Fajrant: 6h 30m na stoperze zamknięte · Na jutro rano wisi: kupić cement na składzie.',
      inspectTarget,
    }
  );
}
