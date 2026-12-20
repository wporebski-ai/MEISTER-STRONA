import type { SimPhoneState, SimStateSnapshot } from '../types/showcase';

export function takeSimSnapshot(state: SimPhoneState): SimStateSnapshot {
  return {
    projects: state.projects.map((p) => ({ ...p })),
    activeProjectId: state.activeProjectId,
    dayMode: state.dayMode,
    shopping: state.shopping.map((i) => ({ ...i })),
    scope: state.scope.map((i) => ({ ...i })),
    dailyTasks: state.dailyTasks.map((i) => ({ ...i })),
    reminders: state.reminders.map((i) => ({ ...i })),
    sops: state.sops.map((s) => ({
      ...s,
      steps: s.steps.map((st) => ({ ...st })),
    })),
    activeSession: state.activeSession ? { ...state.activeSession } : null,
    memories: state.memories.map((m) => ({ ...m })),
  };
}

/**
 * Clean, empty initial state — identical to freshly installed `meister.apk`
 * with zero personal data. Projects, items, reminders, SOPs and memories appear
 * live as the visitor runs demo scenes.
 */
export function createInitialPhoneState(): SimPhoneState {
  return {
    activeProjectId: null,
    dayMode: 'normal',
    projects: [
      {
        id: 'draft',
        name: 'Sprawy ogólne',
        clientName: 'Brudnopis',
        status: 'active',
      },
      {
        id: 'wisniewski',
        name: 'Ogrodzenie frontowe (przykład)',
        clientName: 'Wiśniewski',
        status: 'closed',
      },
    ],
    shopping: [],
    scope: [],
    dailyTasks: [],
    reminders: [],
    sops: [],
    activeSession: null,
    completedSessions: [],
    memories: [],
    messages: [
      {
        id: 'msg-init-1',
        sender: 'assistant',
        text: 'Aplikacja jest pusta — tak jak od razu po instalacji. Wybierz gotową scenkę u góry albo kliknij przycisk poniżej, żeby zobaczyć na żywo jak Meister układa robotę w szufladach.',
        timeLabel: '07:45',
        channel: 'system',
        expectsReply: false,
      },
    ],
    history: [],
    savedPlaces: [
      {
        id: 'home',
        label: 'Dom',
        tag: '#dom',
        radiusM: 80,
        wifiHint: 'Dwukierunkowo (Wi-Fi + GPS): powrót → #dom, wyjście → Plan dnia',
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
      battery: false, // 4/5 so visitors can click the 5th permission and see auto-collapse
    },
    defaultAssistantEnabled: true,
    bleConnected: true,
    audioRoute: 'bt_headset',
    micSource: 'auto_headset',
    voiceLanguage: 'pl',
    autoListenAfterReply: true,
    ttsSpeed: 1.0,
    gpsLabel: 'Wrocław',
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
