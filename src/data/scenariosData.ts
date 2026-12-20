import { currentTimeHhMm, takeSimSnapshot } from './initialPhoneState';
import {
  appendScenarioTurn,
  DEMO_PROJECT_KOWALSKI,
  DEMO_PROJECT_NOWAK,
  ensureProject,
  FIELD_ADVANCED_SCENARIOS,
} from './scenariosAdvancedData';
import type { DemoScenario } from '../types/showcase';

const CORE_FIELD_SCENARIOS: DemoScenario[] = [
  {
    id: 'scenario-01',
    number: '01',
    shortLabel: 'Zakupy',
    badge: 'Zakupy · Auto-sumowanie',
    title: 'Zakupy z głowy i sumowanie ilości',
    situation: 'Aplikacja jest pusta. Mówisz w rękawicach prosto przy wykopie.',
    userUtterance: 'Załóż budowę Kowalski, dopisz 10 worków cementu, folię kubełkową i jeszcze 5 worków cementu.',
    meisterReply:
      'Założyłem budowę Kowalski. Cement scaliłem od razu na 15 worków i dorzuciłem folię kubełkową.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Powtórzony materiał na tej samej Budowie scala się sam (10 + 5 = 15 worków). Zamknięty rozkaz → Fast-Return, mikrofon zostaje wyłączony.',
    audioSlotUrl: '/audio/scenarios/scenario-01.mp3',
    inspectTarget: {
      tab: 'inbox',
      inboxMode: 'work',
      buildTab: 'shopping',
      label: 'Zobacz w Skrzynce → Zakupy',
    },
    applyMutation: (prev, nowMs) => {
      const nextProjects = ensureProject(prev.projects, DEMO_PROJECT_KOWALSKI);
      const nextShopping = [...prev.shopping];
      const existingCement = nextShopping.find(
        (i) => i.projectId === 'kowalski' && i.name.toLowerCase().includes('cement')
      );
      if (existingCement) {
        existingCement.quantity += 5;
      } else {
        nextShopping.push({
          id: `shop-cement-${nowMs}`,
          projectId: 'kowalski',
          name: 'Cement portlandzki 42,5R',
          quantity: 15,
          unit: 'worków',
          done: false,
          source: 'field_agent',
        });
      }
      if (!nextShopping.some((i) => i.projectId === 'kowalski' && i.name.toLowerCase().includes('folia'))) {
        nextShopping.push({
          id: `shop-foil-${nowMs}`,
          projectId: 'kowalski',
          name: 'Folia kubełkowa 2 m',
          quantity: 1,
          unit: 'rolka',
          done: false,
          source: 'field_agent',
        });
      }
      return {
        ...prev,
        projects: nextProjects,
        activeProjectId: 'kowalski',
        shopping: nextShopping,
        ...appendScenarioTurn(prev, {
          userText:
            'Załóż budowę Kowalski, dopisz 10 worków cementu, folię kubełkową i jeszcze 5 worków cementu.',
          assistantText:
            'Założyłem budowę Kowalski. Cement scaliłem od razu na 15 worków i dorzuciłem folię kubełkową.',
          timeLabel: currentTimeHhMm(nowMs),
          channel: 'ptt',
          historyChannel: 'PTT kieszeń',
          historySummary: 'Nowa budowa Kowalski · Zakupy: Cement (15 worków) i Folia kubełkowa.',
          opBadge: 'Budowa Kowalski · Zakupy (+2)',
          expectsReply: false,
          note: 'Z pustej aplikacji powstała budowa Kowalski, a 10 + 5 worków cementu scaliło się samo na 15.',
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
    shortLabel: 'Zakres prac',
    badge: 'Obmiary · JSON v1.0',
    title: 'Zakres prac pod kosztorys',
    situation: 'Oddziela materiały do kupienia od wykonanych robót i obmiarów.',
    userUtterance: 'Do zakresu prac u Kowalskiego wpisz korytowanie pod taras 48 m² i układanie kostki 48 m².',
    meisterReply:
      'Wpisałem obie pozycje do Zakresu prac u Kowalskiego. Gotowe do eksportu JSON v1.0 pod kosztorysant.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Zakres prac trzyma obmiary osobno od Zakupów w kontrakcie ProjectExportContractV1 (schemaVersion: 1.0, source: field_agent).',
    audioSlotUrl: '/audio/scenarios/scenario-02.mp3',
    inspectTarget: {
      tab: 'inbox',
      inboxMode: 'work',
      buildTab: 'scope',
      label: 'Zobacz w Skrzynce → Zakres',
    },
    applyMutation: (prev, nowMs) => {
      const nextProjects = ensureProject(prev.projects, DEMO_PROJECT_KOWALSKI);
      const nextScope = [...prev.scope];
      if (!nextScope.some((s) => s.id === 'scope-k-1')) {
        nextScope.push(
          {
            id: 'scope-k-1',
            projectId: 'kowalski',
            title: 'Korytowanie i podbudowa pod taras',
            measure: '48 m²',
            status: 'open',
            source: 'field_agent',
          },
          {
            id: 'scope-k-2',
            projectId: 'kowalski',
            title: 'Układanie kostki betonowej',
            measure: '48 m²',
            status: 'open',
            source: 'field_agent',
          }
        );
      }
      return {
        ...prev,
        projects: nextProjects,
        activeProjectId: 'kowalski',
        scope: nextScope,
        ...appendScenarioTurn(prev, {
          userText: 'Do zakresu prac u Kowalskiego wpisz korytowanie pod taras 48 m² i układanie kostki 48 m².',
          assistantText:
            'Wpisałem obie pozycje do Zakresu prac u Kowalskiego. Gotowe do eksportu JSON v1.0.',
          timeLabel: currentTimeHhMm(nowMs),
          channel: 'ptt',
          historyChannel: 'PTT kieszeń',
          historySummary: 'Zakres prac (Kowalski): Korytowanie 48 m² + Układanie kostki 48 m².',
          opBadge: 'Zakres prac · JSON v1.0',
          expectsReply: false,
          note: 'W Skrzynce → Budowy → Zakres kliknij przycisk JSON, żeby zobaczyć gotowy eksport pod kosztorysant.',
          inspect: {
            tab: 'inbox',
            inboxMode: 'work',
            buildTab: 'scope',
            label: 'Zobacz w Skrzynce → Zakres',
          },
        }),
      };
    },
  },
  {
    id: 'scenario-03',
    number: '03',
    shortLabel: 'Plan i Termin',
    badge: 'Plan dnia + Alarm',
    title: 'Dwie sprawy naraz i podwójny budzik',
    situation: 'Wrzuć dwie luźne sprawy na dziś i jeden odbiór na konkretną godzinę.',
    userUtterance: 'Zatankować busa i odebrać wiertła z serwisu, a jutro o 10:00 dostawa kostki u Kowalskiego — przypomnij 30 min wcześniej.',
    meisterReply:
      'Rozbiłem dwie sprawy na Plan dnia. Na jutro wpisałem dostawę kostki o 10:00 z wyprzedzeniem o 09:30.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Dwie niezależne sprawy rozbijają się na osobne wiersze (zapala się tabliczka DZIŚ: 2), a Termin dostaje lokalny podwójny budzik w AlarmManager (09:30 i 10:00, 0 cronów).',
    audioSlotUrl: '/audio/scenarios/scenario-03.mp3',
    inspectTarget: {
      tab: 'inbox',
      inboxMode: 'today',
      label: 'Zobacz w Dziś i Kalendarz',
    },
    applyMutation: (prev, nowMs) => ({
      ...prev,
      projects: ensureProject(prev.projects, DEMO_PROJECT_KOWALSKI),
      dailyTasks: [
        { id: `d-fuel-${nowMs}`, title: 'Zatankować busa firmowego', dayOffset: 0, done: false, tag: '#auto' },
        { id: `d-drill-${nowMs}`, title: 'Odebrać wiertła z serwisu', dayOffset: 0, done: false },
        ...prev.dailyTasks,
      ],
      reminders: [
        {
          id: `rem-kostka-${nowMs}`,
          title: 'Dostawa kostki (Kowalski)',
          dayOffset: 1,
          timeLabel: '10:00',
          remindBeforeMinutes: 30,
          done: false,
          projectId: 'kowalski',
          tag: '#firma',
        },
        ...prev.reminders,
      ],
      unreadBanner: {
        id: `banner-adv-${nowMs}`,
        tier: 'advance',
        title: 'Wyprzedzenie · 09:30 (jutro)',
        subtitle: 'Za 30 min: Dostawa kostki (Kowalski)',
        readoutText:
          'Przypominam: za pół godziny, o dziesiątej, masz dostawę kostki na budowę Kowalski.',
        soundUrl: '/audio/system/meister_advance.wav',
      },
      ...appendScenarioTurn(prev, {
        userText:
          'Zatankować busa i odebrać wiertła z serwisu, a jutro o 10:00 dostawa kostki u Kowalskiego — przypomnij 30 min wcześniej.',
        assistantText:
          'Rozbiłem dwie sprawy na Plan dnia. Na jutro wpisałem dostawę kostki o 10:00 z wyprzedzeniem o 09:30.',
        timeLabel: currentTimeHhMm(nowMs),
        channel: 'ptt',
        historyChannel: 'PTT kieszeń',
        historySummary: 'Plan dnia (+2 pozycje) + Termin jutro 10:00 z wyprzedzeniem 09:30.',
        opBadge: 'Plan (+2) · Alarm 09:30/10:00',
        expectsReply: false,
        note: 'Pod panelem HUD zaświeciła się tabliczka DZIŚ, a u góry ekranu czeka cichy baner z przyciskiem Odsłuchaj.',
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
    shortLabel: 'Stoper',
    badge: 'Auto-nasłuch · Stoper',
    title: 'Stoper bez wybranej budowy (dopytanie)',
    situation: 'Nie masz wybranej Budowy, ale chcesz policzyć czas układania obrzeży.',
    userUtterance: 'Odpal czas na układanie obrzeży.',
    meisterReply: 'Na której budowie odpalić czas pracy: Kowalski czy Nowak?',
    followUpUser: 'U Kowalskiego.',
    followUpReply: 'Leci czas: układanie obrzeży u Kowalskiego.',
    expectsReplyAfter: true,
    underTheHoodNote:
      'Stoper Pracy w terenie nie wrzuca godzin po cichu do Brudnopisu. Meister dopytuje i sam otwiera mikrofon po „ti-dit!”, a po odpowiedzi wysuwa stalową szufladę stopera.',
    audioSlotUrl: '/audio/scenarios/scenario-04.mp3',
    inspectTarget: {
      tab: 'assistant',
      label: 'Zobacz zegar stopera na scenie',
    },
    applyMutation: (prev, nowMs) => {
      const timeLabel = currentTimeHhMm(nowMs);
      const snapshotBefore = takeSimSnapshot(prev);
      const stamp = `${nowMs}-s4`;
      const nextProjects = ensureProject(
        ensureProject(prev.projects, DEMO_PROJECT_KOWALSKI),
        DEMO_PROJECT_NOWAK
      );
      return {
        ...prev,
        projects: nextProjects,
        activeProjectId: 'kowalski',
        dayMode: 'work',
        activeSession: {
          id: `sess-${nowMs}`,
          projectId: 'kowalski',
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
            text: 'Na której budowie odpalić czas pracy: Kowalski czy Nowak?',
            timeLabel,
            channel: 'ptt',
            expectsReply: true,
            opBadge: 'Auto-nasłuch ON (ti-dit!)',
          },
          { id: `u2-${stamp}`, sender: 'user', text: 'U Kowalskiego.', timeLabel, channel: 'ptt' },
          {
            id: `a2-${stamp}`,
            sender: 'assistant',
            text: 'Leci czas: układanie obrzeży u Kowalskiego.',
            timeLabel,
            channel: 'ptt',
            expectsReply: false,
            opBadge: 'Stoper START · Kowalski',
          },
        ],
        history: [
          {
            id: `h-${stamp}`,
            timestampLabel: timeLabel,
            channel: 'PTT kieszeń',
            summary: 'Uruchomiono stoper Praca w terenie: Układanie obrzeży (Kowalski).',
            reverted: false,
            snapshotBefore,
          },
          ...prev.history,
        ],
        inboxBadge: prev.inboxBadge + 1,
        lastScenarioNote:
          'Włączył się Auto-nasłuch po pytaniu, a po odpowiedzi wysunął się stalowy zegar stopera u dołu warsztatu.',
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
    id: 'scenario-05',
    number: '05',
    shortLabel: 'Procedura SOP',
    badge: 'SOP · Checklista kroków',
    title: 'Dyktowanie i uruchamianie procedury SOP',
    situation: 'Uczysz ekipę powtarzalnego etapu — np. zagęszczania podbudowy krok po kroku.',
    userUtterance:
      'Zapisz procedurę SOP zagęszczania podbudowy: 1) sprawdź wilgotność kruszywa, 2) zagęszczaj warstwami po 15 cm, 3) sprawdź spadek 2% łatą.',
    meisterReply:
      'Złożyłem procedurę SOP „Zagęszczanie podbudowy” (3 kroki). Na Biurku trzymam tylko jej tytuł — pełną checklistę wywołasz na żądanie.',
    expectsReplyAfter: false,
    underTheHoodNote:
      'Zasada „Biurko vs Regał”: na co dzień AI widzi tylko tytuły SOP (tanie i szybkie rozmowy). Gdy wywołasz procedurę, zapala się bursztynowa tabliczka SOP pod panelem HUD i możesz odhaczać kroki.',
    audioSlotUrl: '/audio/scenarios/scenario-05.mp3',
    inspectTarget: {
      tab: 'inbox',
      inboxMode: 'work',
      buildTab: 'sop',
      label: 'Zobacz checklistę w Budowy → SOP',
    },
    applyMutation: (prev, nowMs) => {
      const hasSop = prev.sops.some((s) => s.id === 'sop-demo-1');
      const nextSops = hasSop
        ? prev.sops
        : [
            {
              id: 'sop-demo-1',
              title: 'Zagęszczanie podbudowy',
              steps: [
                { id: 'sp-1', text: 'Sprawdź wilgotność kruszywa 0–31,5 mm.', done: false },
                { id: 'sp-2', text: 'Zagęszczaj warstwami po max 12–15 cm (≥120 kg).', done: false },
                { id: 'sp-3', text: 'Zweryfikuj spadek 2% od ściany łatą 2 m.', done: false },
              ],
            },
            ...prev.sops,
          ];
      return {
        ...prev,
        sops: nextSops,
        ...appendScenarioTurn(prev, {
          userText:
            'Zapisz procedurę SOP zagęszczania podbudowy: 1) sprawdź wilgotność kruszywa, 2) zagęszczaj warstwami po 15 cm, 3) sprawdź spadek 2% łatą.',
          assistantText:
            'Złożyłem checklistę SOP „Zagęszczanie podbudowy” (3 kroki). Zapaliłem tabliczkę SOP pod panelem — kliknij ją, żeby odhaczać kroki.',
          timeLabel: currentTimeHhMm(nowMs),
          channel: 'ptt',
          historyChannel: 'PTT kieszeń',
          historySummary: 'Utworzono procedurę SOP: Zagęszczanie podbudowy (3 kroki).',
          opBadge: 'SOP (0/3) · Regał',
          expectsReply: false,
          note: 'Sprawdź nową bursztynową tabliczkę SOP bezpośrednio pod lewym panelem HUD lub otwórz Budowy → SOP.',
          inspect: {
            tab: 'inbox',
            inboxMode: 'work',
            buildTab: 'sop',
            label: 'Zobacz checklistę w Budowy → SOP',
          },
        }),
      };
    },
  },
];

export const DEMO_SCENARIOS: DemoScenario[] = [
  ...CORE_FIELD_SCENARIOS,
  ...FIELD_ADVANCED_SCENARIOS,
];
