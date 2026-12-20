import type { GuidedTourStep, TalkExample } from '../types/showcase';

export const GUIDED_TOUR_STEPS: GuidedTourStep[] = [
  {
    id: 'tour-readiness',
    stepNumber: '01',
    title: 'Gotowość telefonu 5/5 (1 minuta po instalacji)',
    summary: 'Zamiast grzebać po menu Androida, doklikujesz 5 zgód w jednym miejscu.',
    details:
      'Mikrofon, powiadomienia, Bluetooth, pasywny GPS i wyłączenie ubijania baterii. Gdy wszystkie 5 świecą się na bursztynowo — karta sama zwija się do jednej wąskiej belki.',
    buttonLabel: 'Pokaż Gotowość 5/5 na telefonie',
    spotlight: {
      id: 'readiness_card',
      tab: 'settings',
      settingsZone: 'hardware',
      hintTitle: 'Krok 1 · Gotowość 5/5',
      hintText: 'Kliknij brakującą zgodę baterii, żeby zobaczyć jak karta zwija się sama do 5/5.',
    },
  },
  {
    id: 'tour-hud',
    stepNumber: '02',
    title: 'Panel HUD warsztatu po lewej (zero szukania)',
    summary: '5 metalowych tabliczek z lampkami od razu mówi, w jakim trybie jedziesz.',
    details:
      'Góra: Tryb dnia (Normalny / Praca / Planowanie). Niżej: aktywna Budowa, miasto z pasywnego GPS, liczba Terminów oraz otwartych Zakupów i Robót. Pod spodem wyskakuje tabliczka DZIŚ tylko wtedy, gdy coś jest do zrobienia.',
    buttonLabel: 'Pokaż tabliczki HUD na telefonie',
    spotlight: {
      id: 'hud_panel',
      tab: 'assistant',
      hintTitle: 'Krok 2 · Metalowy panel HUD',
      hintText: 'Kliknij tabliczkę Trybu lub Budowy bezpośrednio na panelu po lewej.',
    },
  },
  {
    id: 'tour-gear',
    stepNumber: '03',
    title: 'Mosiężna zębatka → Szybkie opcje pod kciuk',
    summary: 'Wysuwany od dołu panel jednym kciukiem bez zasłaniania twarzy Meistra.',
    details:
      'Przełączasz tam: Nasłuch (Po pytaniu / Ręczny), Język rozmowy (PL / DE), źródło mikrofonu (Słuchawka BT / Telefon) oraz suwak tempa głosu.',
    buttonLabel: 'Otwórz Zębatkę na telefonie',
    spotlight: {
      id: 'gear_sheet',
      tab: 'assistant',
      openGear: true,
      hintTitle: 'Krok 3 · Szybkie opcje',
      hintText: '3 kafelki pod kciuk + suwak tempa + skok do pełnych Ustawień.',
    },
  },
  {
    id: 'tour-inbox',
    stepNumber: '04',
    title: '2-trybowa Skrzynka: Dziś i Kalendarz | Budowy',
    summary: 'Wszystko z trasą ułożone dokładnie tam, gdzie szukasz tego wieczorem.',
    details:
      'Lewy tryb zbiera wszystkie dzisiejsze sprawy, 7-dniowy kalendarz i wyzwalacze #auto/#dom/#firma. Prawy trzyma każdą Budowę osobno (Zakupy, Zakres prac pod JSON v1.0, Stoper, SOP) oraz zwinięte Zakończone na dole.',
    buttonLabel: 'Pokaż 2-trybową Skrzynkę',
    spotlight: {
      id: 'inbox_switch',
      tab: 'inbox',
      inboxMode: 'today',
      hintTitle: 'Krok 4 · Przełącznik Skrzynki',
      hintText: 'Przełącz między „Dziś i Kalendarz” a „Budowy” i sprawdź eksport JSON v1.0.',
    },
  },
  {
    id: 'tour-ptt',
    stepNumber: '05',
    title: 'Sparuj guzik Zello BLE (3 gesty walkie-talkie)',
    summary: 'Zablokowany telefon siedzi w kieszeni, a mówisz z przycisku na kurtce lub kierownicy.',
    details:
      '1× krótki klik (<0,35 s) = mówisz bez trzymania palca (samo kończy po ciszy). Przytrzymaj (≥0,35 s) = nie ucina na pauzach. 2× szybki klik = odczytuje alarm lub mówi „Czysto, brak powiadomień”.',
    buttonLabel: 'Pokaż sekcję PTT na telefonie',
    spotlight: {
      id: 'ptt_status',
      tab: 'settings',
      settingsZone: 'hardware',
      hintTitle: 'Krok 5 · Zello BLE PTT & Auto HFP',
      hintText: 'Tutaj sprawdzisz aktywny router dźwięku i oznaczysz radio samochodu jako Auto ✓.',
    },
  },
  {
    id: 'tour-places',
    stepNumber: '06',
    title: 'Pinezki GPS 50 / 80 / 120 m i Pamięć slangu',
    summary: 'Dom działa w obie strony na Wi-Fi i GPS — zero cronów, zero drenażu baterii.',
    details:
      'Przy wyjściu z domu Meister wystawia listę na dziś, a po powrocie sprawdza wyłącznie sprawy #dom. Poniżej masz swoją Pamięć (maks. 25 wpisów) i 1-slotowy Słownik slangu.',
    buttonLabel: 'Pokaż Miejsca i Pamięć',
    spotlight: {
      id: 'places_radius',
      tab: 'settings',
      settingsZone: 'places',
      hintTitle: 'Krok 6 · Zapisane miejsca GPS',
      hintText: 'Klikaj promień 50 / 80 / 120 m i podejrzyj scalany Słownik slangu.',
    },
  },
];

export const TALK_EXAMPLES: TalkExample[] = [
  {
    id: 'ex-1',
    category: 'Zakupy i obmiary',
    phrase: '„Dopisz u Rubiego jeszcze 5 worków cementu i tarczę 230.”',
    outcome: 'Sumuje ilość cementu (10 → 15 worków) i dopisuje tarczę.',
    listenAfter: false,
    scenarioId: 'scenario-01',
  },
  {
    id: 'ex-2',
    category: 'Zakupy i obmiary',
    phrase: '„Do zakresu prac u Kowalskiego wrzuć 18 metrów obrzeża.”',
    outcome: 'Trafia do Zakresu prac pod kosztorys JSON v1.0 (nie miesza się z Zakupami).',
    listenAfter: false,
  },
  {
    id: 'ex-3',
    category: 'Plan i Terminy',
    phrase: '„Zatankować białego i oddać kartę Rubiemu, jutro 10:00 odbiór kostki — przypomnij 30 min wcześniej.”',
    outcome: 'Rozbija na 2 osobne punkty Planu dnia + podwójny dzwonek (09:30 i 10:00).',
    listenAfter: false,
    scenarioId: 'scenario-03',
  },
  {
    id: 'ex-4',
    category: 'Plan i Terminy',
    phrase: '„W domu sprawdź fakturę z hurtowni za kruszywo.”',
    outcome: 'Przypina tag #dom — odezwie się cicho dopiero po powrocie do domu.',
    listenAfter: false,
    scenarioId: 'scenario-06',
  },
  {
    id: 'ex-5',
    category: 'Stoper i Fajrant',
    phrase: '„Odpal czas na układanie obrzeży.” (bez wybranej budowy)',
    outcome: 'Pyta „Na której budowie?” i sam otwiera mikrofon po „ti-dit!”.',
    listenAfter: true,
    scenarioId: 'scenario-02',
  },
  {
    id: 'ex-6',
    category: 'Stoper i Fajrant',
    phrase: '„Koniec na dziś, zwijamy się.”',
    outcome: 'Zamyka stoper, wraca do trybu normalnego i podaje sumę godzin dnia.',
    listenAfter: false,
  },
  {
    id: 'ex-7',
    category: 'W aucie i Mapy',
    phrase: '„Znajdź skład budowlany koło Leimen, odpal nawigację i puść muzykę.”',
    outcome: 'Przejmuje radio FM przez HFP, dodaje linki Google Maps i uruchamia Play.',
    listenAfter: false,
    scenarioId: 'scenario-05',
  },
  {
    id: 'ex-8',
    category: 'W aucie i Mapy',
    phrase: '„Meister, mów głośniej” / „Ustaw głośność na 50%.”',
    outcome: 'Zmienia głośność głosowo i nie cofa jej po zakończeniu wypowiedzi.',
    listenAfter: false,
  },
  {
    id: 'ex-9',
    category: 'Slang i PL/DE',
    phrase: '„Jak mówię idę na szluga, to znaczy włącz przerwę na 15 minut.”',
    outcome: 'Odpala przerwę 15 min i scala „szlug = przerwa” w 1 slot Pamięci.',
    listenAfter: false,
    scenarioId: 'scenario-07',
  },
  {
    id: 'ex-10',
    category: 'Slang i PL/DE',
    phrase: '„Wir brauchen noch zwanzig Sack Estrichbeton bei Rubi.” (tryb DE)',
    outcome: 'Odpowiada po niemiecku, ale zapisuje po polsku: Beton jastrychowy — 20 worków.',
    listenAfter: false,
    scenarioId: 'scenario-08',
  },
  {
    id: 'ex-11',
    category: 'Cisza i Auto-nasłuch',
    phrase: '„Dzięki, na razie” / „Spokój” / „Wyłącz mikrofon.”',
    outcome: 'Natychmiast zamyka mikrofon — zero otwierania nasłuchu po pożegnaniu.',
    listenAfter: false,
  },
  {
    id: 'ex-12',
    category: 'Cisza i Auto-nasłuch',
    phrase: '„Zapisałeś to?” (pytanie kontrolne)',
    outcome: 'Odpowiada krótko bez tworzenia śmieciowego zadania w Planie dnia.',
    listenAfter: true,
  },
];

export const TALK_CATEGORIES = [
  'Wszystkie',
  'Zakupy i obmiary',
  'Plan i Terminy',
  'Stoper i Fajrant',
  'W aucie i Mapy',
  'Slang i PL/DE',
  'Cisza i Auto-nasłuch',
] as const;

export interface HardwareVariant {
  id: string;
  tier: string;
  name: string;
  status: 'Działa dziś' | 'Gotowe w kodzie' | 'Planowany dodatek';
  bestFor: string;
  examples: string;
  howItWorks: string;
}

export const HARDWARE_VARIANTS: HardwareVariant[] = [
  {
    id: 'hw-phone',
    tier: 'Wariant 1',
    name: 'Sam telefon + Bluetooth auta',
    status: 'Działa dziś',
    bestFor: 'Dojazdy busem, szybkie notatki w uchwycie, brak dodatkowych gadżetów.',
    examples: 'Dowolny Android + fabryczne radio Bluetooth',
    howItWorks:
      'W aucie dźwięk automatycznie przejmuje radio FM przez HFP (i oddaje je po zdaniu), a nagrywa czysty mikrofon telefonu.',
  },
  {
    id: 'hw-headset',
    tier: 'Wariant 2',
    name: 'Słuchawka z pałąkiem + Zello BLE PTT',
    status: 'Działa dziś',
    bestFor: 'Hałas budowy, piła, zagęszczarka, telefon w kieszeni i brudne ręce.',
    examples: 'Shokz OpenComm2 (IP55), BlueParrott M300-XT SE + pilot Zello BLE',
    howItWorks:
      'Działa zarówno przycisk na słuchawce (MediaSession), jak i równoległy guzik BLE PTT. Mikrofon przy ustach zawsze wygrywa.',
  },
  {
    id: 'hw-rsm',
    tier: 'Wariant 3',
    name: 'Pancerna gruszka budowlana RSM',
    status: 'Gotowe w kodzie',
    bestFor: 'Praca w błocie, deszczu i grubych rękawicach bez niczego na głowie.',
    examples: 'Aina PTT Voice Responder (IP67) / Inrico B01',
    howItWorks:
      'Przycisk, mikrofon i głośnik przypięte na szelki jak krótkofalówka. Wystarczy dopisać UUID bocznego przycisku danej gruszki.',
  },
  {
    id: 'hw-cube',
    tier: 'Wariant 4',
    name: 'Gadżet „Kostka Meistra” na biurko / busa',
    status: 'Planowany dodatek',
    bestFor: 'Warsztat, biuro budowy lub stanowisko pokazowe z żywym awatarem.',
    examples: 'ESP32-S3 / M5Stack CoreS3 (ekran + mikrofon + głośnik + guzik)',
    howItWorks:
      'Łączy się bezpośrednio z gotowym endpointem POST /api/agent (klucz mptt_ + strumień audio PCM 24 kHz).',
  },
];
