import { currentTimeHhMm, takeSimSnapshot } from './initialPhoneState';
import type { DemoScenario, SimPhoneState } from '../types/showcase';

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
    id: 'scenario-05',
    number: '05',
    badge: 'Auto HFP · Mapy + Muzyka',
    title: 'W aucie: radio FM, skład i nawigacja',
    situation: 'Wsiadasz do busa. Bluetooth auta przejmuje dźwięk, a nagrywa mikrofon telefonu.',
    userUtterance: 'Znajdź skład budowlany w pobliżu Leimen, odpal nawigację i puść muzykę.',
    meisterReply:
      'W Leimen otwarty jest teraz Baustoffhandel (1,8 km). Wrzuciłem klikalny link do Map, uruchamiam nawigację i włączam muzykę.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Auto HFP wycisza radio FM na czas mowy (360 ms wybudzenia) i oddaje je zaraz po zakończeniu. Google Maps linki zapisują się trwale w czacie, a PhoneActionExecutor odpala Play nawet na blokadzie.',
    audioSlotUrl: '/audio/scenarios/scenario-05.mp3',
    inspectTarget: {
      tab: 'settings',
      settingsZone: 'hardware',
      label: 'Zobacz router Auto HFP',
    },
    applyMutation: (prev, nowMs) => ({
      ...prev,
      audioRoute: 'car_hfp',
      micSource: 'phone',
      gpsLabel: 'Leimen',
      unreadBanner: {
        id: `banner-auto-${nowMs}`,
        tier: 'daily',
        title: 'Meldunek #auto · Radio HFP',
        subtitle: '1 sprawa przypięta na trasę samochodową',
        readoutText:
          'Masz jedną sprawę do zrobienia w aucie: odebrać zamówienie z hurtowni po drodze.',
        soundUrl: '/audio/system/meister_daily.wav',
      },
      ...appendScenarioTurn(prev, {
        userText: 'Znajdź skład budowlany w pobliżu Leimen, odpal nawigację i puść muzykę.',
        assistantText:
          'W Leimen otwarty jest teraz Baustoffhandel (1,8 km, do 17:30). Wrzuciłem linki do Map, odpalam nawigację i puszczam muzykę.',
        timeLabel: currentTimeHhMm(nowMs),
        channel: 'auto_bt',
        historyChannel: 'Auto BT',
        historySummary: 'Mapy DACH (Leimen) + uruchomienie Nawigacji i Muzyki przez HFP.',
        opBadge: 'Car HFP · Akcja telefonu',
        deviceActionLabel: 'Google Maps (Nawigacja) + Odtwarzacz (Play)',
        mapLinks: [
          {
            title: 'Baustoffhandel Leimen GmbH',
            subtitle: '1,8 km · Otwarte dziś do 17:30',
            url: 'https://www.google.com/maps/search/?api=1&query=Baustoffhandel+Leimen',
          },
          {
            title: 'OBI Baumarkt Heidelberg',
            subtitle: '6,4 km · Otwarte dziś do 20:00',
            url: 'https://www.google.com/maps/search/?api=1&query=OBI+Heidelberg',
          },
        ],
        expectsReply: false,
        note: 'Przełączono wyjście dźwięku na Auto HFP (radio FM wyciszone), mikrofon został na telefonie.',
        inspect: {
          tab: 'assistant',
          label: 'Zobacz klikalne linki Map w czacie',
        },
      }),
    }),
  },
  {
    id: 'scenario-06',
    number: '06',
    badge: 'Pinezki GPS · 0 tokenów',
    title: 'Dwukierunkowy #dom (Wi-Fi / GPS)',
    situation: 'Przechodzisz przez próg domu — rano wyjście i po południu powrót.',
    userUtterance: '[Zdarzenie miejsca: wejście w strefę Dom · 80 m / Wi-Fi]',
    meisterReply:
      'Cichy Meldunek #dom: masz 1 sprawę do zrobienia w domu — sprawdzić fakturę z hurtowni.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Powrót do domu filtruje wyłącznie sprawy z tagiem #dom. Wyjście z domu (12 s po utracie Wi-Fi) składa cichy Meldunek z Planem dnia i Terminami. Zero pollingu, 0 tokenów AI.',
    audioSlotUrl: '/audio/scenarios/scenario-06.mp3',
    systemSoundUrl: '/audio/system/meister_daily.wav',
    inspectTarget: {
      tab: 'settings',
      settingsZone: 'places',
      label: 'Zobacz pinezki 50/80/120 m',
    },
    applyMutation: (prev, nowMs) => ({
      ...prev,
      gpsLabel: 'Dom',
      unreadBanner: {
        id: `banner-home-${nowMs}`,
        tier: 'daily',
        title: 'Meldunek #dom · Powrót (Wi-Fi)',
        subtitle: '1 sprawa oznaczona #dom — dotknij, aby odsłuchać',
        readoutText:
          'Jesteś w domu. Z tagiem dom czeka jedna sprawa: sprawdzić fakturę z hurtowni za kruszywo.',
        soundUrl: '/audio/system/meister_daily.wav',
      },
      ...appendScenarioTurn(prev, {
        userText: '[Zdarzenie miejsca: powrót do domu — Wi-Fi / 80 m]',
        assistantText:
          'Wystawiłem cichy Meldunek dnia (#dom): „Sprawdzić fakturę z hurtowni za kruszywo”. Odsłuchasz go kiedy chcesz (2× klik PTT lub Odsłuchaj).',
        timeLabel: currentTimeHhMm(nowMs),
        channel: 'system',
        historyChannel: 'Miejsca GPS',
        historySummary: 'Powrót do domu (Wi-Fi): cichy Meldunek #dom (0 tokenów LLM).',
        opBadge: 'Meldunek #dom · 0 LLM',
        expectsReply: false,
        note: 'Sprawdź cichy baner Androida u góry ekranu telefonu oraz strefę Miejsca (50/80/120 m).',
        inspect: {
          tab: 'settings',
          settingsZone: 'places',
          label: 'Zobacz pinezki 50/80/120 m',
        },
      }),
    }),
  },
  {
    id: 'scenario-07',
    number: '07',
    badge: 'Slang · 1/25 slotów',
    title: 'Nauka własnego slangu na żywo',
    situation: 'Używasz własnego powiedzonka na budowie i chcesz, żeby Meister je pamiętał.',
    userUtterance: 'Jak mówię idę na szluga, to znaczy włącz przerwę na 15 minut.',
    meisterReply: 'Zapamiętałem: szlug = przerwa. Włączam przerwę na 15 minut z budzikiem końca.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Cały osobisty Słownik slangu scala się w JEDEN przypięty wpis w Pamięci (zajmuje zawsze tylko 1 miejsce z 25) i działa już w następnej sekundzie bez mieszania danych innych kont.',
    audioSlotUrl: '/audio/scenarios/scenario-07.mp3',
    inspectTarget: {
      tab: 'settings',
      settingsZone: 'places',
      label: 'Zobacz Słownik slangu w Pamięci',
    },
    applyMutation: (prev, nowMs) => {
      const nextMemories = prev.memories.map((m) => {
        if (m.id !== 'mem-slang') return m;
        if (m.content.includes('szlug')) return m;
        return { ...m, content: `${m.content}; szlug = przerwa` };
      });
      return {
        ...prev,
        memories: nextMemories,
        activeSession: {
          id: `break-${nowMs}`,
          projectId: prev.activeProjectId ?? 'rubi',
          taskTitle: 'Przerwa (15 min)',
          kind: 'break',
          startedAtMs: nowMs,
          plannedBreakMinutes: 15,
          running: true,
          paused: false,
        },
        ...appendScenarioTurn(prev, {
          userText: 'Jak mówię idę na szluga, to znaczy włącz przerwę na 15 minut.',
          assistantText: 'Zapamiętałem: szlug = przerwa. Włączam przerwę na 15 minut z budzikiem końca.',
          timeLabel: currentTimeHhMm(nowMs),
          channel: 'ptt',
          historyChannel: 'PTT kieszeń',
          historySummary: 'Scalono slang (szlug = przerwa) + uruchomiono Przerwę 15 min.',
          opBadge: 'Pamięć 1 slot · Przerwa ON',
          expectsReply: false,
          note: 'Otwórz Ustawienia → Miejsca i Pamięć — zobaczysz scalony wpis „Słownik slangu” wciąż w 1 slocie!',
          inspect: {
            tab: 'settings',
            settingsZone: 'places',
            label: 'Zobacz Słownik slangu w Pamięci',
          },
        }),
      };
    },
  },
  {
    id: 'scenario-08',
    number: '08',
    badge: 'Tryb PL / DE',
    title: 'Mowa po niemiecku, baza po polsku',
    situation: 'Na budowie w Niemczech rozmawiasz z pracownikiem i przełączasz tylko język głosu.',
    userUtterance: 'Wir brauchen noch zwanzig Sack Estrichbeton bei Rubi.',
    meisterReply: 'Alles klar — ich habe 20 Sack Estrichbeton auf der Baustelle Rubi eingetragen.',
    expectsReplyAfter: false,
    voiceLang: 'de',
    underTheHoodNote:
      'Tryb językowy PL/DE zmienia wyłącznie rozmowę głosową — cały interfejs oraz wszystkie wpisy w Zakupach, Zakresie prac i Terminach zawsze zapisują się czysto po polsku.',
    audioSlotUrl: '/audio/scenarios/scenario-08.mp3',
    inspectTarget: {
      tab: 'inbox',
      inboxMode: 'work',
      buildTab: 'shopping',
      label: 'Sprawdź polski wpis w Zakupach',
    },
    applyMutation: (prev, nowMs) => {
      const nextShopping = [...prev.shopping];
      const existing = nextShopping.find(
        (i) => i.projectId === 'rubi' && i.name.toLowerCase().includes('jastrychowy')
      );
      if (existing) {
        existing.quantity += 20;
      } else {
        nextShopping.push({
          id: `shop-de-${nowMs}`,
          projectId: 'rubi',
          name: 'Beton jastrychowy',
          quantity: 20,
          unit: 'worków',
          done: false,
          source: 'field_agent',
        });
      }
      return {
        ...prev,
        voiceLanguage: 'de',
        activeProjectId: 'rubi',
        shopping: nextShopping,
        ...appendScenarioTurn(prev, {
          userText: 'Wir brauchen noch zwanzig Sack Estrichbeton bei Rubi.',
          assistantText:
            'Alles klar — ich habe 20 Sack Estrichbeton auf der Baustelle Rubi eingetragen.',
          timeLabel: currentTimeHhMm(nowMs),
          channel: 'screen',
          historyChannel: 'Ekran',
          historySummary: 'DE → PL: dopisano „Beton jastrychowy — 20 worków” do Zakupów (Rubi).',
          opBadge: 'DE → Zapis PL (+20)',
          expectsReply: false,
          note: 'Meister odpowiedział po niemiecku, ale w Skrzynce → Zakupy trafiło po polsku: Beton jastrychowy (20 worków).',
          inspect: {
            tab: 'inbox',
            inboxMode: 'work',
            buildTab: 'shopping',
            label: 'Sprawdź polski wpis w Zakupach',
          },
        }),
      };
    },
  },
];
