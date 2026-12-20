import { currentTimeHhMm, takeSimSnapshot } from './initialPhoneState';
import { appendScenarioTurn, FIELD_ADVANCED_SCENARIOS } from './scenariosAdvancedData';
import type { DemoScenario } from '../types/showcase';

const CORE_FIELD_SCENARIOS: DemoScenario[] = [
  {
    id: 'scenario-01',
    number: '01',
    badge: 'Zakupy · Auto-sumowanie',
    title: 'Dopisywanie materiałów z głowy',
    situation: 'Stoisz przy wykopie w rękawicach i pamiętasz, że zabraknie cementu.',
    userUtterance: 'Dopisz u Rubiego jeszcze 5 worków cementu i tarczę diamentową 230.',
    meisterReply:
      'Dopisane u Rubiego: cement wyszedł już 15 worków i dorzuciłem tarczę diamentową 230.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Powtórzony materiał na tej samej Budowie scala się sam (10 + 5 = 15 worków). Zamknięty rozkaz → Fast-Return bez 2. rundy AI, mikrofon zostaje wyłączony.',
    audioSlotUrl: '/audio/scenarios/scenario-01.mp3',
    inspectTarget: {
      tab: 'inbox',
      inboxMode: 'work',
      buildTab: 'shopping',
      label: 'Zobacz w Skrzynce → Zakupy',
    },
    applyMutation: (prev, nowMs) => {
      const nextShopping = prev.shopping.map((item) =>
        item.projectId === 'rubi' && item.name.toLowerCase().includes('cement')
          ? { ...item, quantity: item.quantity + 5 }
          : item
      );
      const hasBlade = nextShopping.some(
        (i) => i.projectId === 'rubi' && i.name.toLowerCase().includes('tarcza')
      );
      if (!hasBlade) {
        nextShopping.push({
          id: `shop-blade-${nowMs}`,
          projectId: 'rubi',
          name: 'Tarcza diamentowa 230',
          quantity: 1,
          unit: 'szt.',
          done: false,
          source: 'field_agent',
        });
      }
      return {
        ...prev,
        activeProjectId: 'rubi',
        shopping: nextShopping,
        ...appendScenarioTurn(prev, {
          userText: 'Dopisz u Rubiego jeszcze 5 worków cementu i tarczę diamentową 230.',
          assistantText:
            'Dopisane u Rubiego: cement wyszedł już 15 worków i dorzuciłem tarczę diamentową 230.',
          timeLabel: currentTimeHhMm(nowMs),
          channel: 'ptt',
          historyChannel: 'PTT kieszeń',
          historySummary: 'Scalono cement (+5 → 15 worków) i dodano tarczę 230 u Rubiego.',
          opBadge: 'Zakupy · Rubi (+2)',
          expectsReply: false,
          note: 'Cement scalił się z 10 na 15 worków, a mikrofon został wyłączony (brak zbędnego „koniec”).',
          inspect: {
            tab: 'inbox',
            inboxMode: 'work',
            buildTab: 'shopping',
            label: 'Zobacz w Skrzynce → Zakupy',
          },
        }),
      };
    },
  },
  {
    id: 'scenario-02',
    number: '02',
    badge: 'Auto-nasłuch · Stoper',
    title: 'Dopytanie o budowę bez dotykania ekranu',
    situation: 'Nie masz wybranej żadnej Budowy, ale chcesz odpalić stoper na obrzeża.',
    userUtterance: 'Odpal czas na układanie obrzeży.',
    meisterReply: 'Na której budowie odpalić czas pracy: Rubi czy Kowalski?',
    followUpUser: 'U Rubiego.',
    followUpReply: 'Leci czas: układanie obrzeży u Rubiego.',
    expectsReplyAfter: true,
    underTheHoodNote:
      'Stoper Pracy w terenie nie wrzuca godzin po cichu do Brudnopisu. Serwer zwraca expectsReply: true (Auto-nasłuch), otwiera mikrofon po „ti-dit!”, a po odpowiedzi wysuwa stalową szufladę stopera.',
    audioSlotUrl: '/audio/scenarios/scenario-02.mp3',
    inspectTarget: {
      tab: 'assistant',
      label: 'Zobacz szufladę stopera na scenie',
    },
    applyMutation: (prev, nowMs) => {
      const timeLabel = currentTimeHhMm(nowMs);
      const snapshotBefore = takeSimSnapshot(prev);
      const stamp = `${nowMs}-s2`;
      return {
        ...prev,
        activeProjectId: 'rubi',
        dayMode: 'work',
        activeSession: {
          id: `sess-${nowMs}`,
          projectId: 'rubi',
          taskTitle: 'Układanie obrzeży',
          kind: 'field_work',
          startedAtMs: nowMs,
          running: true,
          paused: false,
        },
        messages: [
          ...prev.messages,
          { id: `u1-${stamp}`, sender: 'user', text: 'Odpal czas na układanie obrzeży.', timeLabel, channel: 'ptt' },
          {
            id: `a1-${stamp}`,
            sender: 'assistant',
            text: 'Na której budowie odpalić czas pracy: Rubi czy Kowalski?',
            timeLabel,
            channel: 'ptt',
            expectsReply: true,
            opBadge: 'Auto-nasłuch ON (ti-dit!)',
          },
          { id: `u2-${stamp}`, sender: 'user', text: 'U Rubiego.', timeLabel, channel: 'ptt' },
          {
            id: `a2-${stamp}`,
            sender: 'assistant',
            text: 'Leci czas: układanie obrzeży u Rubiego.',
            timeLabel,
            channel: 'ptt',
            expectsReply: false,
            opBadge: 'Stoper START · Rubi',
          },
        ],
        history: [
          {
            id: `h-${stamp}`,
            timestampLabel: timeLabel,
            channel: 'PTT kieszeń',
            summary: 'Uruchomiono stoper Praca w terenie: Układanie obrzeży (Rubi).',
            reverted: false,
            snapshotBefore,
          },
          ...prev.history,
        ],
        inboxBadge: prev.inboxBadge + 1,
        lastScenarioNote:
          'Włączył się Auto-nasłuch po pytaniu, a po odpowiedzi wysunął się stoper u dołu warsztatu.',
        lastScenarioInspect: {
          tab: 'inbox',
          inboxMode: 'work',
          buildTab: 'timer',
          label: 'Sprawdź sesję w Stoperze',
        },
      };
    },
  },
  {
    id: 'scenario-03',
    number: '03',
    badge: 'Plan dnia + Alarm',
    title: 'Dwie sprawy naraz i podwójny dzwonek',
    situation: 'Szybka myśl w biegu — wrzucasz dwa zadania organizacyjne i godzinowy odbiór.',
    userUtterance:
      'Zatankować białego i oddać kartę Rubiemu, a jutro o 10:00 odbiór kostki — przypomnij pół godziny wcześniej.',
    meisterReply:
      'Rozbiłem dwie sprawy na Plan dnia. Na jutro wpisałem odbiór kostki o 10:00 z wyprzedzeniem o 09:30.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Dwie niezależne sprawy rozbijają się na osobne wiersze w Planie dnia, a Termin dostaje lokalny podwójny budzik w AlarmManager (09:30 Wyprzedzenie + 10:00 Alarm pilny, 0 cronów).',
    audioSlotUrl: '/audio/scenarios/scenario-03.mp3',
    inspectTarget: {
      tab: 'inbox',
      inboxMode: 'today',
      label: 'Zobacz w Dziś i Kalendarz',
    },
    applyMutation: (prev, nowMs) => ({
      ...prev,
      dailyTasks: [
        { id: `d-fuel-${nowMs}`, title: 'Zatankować busa firmowego (biały)', dayOffset: 0, done: false, tag: '#auto' },
        { id: `d-card-${nowMs}`, title: 'Oddać kartę paliwową Rubiemu', dayOffset: 0, done: false, projectId: 'rubi' },
        ...prev.dailyTasks,
      ],
      reminders: [
        {
          id: `rem-kostka-${nowMs}`,
          title: 'Odbiór kostki z hurtowni',
          dayOffset: 1,
          timeLabel: '10:00',
          remindBeforeMinutes: 30,
          done: false,
          projectId: 'rubi',
          tag: '#firma',
        },
        ...prev.reminders,
      ],
      unreadBanner: {
        id: `banner-adv-${nowMs}`,
        tier: 'advance',
        title: 'Wyprzedzenie · 09:30 (jutro)',
        subtitle: 'Za 30 min: Odbiór kostki z hurtowni (Rubi)',
        readoutText:
          'Przypominam: za pół godziny, o dziesiątej, masz odbiór kostki z hurtowni dla budowy Rubi.',
        soundUrl: '/audio/system/meister_advance.wav',
      },
      ...appendScenarioTurn(prev, {
        userText:
          'Zatankować białego i oddać kartę Rubiemu, a jutro o 10:00 odbiór kostki — przypomnij pół godziny wcześniej.',
        assistantText:
          'Rozbiłem dwie sprawy na Plan dnia. Na jutro wpisałem odbiór kostki o 10:00 z wyprzedzeniem o 09:30.',
        timeLabel: currentTimeHhMm(nowMs),
        channel: 'ptt',
        historyChannel: 'PTT kieszeń',
        historySummary: 'Plan dnia (+2 pozycje) + Termin 10:00 jutro z wyprzedzeniem 09:30.',
        opBadge: 'Plan (+2) · Termin 09:30/10:00',
        expectsReply: false,
        note: 'Sprawdź u góry telefonu ciche powiadomienie z przyciskiem Odsłuchaj (ADR-0004) i zakładkę Dziś.',
        inspect: {
          tab: 'inbox',
          inboxMode: 'today',
          label: 'Zobacz w Dziś i Kalendarz',
        },
      }),
    }),
  },
  {
    id: 'scenario-04',
    number: '04',
    badge: 'Zello BLE · 3 gesty',
    title: '2× szybki klik w kieszeni (offline)',
    situation: 'Telefon siedzi głęboko w kieszeni. Klikasz guzik Zello dwa razy szybko.',
    userUtterance: '[2× szybki klik przycisku Zello BLE]',
    meisterReply: 'Czysto, brak powiadomień.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Pierwszy klik startuje mikrofon w 0 ms, drugi w 35–480 ms anuluje nagranie i sprawdza kolejkę. Gdy pusto — gra wbudowany w APK plik WAV nawet bez zasięgu GSM!',
    audioSlotUrl: '/audio/scenarios/scenario-04.mp3',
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
        note: 'Odtworzono prawdziwy plik meister_no_notifications.wav wyjęty prosto z APK.',
        inspect: {
          tab: 'settings',
          settingsZone: 'hardware',
          label: 'Zobacz panel Zello PTT',
        },
      }),
    }),
  },
];

export const DEMO_SCENARIOS: DemoScenario[] = [
  ...CORE_FIELD_SCENARIOS,
  ...FIELD_ADVANCED_SCENARIOS,
];
