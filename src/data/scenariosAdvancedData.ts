import { currentTimeHhMm, takeSimSnapshot } from './initialPhoneState';
import type { DemoScenario, SimPhoneState, SimProject } from '../types/showcase';

export function ensureProject(
  projects: SimProject[],
  project: SimProject
): SimProject[] {
  return projects.some((p) => p.id === project.id) ? projects : [project, ...projects];
}

export const DEMO_PROJECT_KOWALSKI: SimProject = {
  id: 'kowalski',
  name: 'Kostka i taras',
  clientName: 'Kowalski',
  status: 'active',
  gpsRadiusM: 80,
  siteLabel: 'Wrocław · 80 m',
};

export const DEMO_PROJECT_NOWAK: SimProject = {
  id: 'nowak',
  name: 'Ogród i nawodnienie',
  clientName: 'Nowak',
  status: 'active',
  gpsRadiusM: 80,
  siteLabel: 'Wrocław · 80 m',
};

export function appendScenarioTurn(
  prev: SimPhoneState,
  params: {
    userText: string;
    assistantText: string;
    timeLabel: string;
    channel: 'screen' | 'ptt' | 'auto_bt' | 'system';
    historyChannel: 'PTT kieszeń' | 'Ekran' | 'Auto BT' | 'Miejsca GPS';
    historySummary: string;
    opBadge?: string;
    mapLinks?: SimPhoneState['messages'][number]['mapLinks'];
    deviceActionLabel?: string;
    expectsReply?: boolean;
    note: string;
    inspect: DemoScenario['inspectTarget'];
  }
): Pick<
  SimPhoneState,
  'messages' | 'history' | 'lastScenarioNote' | 'lastScenarioInspect' | 'inboxBadge'
> {
  const snapshotBefore = takeSimSnapshot(prev);
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    messages: [
      ...prev.messages,
      {
        id: `u-${stamp}`,
        sender: 'user',
        text: params.userText,
        timeLabel: params.timeLabel,
        channel: params.channel,
      },
      {
        id: `a-${stamp}`,
        sender: 'assistant',
        text: params.assistantText,
        timeLabel: params.timeLabel,
        channel: params.channel,
        opBadge: params.opBadge,
        mapLinks: params.mapLinks,
        deviceActionLabel: params.deviceActionLabel,
        expectsReply: params.expectsReply,
      },
    ],
    history: [
      {
        id: `h-${stamp}`,
        timestampLabel: params.timeLabel,
        channel: params.historyChannel,
        summary: params.historySummary,
        reverted: false,
        snapshotBefore,
      },
      ...prev.history,
    ],
    inboxBadge: prev.inboxBadge + 1,
    lastScenarioNote: params.note,
    lastScenarioInspect: params.inspect,
  };
}

export const FIELD_ADVANCED_SCENARIOS: DemoScenario[] = [
  {
    id: 'scenario-06',
    number: '06',
    shortLabel: 'Guzik PTT',
    badge: 'Zello BLE · 3 gesty',
    title: '2× szybki klik w kieszeni (offline)',
    situation: 'Telefon siedzi w kieszeni. Klikasz fizyczny guzik Zello dwa razy szybko.',
    userUtterance: '[2× szybki klik przycisku Zello BLE]',
    meisterReply: 'Czysto, brak powiadomień.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Pierwszy klik startuje mikrofon w 0 ms, drugi w 35–480 ms anuluje nagranie i sprawdza kolejkę. Gdy pusto — gra wbudowany w APK plik WAV nawet bez zasięgu GSM.',
    audioSlotUrl: '/audio/scenarios/scenario-06.mp3',
    systemSoundUrl: '/audio/system/meister_no_notifications.wav',
    inspectTarget: {
      tab: 'settings',
      settingsZone: 'hardware',
      label: 'Zobacz panel Zello PTT',
    },
    applyMutation: (prev, nowMs) => ({
      ...prev,
      unreadBanner: null,
      ...appendScenarioTurn(prev, {
        userText: '[2× szybki klik przycisku Zello BLE]',
        assistantText: 'Czysto, brak powiadomień.',
        timeLabel: currentTimeHhMm(nowMs),
        channel: 'ptt',
        historyChannel: 'PTT kieszeń',
        historySummary: '2× klik PTT — kolejka alarmów pusta (lokalny plik WAV offline).',
        opBadge: 'Offline WAV · 0 tokenów',
        expectsReply: false,
        note: 'Odtworzono prawdziwy plik meister_no_notifications.wav prosto z APK.',
        inspect: {
          tab: 'settings',
          settingsZone: 'hardware',
          label: 'Zobacz panel Zello PTT',
        },
      }),
    }),
  },
  {
    id: 'scenario-07',
    number: '07',
    shortLabel: 'Auto i Mapy',
    badge: 'Auto HFP · Mapy + Play',
    title: 'W aucie: radio FM, skład i nawigacja',
    situation: 'Wsiadasz do busa. Bluetooth auta przejmuje głośniki, a nagrywa mikrofon telefonu.',
    userUtterance: 'Znajdź skład budowlany we Wrocławiu, włącz nawigację i puść muzykę.',
    meisterReply:
      'Najbliżej otwarty jest skład budowlany we Wrocławiu. Wrzuciłem klikalne linki do Map, odpalam nawigację i puszczam muzykę.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Auto HFP wycisza radio FM na czas mowy (360 ms wybudzenia) i oddaje je po zdaniu. Linki Google Maps zostają w czacie, a telefon odpala nawigację i Play nawet na blokadzie.',
    audioSlotUrl: '/audio/scenarios/scenario-07.mp3',
    inspectTarget: {
      tab: 'assistant',
      label: 'Zobacz linki Map w czacie',
    },
    applyMutation: (prev, nowMs) => ({
      ...prev,
      audioRoute: 'car_hfp',
      micSource: 'phone',
      gpsLabel: 'Wrocław',
      unreadBanner: {
        id: `banner-auto-${nowMs}`,
        tier: 'daily',
        title: 'Meldunek #auto · Radio HFP',
        subtitle: 'Sprawdź sprawy przypięte na trasę samochodową',
        readoutText: 'Jesteś w aucie. Gdy dopiszesz sprawę z tagiem auto, zgłoszę ją cicho po połączeniu z radiem.',
        soundUrl: '/audio/system/meister_daily.wav',
      },
      ...appendScenarioTurn(prev, {
        userText: 'Znajdź skład budowlany we Wrocławiu, włącz nawigację i puść muzykę.',
        assistantText:
          'Najbliżej otwarte składy we Wrocławiu masz poniżej. Wrzuciłem klikalne linki Google Maps, odpalam nawigację i włączam muzykę.',
        timeLabel: currentTimeHhMm(nowMs),
        channel: 'auto_bt',
        historyChannel: 'Auto BT',
        historySummary: 'Mapy Wrocław + uruchomienie Nawigacji i Muzyki przez HFP.',
        opBadge: 'Car HFP · Akcja telefonu',
        deviceActionLabel: 'Google Maps (Nawigacja) + Odtwarzacz (Play)',
        mapLinks: [
          {
            title: 'Skład Budowlany Wrocław (przykład)',
            subtitle: '2,4 km · Otwarte dziś do 18:00',
            url: 'https://www.google.com/maps/search/?api=1&query=sklad+budowlany+Wroclaw',
          },
          {
            title: 'Hurtownia Brukarska Wrocław',
            subtitle: '5,1 km · Otwarte dziś do 17:00',
            url: 'https://www.google.com/maps/search/?api=1&query=hurtownia+kostki+brukowej+Wroclaw',
          },
        ],
        expectsReply: false,
        note: 'Wyjście przełączone na Auto HFP (radio FM wyciszone), mikrofon został na telefonie.',
        inspect: {
          tab: 'settings',
          settingsZone: 'hardware',
          label: 'Zobacz router Auto HFP',
        },
      }),
    }),
  },
  {
    id: 'scenario-08',
    number: '08',
    shortLabel: 'Dom GPS',
    badge: 'Pinezki GPS · 0 tokenów',
    title: 'Dwukierunkowy #dom (Wi-Fi / GPS)',
    situation: 'Dopisujesz sprawę na wieczór, a potem przechodzisz przez próg domu.',
    userUtterance: 'W domu sprawdź fakturę z hurtowni. [Potem powrót na domowe Wi-Fi]',
    meisterReply:
      'Przypiąłem tag #dom. Po powrocie do domu wystawię cichy Meldunek z tą jedną sprawą.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Powrót do domu filtruje wyłącznie sprawy #dom (0 tokenów LLM). Wyjście z domu (12 s po utracie Wi-Fi) wystawia cichy Meldunek z dzisiejszym Planem dnia i Terminami.',
    audioSlotUrl: '/audio/scenarios/scenario-08.mp3',
    systemSoundUrl: '/audio/system/meister_daily.wav',
    inspectTarget: {
      tab: 'settings',
      settingsZone: 'places',
      label: 'Zobacz pinezki 50/80/120 m',
    },
    applyMutation: (prev, nowMs) => ({
      ...prev,
      gpsLabel: 'Dom',
      dailyTasks: prev.dailyTasks.some((t) => t.id === 'daily-home-demo')
        ? prev.dailyTasks
        : [
            {
              id: 'daily-home-demo',
              title: 'Sprawdzić fakturę z hurtowni',
              dayOffset: 0,
              done: false,
              tag: '#dom',
            },
            ...prev.dailyTasks,
          ],
      unreadBanner: {
        id: `banner-home-${nowMs}`,
        tier: 'daily',
        title: 'Meldunek #dom · Powrót (Wi-Fi)',
        subtitle: '1 sprawa oznaczona #dom — kliknij, aby odsłuchać',
        readoutText: 'Jesteś w domu. Z tagiem dom czeka jedna sprawa: sprawdzić fakturę z hurtowni.',
        soundUrl: '/audio/system/meister_daily.wav',
      },
      ...appendScenarioTurn(prev, {
        userText: 'W domu sprawdź fakturę z hurtowni. [Powrót na domowe Wi-Fi]',
        assistantText:
          'Wystawiłem cichy Meldunek dnia (#dom): „Sprawdzić fakturę z hurtowni”. Odsłuchasz go kiedy chcesz (2× klik PTT lub Odsłuchaj).',
        timeLabel: currentTimeHhMm(nowMs),
        channel: 'system',
        historyChannel: 'Miejsca GPS',
        historySummary: 'Dodano #dom i wykryto powrót na Wi-Fi (cichy Meldunek, 0 LLM).',
        opBadge: 'Meldunek #dom · 0 LLM',
        expectsReply: false,
        note: 'Sprawdź cichy baner u góry telefonu oraz strefę Miejsca (promień 50/80/120 m).',
        inspect: {
          tab: 'settings',
          settingsZone: 'places',
          label: 'Zobacz pinezki 50/80/120 m',
        },
      }),
    }),
  },
  {
    id: 'scenario-09',
    number: '09',
    shortLabel: 'Slang / DE',
    badge: 'Slang (1 slot) + PL/DE',
    title: 'Własny slang i rozmowa po niemiecku',
    situation: 'Uczysz Meistra własnego powiedzonka, a potem mówisz do pracownika po niemiecku.',
    userUtterance: 'Jak mówię szlug = przerwa. / Wir brauchen 20 Sack Estrichbeton bei Nowak.',
    meisterReply:
      'Zapamiętałem: szlug = przerwa (1 slot Pamięci). Przerwa 15 min leci, a u Nowaka dopisałem po polsku: Beton jastrychowy — 20 worków.',
    expectsReplyAfter: false,
    voiceLang: 'de',
    underTheHoodNote:
      'Osobisty Słownik slangu scala się w JEDEN przypięty wpis (1/25 slotów Pamięci). W trybie DE Meister rozmawia po niemiecku, ale całą bazę i Zakupy zapisuje czysto po polsku.',
    audioSlotUrl: '/audio/scenarios/scenario-09.mp3',
    inspectTarget: {
      tab: 'settings',
      settingsZone: 'places',
      label: 'Zobacz Słownik slangu w Pamięci',
    },
    applyMutation: (prev, nowMs) => {
      const nextProjects = ensureProject(prev.projects, DEMO_PROJECT_NOWAK);
      const hasSlang = prev.memories.some((m) => m.id === 'mem-slang');
      const nextMemories = hasSlang
        ? prev.memories.map((m) =>
            m.id === 'mem-slang' && !m.content.includes('szlug')
              ? { ...m, content: `${m.content}; szlug = przerwa` }
              : m
          )
        : [
            {
              id: 'mem-slang',
              category: 'styl' as const,
              pinned: true,
              content: '[styl] Słownik slangu: szlug = przerwa',
            },
            ...prev.memories,
          ];
      const nextShopping = prev.shopping.some(
        (i) => i.projectId === 'nowak' && i.name.includes('jastrychowy')
      )
        ? prev.shopping
        : [
            ...prev.shopping,
            {
              id: `shop-de-${nowMs}`,
              projectId: 'nowak',
              name: 'Beton jastrychowy',
              quantity: 20,
              unit: 'worków',
              done: false,
              source: 'field_agent' as const,
            },
          ];
      return {
        ...prev,
        projects: nextProjects,
        activeProjectId: 'nowak',
        voiceLanguage: 'de',
        memories: nextMemories,
        shopping: nextShopping,
        activeSession: {
          id: `break-${nowMs}`,
          projectId: 'nowak',
          taskTitle: 'Przerwa (15 min)',
          kind: 'break',
          startedAtMs: nowMs,
          plannedBreakMinutes: 15,
          running: true,
          paused: false,
        },
        ...appendScenarioTurn(prev, {
          userText: 'Jak mówię szlug = przerwa. / Wir brauchen zwanzig Sack Estrichbeton bei Nowak.',
          assistantText:
            'Zapamiętałem: szlug = przerwa (1 slot w Pamięci) i włączam przerwę 15 min. Alles klar — u Nowaka zapisałem po polsku: Beton jastrychowy (20 worków).',
          timeLabel: currentTimeHhMm(nowMs),
          channel: 'ptt',
          historyChannel: 'PTT kieszeń',
          historySummary: 'Slang (szlug = przerwa) + DE→PL: Beton jastrychowy 20 worków (Nowak).',
          opBadge: 'Slang 1/25 · DE → Zapis PL',
          expectsReply: false,
          note: 'W Pamięci powstał 1 przypięty slot slangu, w Zakupach Nowaka polski wpis, a na dole tyka Przerwa.',
          inspect: {
            tab: 'settings',
            settingsZone: 'places',
            label: 'Zobacz Słownik slangu w Pamięci',
          },
        }),
      };
    },
  },
];
