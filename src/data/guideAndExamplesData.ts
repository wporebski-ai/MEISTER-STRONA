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
    name: 'Sam telefon (boczny przycisk) + Bluetooth auta',
    status: 'Działa dziś',
    bestFor: 'Wybudzanie bocznym klawiszem (domyślny asystent Androida), dojazdy busem, zero gadżetów.',
    examples: 'Dowolny Android (boczny klawisz) + fabryczne radio Bluetooth',
    howItWorks:
      'Przytrzymujesz boczny przycisk telefonu bez odblokowywania ekranu. W aucie dźwięk przejmuje radio FM przez HFP, a nagrywa mikrofon telefonu.',
  },
  {
    id: 'hw-headset',
    tier: 'Wariant 2',
    name: 'Słuchawka z pałąkiem + guzik Zello BLE',
    status: 'Działa dziś',
    bestFor: 'Hałas budowy, piła, zagęszczarka, telefon w kieszeni i brudne ręce.',
    examples: 'Shokz OpenComm2 (IP55), BlueParrott M300-XT SE + pilot Zello BLE',
    howItWorks:
      'Działa zarówno przycisk na słuchawce, jak i równoległy guzik BLE PTT. Mikrofon przy ustach zawsze wygrywa.',
  },
  {
    id: 'hw-rsm',
    tier: 'Wariant 3',
    name: 'Pancerna gruszka budowlana RSM',
    status: 'Gotowe w kodzie',
    bestFor: 'Praca w błocie, deszczu i grubych rękawicach bez niczego na głowie.',
    examples: 'Aina PTT Voice Responder (IP67) / Inrico B01',
    howItWorks:
      'Przycisk, mikrofon i głośnik przypięte na szelki jak krótkofalówka. Wystarczy dopisać UUID bocznego przycisku gruszki.',
  },
  {
    id: 'hw-cube',
    tier: 'Wariant 4',
    name: 'Gadżet „Kostka Meistra” na biurko / busa',
    status: 'Planowany dodatek',
    bestFor: 'Warsztat, biuro budowy lub stanowisko z żywym awatarem.',
    examples: 'ESP32-S3 / M5Stack CoreS3 (ekran + mikrofon + głośnik + guzik)',
    howItWorks:
      'Łączy się bezpośrednio z gotowym endpointem POST /api/agent (klucz mptt_ + strumień audio PCM 24 kHz).',
  },
];

export interface TechDetailItem {
  id: string;
  title: string;
  summary: string;
}

export const TECH_SPECS_ITEMS: TechDetailItem[] = [
  {
    id: 'tech-car-hfp',
    title: 'Radio w aucie (Auto HFP) i brak przeskakiwania dźwięku',
    summary:
      'Stała kolejność wyjść: Auto HFP → Słuchawka BT → Głośnik 90%. W samochodzie radio FM wycisza się tylko na czas odpowiedzi Meistra (360 ms wybudzenia), a nagrywanie idzie z czystego mikrofonu telefonu.',
  },
  {
    id: 'tech-ptt-gestures',
    title: '3 gesty guzika Zello BLE w kieszeni + kolejka offline',
    summary:
      '1× krótki klik (<0,35 s) nagrywa bez trzymania palca i kończy po 1,5 s ciszy; Przytrzymaj (≥0,35 s) działa jak klasyczne walkie-talkie bez ucinania na pauzach; 2× klik odczytuje zaległe alarmy (gdy brak — gra lokalny WAV). Bez zasięgu nagranie czeka w kolejce offline.',
  },
  {
    id: 'tech-sop',
    title: 'Procedury SOP i eksport JSON v1.0 pod kosztorys',
    summary:
      'Powtarzalne etapy budowy zapisujesz głosem jako checklistę SOP (w codziennej rozmowie trzymany jest tylko tytuł, żeby oszczędzać kontekst). Każdą budowę wyeksportujesz jednym kliknięciem do pliku JSON v1.0 (ProjectExportContractV1).',
  },
  {
    id: 'tech-gps-places',
    title: 'Pasywny GPS (50 / 80 / 120 m) i lokalny AlarmManager',
    summary:
      'Zero minutowego odpytywania bazy i drenażu baterii: budziki pilnuje lokalny AlarmManager Androida (szanuje Okno ciszy i niedziele), a Wi-Fi/GPS rozpoznaje powrót do #dom i wyjście rano bez zużycia tokenów AI.',
  },
  {
    id: 'tech-pl-de',
    title: 'Tryb dwujęzyczny PL / DE i 1-slotowy Słownik slangu',
    summary:
      'Na budowie z niemiecką ekipą przełączasz mowę na DE — Meister rozmawia po niemiecku, ale zakupy i obmiary zapisuje zawsze po polsku. Twoje własne skróty i slang trzyma w 1 przypiętym wpisie Pamięci (limit 25 wpisów).',
  },
];

export const APK_SYSTEM_SOUNDS = [
  {
    id: 'snd-alarm',
    label: 'Alarm pilny (Termin / koniec przerwy)',
    url: '/audio/system/meister_alarm.mp3',
  },
  {
    id: 'snd-advance',
    label: 'Wyprzedzenie Terminu (np. 30 min przed betonem)',
    url: '/audio/system/meister_advance.wav',
  },
  {
    id: 'snd-daily',
    label: 'Meldunek dnia (#auto / #dom / #firma)',
    url: '/audio/system/meister_daily.wav',
  },
  {
    id: 'snd-clean',
    label: '2× klik PTT: „Czysto, brak powiadomień”',
    url: '/audio/system/meister_no_notifications.wav',
  },
] as const;
