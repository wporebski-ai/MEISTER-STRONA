import type { DemoScenario, ScenarioInspectTarget } from '../types/showcase';
import {
  applyScene01,
  applyScene02,
  applyScene03,
  applyScene04,
  applyScene05,
  applyScene06,
  prepareScene01,
  prepareScene02,
  prepareScene03,
  prepareScene04,
  prepareScene05,
  prepareScene06,
} from './scenarioMutations';

const INSPECT_01: ScenarioInspectTarget = {
  tab: 'inbox',
  inboxMode: 'work',
  buildTab: 'shopping',
  label: 'Zobacz listę zakupów w telefonie',
};
const INSPECT_02: ScenarioInspectTarget = {
  tab: 'inbox',
  inboxMode: 'work',
  buildTab: 'scope',
  label: 'Zobacz obmiar w telefonie',
};
const INSPECT_03: ScenarioInspectTarget = {
  tab: 'inbox',
  inboxMode: 'work',
  buildTab: 'timer',
  label: 'Zobacz czasy pracy w telefonie',
};
const INSPECT_04: ScenarioInspectTarget = {
  tab: 'inbox',
  inboxMode: 'today',
  label: 'Zobacz termin i budzik w telefonie',
};
const INSPECT_05: ScenarioInspectTarget = {
  tab: 'settings',
  settingsZone: 'places',
  label: 'Zobacz notatkę w Pamięci telefonu',
};
const INSPECT_06: ScenarioInspectTarget = {
  tab: 'inbox',
  inboxMode: 'today',
  label: 'Zobacz plan na rano w telefonie',
};

const REPLY_01 =
  'Dobra, szefie. Razem u Kowalskiego wisi już piętnaście worków cementu, bo piątkę pisałeś rano. Tarcze też na liście.';
const REPLY_02 =
  'Złapane pod Nowaka — metry, obrzeża i uwaga o wjeździe siedzą w zakresie. Wieczorem przerzucisz jednym klikiem do kosztorysu, bez szukania po mokrych kartkach.';
const REPLY_03 =
  'Korytowanie zamknięte — dwie godziny dwadzieścia, całkiem żwawo poszło. Od teraz biją obrzeża u Kowalskiego.';
const REPLY_04 =
  'Budzik na wpół do dziewiątej ustawiony, ale uważaj, szefie — nad ranem zapowiadają przymrozek minus trzy. Szykuj plandeki albo plastyfikator.';
const REPLY_05 =
  'Już zerkam… Brama to dwadzieścia cztery osiemdziesiąt, a fuga bazaltowa — sam kazałeś zapisać, żeby klient trzeci raz nie zmienił zdania.';
const REPLY_06 =
  'Kawał roboty dzisiaj — sześć i pół godziny na stoperze, korytowanie i obrzeża zamknięte. Ale cement na jutro dalej niekupiony, więc rano zaczynasz od składu, ziom. Spadaj pod prysznic.';

/**
 * 6 approved two-voice movie scenarios matching the 12 static WAV recordings in
 * `public/audio/scenarios/01_human.wav` .. `06_meister.wav` word-for-word.
 */
export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'scenario-01',
    number: '01',
    icon: '🛒',
    shortTitle: 'Zakupy w biegu',
    hint: 'Dodaje cement i sam sumuje worki',
    humanText:
      'Meister, dorzuć u Kowalskiego pięć worków cementu… czekaj, weź jednak dziesięć, i dwie tarcze do betonu.',
    meisterText: REPLY_01,
    humanAudioUrl: '/audio/scenarios/01_human.wav',
    meisterAudioUrl: '/audio/scenarios/01_meister.wav',
    preReplyMood: 'writing',
    speakingBaseMood: 'speaking',
    endMood: 'okSmile',
    resultSummaryPl: 'Kowalski → Cement: 15 worków (zsumowane z poranną piątką) + 2 tarcze do betonu.',
    inspectTarget: INSPECT_01,
    prepareBeforeHuman: prepareScene01,
    applyAfterMeister: (prev, nowMs) => applyScene01(prev, nowMs, REPLY_01, INSPECT_01),
  },
  {
    id: 'scenario-02',
    number: '02',
    icon: '📐',
    shortTitle: 'Obmiar pod wycenę',
    hint: 'Zapisuje metry i uwagę o wjeździe',
    humanText:
      'Zapisz obmiar u Nowaka: kostka czterdzieści osiem metrów, trzydzieści metrów obrzeża i ciasny wjazd pod koparkę.',
    meisterText: REPLY_02,
    humanAudioUrl: '/audio/scenarios/02_human.wav',
    meisterAudioUrl: '/audio/scenarios/02_meister.wav',
    preReplyMood: 'writing',
    speakingBaseMood: 'speaking',
    endMood: 'okSmile',
    resultSummaryPl: 'Nowak → Obmiar: kostka 48 m², obrzeża 30 mb + uwaga „ciasny wjazd pod koparkę”.',
    inspectTarget: INSPECT_02,
    prepareBeforeHuman: prepareScene02,
    applyAfterMeister: (prev, nowMs) => applyScene02(prev, nowMs, REPLY_02, INSPECT_02),
  },
  {
    id: 'scenario-03',
    number: '03',
    icon: '⏱️',
    shortTitle: 'Stoper i tempo',
    hint: 'Zamyka etap i przełącza stoper',
    humanText: 'Kończymy korytowanie, przełącz czas na ustawianie obrzeży.',
    meisterText: REPLY_03,
    humanAudioUrl: '/audio/scenarios/03_human.wav',
    meisterAudioUrl: '/audio/scenarios/03_meister.wav',
    preReplyMood: 'thinking',
    speakingBaseMood: 'speaking',
    endMood: 'okSmile',
    resultSummaryPl: 'Korytowanie zapisane (2h 20m) → na dole telefonu ruszył stoper „Ustawianie obrzeży”.',
    inspectTarget: INSPECT_03,
    prepareBeforeHuman: prepareScene03,
    applyAfterMeister: (prev, nowMs) => applyScene03(prev, nowMs, REPLY_03, INSPECT_03),
  },
  {
    id: 'scenario-04',
    number: '04',
    icon: '🌦️',
    shortTitle: 'Pogoda i termin',
    hint: 'Ustawia budzik i ostrzega o mrozie',
    humanText:
      'Jutro na dziewiątą zamawiam gruszkę z betonem do Kowalskiego. Przypomnij pół godziny wcześniej.',
    meisterText: REPLY_04,
    humanAudioUrl: '/audio/scenarios/04_human.wav',
    meisterAudioUrl: '/audio/scenarios/04_meister.wav',
    preReplyMood: 'serious',
    speakingBaseMood: 'serious',
    endMood: 'serious',
    resultSummaryPl: 'Termin jutro 09:00 (budzik 08:30) + ostrzeżenie: przymrozek −3°C nad ranem.',
    inspectTarget: INSPECT_04,
    prepareBeforeHuman: prepareScene04,
    applyAfterMeister: (prev, nowMs) => applyScene04(prev, nowMs, REPLY_04, INSPECT_04),
  },
  {
    id: 'scenario-05',
    number: '05',
    icon: '🧠',
    shortTitle: 'Pamięć budowy',
    hint: 'Wyciąga kod bramy i kolor fugi',
    humanText: 'Ej, jaki był kod do bramy u Nowaka i jaką tam fugę w końcu ustaliliśmy?',
    meisterText: REPLY_05,
    humanAudioUrl: '/audio/scenarios/05_human.wav',
    meisterAudioUrl: '/audio/scenarios/05_meister.wav',
    preReplyMood: 'reading',
    speakingBaseMood: 'reading',
    speakingMidMood: 'speaking',
    endMood: 'okSmile',
    resultSummaryPl: 'Znalezione w Pamięci budowy Nowak: brama 2480 · fuga bazaltowa.',
    inspectTarget: INSPECT_05,
    prepareBeforeHuman: prepareScene05,
    applyAfterMeister: (prev, nowMs) => applyScene05(prev, nowMs, REPLY_05, INSPECT_05),
  },
  {
    id: 'scenario-06',
    number: '06',
    icon: '🚐',
    shortTitle: 'Raport po robocie',
    hint: 'Podsumowuje dzień i przypomina na rano',
    humanText: 'Dobra, zwijamy sprzęt do chaty. Podsumuj, co dziś zrobione i co wisi na rano.',
    meisterText: REPLY_06,
    humanAudioUrl: '/audio/scenarios/06_human.wav',
    meisterAudioUrl: '/audio/scenarios/06_meister.wav',
    preReplyMood: 'reading',
    speakingBaseMood: 'reading',
    speakingMidMood: 'speaking',
    endMood: 'idle',
    resultSummaryPl: 'Fajrant: 6h 30m zamknięte + zadanie na jutro rano „Kupić cement na składzie”.',
    inspectTarget: INSPECT_06,
    prepareBeforeHuman: prepareScene06,
    applyAfterMeister: (prev, nowMs) => applyScene06(prev, nowMs, REPLY_06, INSPECT_06),
  },
];
