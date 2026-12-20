import type { GuidedTourStep } from '../types/showcase';

export interface FeatureModuleInfo {
  id: string;
  badge: string;
  title: string;
  plainSummary: string;
  howYouUseIt: string;
  scenarioId: string;
}

/** Complete plain-language directory of all 9 Meister capabilities (including SOP!). */
export const FEATURE_MODULES: FeatureModuleInfo[] = [
  {
    id: 'feat-shopping',
    badge: '01 · Zakupy',
    title: 'Zakupy z automatycznym sumowaniem',
    plainSummary:
      'Materiały i narzędzia przypisane do konkretnej Budowy albo ogólnego Brudnopisu.',
    howYouUseIt:
      'Powiedz „jeszcze 5 worków cementu” — Meister sam doda je do poprzednich 10 worków zamiast tworzyć duble.',
    scenarioId: 'scenario-01',
  },
  {
    id: 'feat-scope',
    badge: '02 · Zakres prac',
    title: 'Roboty, obmiary i eksport JSON v1.0',
    plainSummary:
      'Lista wykonanych prac i metraży oddzielona od zakupów — gotowa pod wycenę i kosztorys.',
    howYouUseIt:
      'W Skrzynce klikasz „JSON” i dostajesz czysty plik ProjectExportContractV1 gotowy pod zewnętrzny kosztorysant.',
    scenarioId: 'scenario-02',
  },
  {
    id: 'feat-plan-alarm',
    badge: '03 · Plan i Terminy',
    title: 'Plan dnia i podwójne budziki lokalne',
    plainSummary:
      'Sprawy bez godziny idą na Plan dnia (rozbijane osobno), a Terminy z godziną mają Alarm + Wyprzedzenie.',
    howYouUseIt:
      'Zero minutowego pollingu serwera: dzwonki pilnuje lokalny AlarmManager w Androidzie (szanuje Okno ciszy).',
    scenarioId: 'scenario-03',
  },
  {
    id: 'feat-timer',
    badge: '04 · Stoper',
    title: 'Stoper: Praca, Planowanie, Przerwa i Fajrant',
    plainSummary:
      'Naraz leci jedna sesja. Przerwa nie wlicza się do pracy, a koniec dnia zwraca gotowy Raport dnia.',
    howYouUseIt:
      'Jeśli brakuje wybranej Budowy przy starcie Pracy, Meister dopyta przez Auto-nasłuch i wysunie stalowy zegar u dołu.',
    scenarioId: 'scenario-04',
  },
  {
    id: 'feat-sop',
    badge: '05 · Procedury SOP',
    title: 'Checklisty wykonawcze (Biurko vs Regał)',
    plainSummary:
      'Dyktujesz powtarzalne etapy budowy własnymi słowami, a AI układa je w wielokrotnego użytku checklistę.',
    howYouUseIt:
      'Na co dzień w rozmowie leży tylko tytuł SOP (0 zbędnych tokenów). Po wywołaniu zapala się tabliczka SOP i odhaczasz kroki.',
    scenarioId: 'scenario-05',
  },
  {
    id: 'feat-ptt',
    badge: '06 · Guzik Zello BLE',
    title: '3 gesty z kieszeni nawet bez ekranu',
    plainSummary:
      '1× krótki klik (bez trzymania palca), Przytrzymaj (nie ucina na pauzach) i 2× klik (odsłuch alarmów).',
    howYouUseIt:
      'Gdy nie ma zasięgu GSM, nagranie czeka w kolejce offline, a 2× klik gra lokalny WAV „Czysto, brak powiadomień”.',
    scenarioId: 'scenario-06',
  },
  {
    id: 'feat-car',
    badge: '07 · Auto HFP + Mapy',
    title: 'Przejęcie radia FM, Mapy i Muzyka',
    plainSummary:
      'W aucie dźwięk przejmuje radio FM przez HFP na czas wypowiedzi i oddaje je po zdaniu. Nagrywa mikrofon telefonu.',
    howYouUseIt:
      'Pytasz o skład budowlany, a Meister zostawia klikalne linki Google Maps w czacie i uruchamia Nawigację / Play.',
    scenarioId: 'scenario-07',
  },
  {
    id: 'feat-places',
    badge: '08 · Miejsca GPS',
    title: 'Dwukierunkowy #dom, #firma i #auto',
    plainSummary:
      'Pasywny GPS (50 / 80 / 120 m) i domowe Wi-Fi rozpoznają wyjście z domu i powrót — 0 tokenów AI.',
    howYouUseIt:
      'Powrót do domu sprawdza wyłącznie sprawy #dom; wyjście wystawia cichy Meldunek z listą na dzisiaj.',
    scenarioId: 'scenario-08',
  },
  {
    id: 'feat-slang-de',
    badge: '09 · Slang i PL/DE',
    title: '1-slotowy Słownik slangu i tryb niemiecki',
    plainSummary:
      'Uczy się Twoich powiedzonek w 1 przypiętym wpisie Pamięci (limit 25). W trybie DE mówi po niemiecku, zapisuje po polsku.',
    howYouUseIt:
      'Na budowie z niemiecką ekipą przełączasz pigułkę PL/DE — interfejs i baza zostają 100% po polsku.',
    scenarioId: 'scenario-09',
  },
];

export const GUIDED_TOUR_STEPS: GuidedTourStep[] = [
  {
    id: 'tour-readiness',
    stepNumber: '01',
    title: 'Gotowość telefonu 5/5 (1 minuta po instalacji)',
    summary: 'Zamiast szukać po menu Androida, doklikujesz 5 zgód w jednym miejscu.',
    details:
      'Mikrofon, powiadomienia, Bluetooth, pasywny GPS i bateria. Gdy wszystkie 5 świecą się na bursztynowo — karta sama zwija się do jednej belki.',
    buttonLabel: 'Pokaż Gotowość 5/5',
    spotlight: {
      id: 'readiness_card',
      tab: 'settings',
      settingsZone: 'hardware',
      hintTitle: 'Krok 1 · Gotowość 5/5',
      hintText: 'Kliknij brakującą zgodę baterii, żeby zobaczyć jak karta zwija się sama.',
    },
  },
  {
    id: 'tour-hud',
    stepNumber: '02',
    title: 'Metalowy panel HUD warsztatu po lewej',
    summary: '5 tabliczek z lampkami pokazuje od razu tryb, budowę, GPS i liczniki.',
    details:
      'Na czystej aplikacji lampki są zgaszone i liczniki pokazują 0. Pod panelem wyskakują tylko wtedy, gdy coś czeka: bursztynowa tabliczka SOP oraz niebieskie DZIŚ.',
    buttonLabel: 'Pokaż panel HUD 1:1',
    spotlight: {
      id: 'hud_panel',
      tab: 'assistant',
      hintTitle: 'Krok 2 · Panel HUD 1:1',
      hintText: 'Klikaj tabliczki Trybu lub Budowy prosto na metalowym panelu po lewej.',
    },
  },
  {
    id: 'tour-gear',
    stepNumber: '03',
    title: 'Mosiężna zębatka → Szybkie opcje pod kciuk',
    summary: 'Wysuwany od dołu panel bez zasłaniania twarzy Meistra.',
    details:
      'Przełączasz tam: Nasłuch (Po pytaniu / Ręczny), Język rozmowy (PL / DE), źródło mikrofonu (Słuchawka BT / Telefon) oraz suwak tempa głosu.',
    buttonLabel: 'Otwórz Zębatkę na telefonie',
    spotlight: {
      id: 'gear_sheet',
      tab: 'assistant',
      openGear: true,
      hintTitle: 'Krok 3 · Szybkie opcje',
      hintText: '3 kafelki pod kciuk + suwak tempa + przejście do pełnych Ustawień.',
    },
  },
  {
    id: 'tour-inbox',
    stepNumber: '04',
    title: '2-trybowa Skrzynka: Dziś i Kalendarz | Budowy',
    summary: 'Osobno dzisiejsze sprawy, osobno każda Budowa z jej 4 szufladami.',
    details:
      'Lewy tryb zbiera Plan dnia, kalendarz i tagi #auto/#dom/#firma. Prawy trzyma Zakupy, Zakres (JSON v1.0), Stoper, procedury SOP i zwinięte Zakończone.',
    buttonLabel: 'Pokaż 2-trybową Skrzynkę',
    spotlight: {
      id: 'inbox_switch',
      tab: 'inbox',
      inboxMode: 'today',
      hintTitle: 'Krok 4 · Przełącznik Skrzynki',
      hintText: 'Przełącz między „Dziś i Kalendarz” a „Budowy” i podejrzyj zakładkę SOP.',
    },
  },
  {
    id: 'tour-ptt',
    stepNumber: '05',
    title: 'Guzik Zello BLE i radio samochodu (ADR-0007)',
    summary: 'Telefon zostaje w kieszeni — dźwięk nigdy nie skacze losowo.',
    details:
      'Tutaj sprawdzasz aktywny router dźwięku (Auto HFP > Słuchawka BT > Głośnik 90%) oraz parujesz przycisk Zello BLE i Domyślnego asystenta Androida.',
    buttonLabel: 'Pokaż sekcję Sprzęt i PTT',
    spotlight: {
      id: 'ptt_status',
      tab: 'settings',
      settingsZone: 'hardware',
      hintTitle: 'Krok 5 · Zello BLE & Auto HFP',
      hintText: 'Przełączaj wyjście między Auto HFP, Słuchawką BT i Telefonem 90%.',
    },
  },
  {
    id: 'tour-places',
    stepNumber: '06',
    title: 'Pinezki GPS 50 / 80 / 120 m i Pamięć slangu',
    summary: 'Zero cronów i ciągłego GPS — bateria trzyma cały dzień.',
    details:
      'Dom działa w obie strony na Wi-Fi i pasywnym GPS. Poniżej w Pamięci (maks. 25 wpisów) siedzi Twój osobisty, 1-slotowy Słownik slangu.',
    buttonLabel: 'Pokaż Miejsca i Pamięć',
    spotlight: {
      id: 'places_radius',
      tab: 'settings',
      settingsZone: 'places',
      hintTitle: 'Krok 6 · Zapisane miejsca GPS',
      hintText: 'Wybierz promień 50 / 80 / 120 m i zobacz przypięty Słownik slangu.',
    },
  },
];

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
