import type { SimPhoneState, SimStateSnapshot } from '../types/showcase';

export function takeSimSnapshot(state: SimPhoneState): SimStateSnapshot {
  return {
    activeProjectId: state.activeProjectId,
    dayMode: state.dayMode,
    shopping: state.shopping.map((i) => ({ ...i })),
    scope: state.scope.map((i) => ({ ...i })),
    dailyTasks: state.dailyTasks.map((i) => ({ ...i })),
    reminders: state.reminders.map((i) => ({ ...i })),
    activeSession: state.activeSession ? { ...state.activeSession } : null,
    memories: state.memories.map((m) => ({ ...m })),
  };
}

export function createInitialPhoneState(nowMs = Date.now()): SimPhoneState {
  return {
    activeProjectId: 'rubi',
    dayMode: 'work',
    projects: [
      {
        id: 'rubi',
        name: 'Taras i kostka',
        clientName: 'Rubi',
        status: 'active',
        gpsRadiusM: 80,
        siteLabel: 'Leimen · 80 m',
      },
      {
        id: 'kowalski',
        name: 'Ogród i nawodnienie',
        clientName: 'Kowalski',
        status: 'active',
        gpsRadiusM: 80,
        siteLabel: 'Heidelberg · 80 m',
      },
      {
        id: 'draft',
        name: 'Sprawy ogólne',
        clientName: 'Brudnopis',
        status: 'active',
      },
      {
        id: 'nowak',
        name: 'Ogrodzenie frontowe',
        clientName: 'Nowak',
        status: 'closed',
      },
    ],
    shopping: [
      {
        id: 'shop-1',
        projectId: 'rubi',
        name: 'Cement portlandzki 42,5R',
        quantity: 10,
        unit: 'worków',
        done: false,
        source: 'field_agent',
      },
      {
        id: 'shop-2',
        projectId: 'rubi',
        name: 'Kruszywo łamane 0–31,5',
        quantity: 4,
        unit: 't',
        done: false,
        source: 'estimate_engine',
      },
      {
        id: 'shop-3',
        projectId: 'kowalski',
        name: 'Rura PE 25 mm',
        quantity: 50,
        unit: 'm',
        done: false,
        source: 'field_agent',
      },
    ],
    scope: [
      {
        id: 'scope-1',
        projectId: 'rubi',
        title: 'Korytowanie i podbudowa pod taras',
        measure: '48 m²',
        status: 'open',
        source: 'estimate_engine',
      },
      {
        id: 'scope-2',
        projectId: 'rubi',
        title: 'Układanie kostki granitowej',
        measure: '48 m²',
        status: 'open',
        source: 'field_agent',
      },
      {
        id: 'scope-3',
        projectId: 'kowalski',
        title: 'Rozłożenie linii kroplującej (rabata tylna)',
        measure: '65 m',
        status: 'open',
        source: 'field_agent',
      },
    ],
    dailyTasks: [
      {
        id: 'daily-1',
        title: 'Odebrać zamówienie z hurtowni po drodze',
        dayOffset: 0,
        done: false,
        tag: '#auto',
      },
      {
        id: 'daily-2',
        title: 'Sprawdzić fakturę z hurtowni za kruszywo',
        dayOffset: 0,
        done: false,
        tag: '#dom',
      },
    ],
    reminders: [
      {
        id: 'rem-1',
        title: 'Rozładunek palety z obrzeżami',
        dayOffset: 0,
        timeLabel: '14:30',
        remindBeforeMinutes: 30,
        done: false,
        tag: '#firma',
        projectId: 'rubi',
      },
    ],
    activeSession: null,
    completedSessions: [
      {
        id: 'sess-prev-1',
        projectId: 'rubi',
        taskTitle: 'Niwelacja terenu i wytyczenie sznurków',
        kind: 'field_work',
        startedAtMs: nowMs - 4 * 60 * 60 * 1000,
        durationMinutes: 135,
        running: false,
        paused: false,
      },
    ],
    sops: [
      {
        id: 'sop-1',
        title: 'Zagęszczanie podbudowy warstwami',
        steps: [
          { id: 's1-1', text: 'Sprawdź poziom wilgotności kruszywa 0–31,5.', done: true },
          { id: 's1-2', text: 'Zagęszczaj warstwami po max 12–15 cm (zagęszczarka ≥120 kg).', done: false },
          { id: 's1-3', text: 'Zweryfikuj spadek 2% od ściany budynku łatą 2 m.', done: false },
        ],
      },
      {
        id: 'sop-2',
        title: 'Zimowanie systemu nawadniania',
        steps: [
          { id: 's2-1', text: 'Zakręć zawór główny wody na kolektorze.', done: false },
          { id: 's2-2', text: 'Przedmuchaj każdą sekcję kompresorem (max 3–4 bar).', done: false },
          { id: 's2-3', text: 'Otwórz elektrozawory w pozycji ręcznej do wiosny.', done: false },
        ],
      },
    ],
    memories: [
      {
        id: 'mem-slang',
        category: 'styl',
        pinned: true,
        content: '[styl] Słownik slangu: biały = bus firmowy; baza = magazyn na Zakopiańskiej',
      },
      {
        id: 'mem-2',
        category: 'ekipa',
        pinned: false,
        content: 'Marek prowadzi roboty brukarskie u Rubiego.',
      },
      {
        id: 'mem-3',
        category: 'dostawca',
        pinned: false,
        content: 'Skład budowlany Baustoffhandel w Leimen — rabaty na palety cementu.',
      },
    ],
    messages: [
      {
        id: 'msg-init-1',
        sender: 'assistant',
        text: 'Gotowy na trasę. Aktywna budowa: Rubi (Taras i kostka). Kliknij gotowy scenariusz obok albo naciśnij guzik Zello BLE, żeby zobaczyć jak działam.',
        timeLabel: '07:45',
        channel: 'system',
        expectsReply: false,
      },
    ],
    history: [
      {
        id: 'hist-init-1',
        timestampLabel: '07:42',
        channel: 'Miejsca GPS',
        summary: 'Wyjście z domu (Wi-Fi): wystawiono cichy Meldunek dnia (2 sprawy).',
        reverted: false,
      },
      {
        id: 'hist-init-2',
        timestampLabel: '07:10',
        channel: 'PTT kieszeń',
        summary: 'Dopisano 10 worków cementu 42,5R do Zakupów (Rubi).',
        reverted: false,
      },
    ],
    savedPlaces: [
      {
        id: 'home',
        label: 'Dom',
        tag: '#dom',
        radiusM: 80,
        wifiHint: 'Dwukierunkowo (Wi-Fi + GPS): wejście → #dom, wyjście → Plan dnia',
        bidirectional: true,
      },
      {
        id: 'office',
        label: 'Firma / Baza',
        tag: '#firma',
        radiusM: 80,
        wifiHint: 'Pasywny GPS 0 ms przy przyjeździe',
        bidirectional: false,
      },
    ],
    readiness: {
      microphone: true,
      notifications: true,
      bluetooth: true,
      location: true,
      battery: false, // 4/5 so visitors can click the last permission and see auto-collapse to 5/5!
    },
    defaultAssistantEnabled: true,
    bleConnected: true,
    audioRoute: 'bt_headset',
    micSource: 'auto_headset',
    voiceLanguage: 'pl',
    autoListenAfterReply: true,
    ttsSpeed: 1.0,
    gpsLabel: 'Leimen',
    quietHoursStart: '20:30',
    quietHoursEnd: '06:30',
    unreadBanner: null,
    inboxBadge: 0,
    lastScenarioNote: null,
    lastScenarioInspect: null,
  };
}

/** Strict ProjectExportContractV1 JSON generator compatible with the real estimator engine. */
export function buildProjectExportJsonV1(state: SimPhoneState, projectId: string): string {
  const project = state.projects.find((p) => p.id === projectId) ?? state.projects[0];
  const shopping = state.shopping
    .filter((i) => i.projectId === project.id)
    .map((i) => ({
      id: i.id,
      title: i.name,
      quantity: i.quantity,
      unit: i.unit,
      status: i.done ? 'done' : 'open',
      source: i.source,
    }));
  const scope = state.scope
    .filter((s) => s.projectId === project.id)
    .map((s) => ({
      id: s.id,
      title: s.title,
      measure: s.measure,
      status: s.status,
      source: s.source,
    }));
  const contract = {
    schemaVersion: '1.0',
    exportedAtIso: new Date().toISOString(),
    project: {
      id: project.id,
      clientName: project.clientName,
      name: project.name,
      status: project.status,
    },
    shoppingItems: shopping,
    workScopeItems: scope,
  };
  return JSON.stringify(contract, null, 2);
}

export function formatElapsedClock(startedAtMs: number, nowMs: number): string {
  const elapsedSec = Math.max(0, Math.floor((nowMs - startedAtMs) / 1000));
  const hrs = Math.floor(elapsedSec / 3600);
  const mins = Math.floor((elapsedSec % 3600) / 60);
  const secs = elapsedSec % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function currentTimeHhMm(nowMs = Date.now()): string {
  const d = new Date(nowMs);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
