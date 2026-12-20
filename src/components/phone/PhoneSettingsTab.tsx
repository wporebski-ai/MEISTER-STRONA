import {
  BellRing,
  Brain,
  CheckCircle2,
  Headphones,
  MapPin,
  Mic,
  Radio,
  ShieldCheck,
  Sliders,
  Sparkles,
  UserCircle2,
  Volume2,
  Wrench,
} from 'lucide-react';
import type {
  AudioRouteTarget,
  SettingsZoneId,
  SimPhoneState,
  SimReadinessState,
} from '../../types/showcase';

interface PhoneSettingsTabProps {
  state: SimPhoneState;
  zone: SettingsZoneId;
  spotlightReadiness?: boolean;
  spotlightPtt?: boolean;
  spotlightPlaces?: boolean;
  onChangeZone: (zone: SettingsZoneId) => void;
  onGrantReadiness: (key: keyof SimReadinessState) => void;
  onChangeAudioRoute: (route: AudioRouteTarget) => void;
  onChangePlaceRadius: (placeId: 'home' | 'office', radiusM: 50 | 80 | 120) => void;
  onPlaySystemSound: (url: string, label: string) => void;
}

const READINESS_LABELS: Array<{ key: keyof SimReadinessState; label: string }> = [
  { key: 'microphone', label: 'Mikrofon' },
  { key: 'notifications', label: 'Powiadomienia' },
  { key: 'bluetooth', label: 'Bluetooth (Auto / PTT)' },
  { key: 'location', label: 'Lokalizacja pasywna GPS' },
  { key: 'battery', label: 'Bez usypiania baterii' },
];

export function PhoneSettingsTab({
  state,
  zone,
  spotlightReadiness,
  spotlightPtt,
  spotlightPlaces,
  onChangeZone,
  onGrantReadiness,
  onChangeAudioRoute,
  onChangePlaceRadius,
  onPlaySystemSound,
}: PhoneSettingsTabProps) {
  const readyCount = READINESS_LABELS.filter((r) => state.readiness[r.key]).length;
  const allReady = readyCount === 5;

  const activeRouteLabel =
    state.audioRoute === 'car_hfp'
      ? 'Auto HFP (radio FM)'
      : state.audioRoute === 'bt_headset'
        ? 'Słuchawka BT'
        : 'Głośnik 90%';

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#13151A] text-[#F8FAFC]">
      <div className="px-3 pt-3 pb-2 space-y-2 border-b border-[#2E3340] shrink-0">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-[#FF9F1C]" aria-hidden="true" />
            <span>Ustawienia</span>
          </h3>
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[#FF9F1C]/16 border border-[#FF9F1C]/40 text-[#FDE68A]">
            {readyCount}/5
          </span>
        </div>

        {/* 4-Zone Segmented Navigation */}
        <div role="tablist" aria-label="Strefy ustawień" className="grid grid-cols-4 gap-1 p-0.5 rounded-xl bg-[#0E1014] border border-[#2E3340]">
          {(
            [
              { id: 'hardware', label: 'Sprzęt', icon: Wrench },
              { id: 'triggers', label: 'Meldunki', icon: BellRing },
              { id: 'places', label: 'Miejsca', icon: Brain },
              { id: 'account', label: 'Konto', icon: UserCircle2 },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={zone === id}
              onClick={() => onChangeZone(id)}
              className={`amber-underline-tab min-h-[34px] rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                zone === id ? 'wp-brand-gradient' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto studio-scroll px-3 py-3 space-y-2.5 text-[11px]">
        {/* Readiness 5/5 Checklist */}
        <div
          className={`rounded-xl bg-[#1E2129] border border-[#2E3340] p-2.5 space-y-2 ${
            spotlightReadiness ? 'spotlight-ring' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold flex items-center gap-1.5 text-[11.5px]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FF9F1C] shrink-0" aria-hidden="true" />
              <span>
                {allReady
                  ? '✓ Gotowość telefonu: 5/5'
                  : `Gotowość telefonu: ${readyCount} z 5`}
              </span>
            </p>
            {allReady && (
              <span className="text-[9.5px] font-mono text-[#FDE68A]">Auto-zwinięte</span>
            )}
          </div>
          {!allReady && (
            <div className="space-y-1.5">
              {READINESS_LABELS.map((item) => {
                const granted = state.readiness[item.key];
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#13151A] px-2 py-1.5"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      {granted ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9F1C] shrink-0" aria-hidden="true" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {granted ? (
                      <span className="text-[9.5px] text-[#FF9F1C] font-mono">OK</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onGrantReadiness(item.key)}
                        className="px-2 py-0.5 rounded-md wp-brand-gradient text-[10px] font-bold cursor-pointer shrink-0"
                      >
                        Włącz
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live "CO TERAZ DZIAŁA" Strip */}
        <div className="grid grid-cols-2 gap-1.5 text-[9.5px] font-mono">
          <div className="rounded-lg bg-[#0E1014] border border-[#2E3340] px-2 py-1.5 flex items-center gap-1.5">
            <Mic className="w-3 h-3 text-[#FF9F1C] shrink-0" aria-hidden="true" />
            <span className="truncate">{state.micSource === 'phone' ? 'Mikrofon: Telefon' : 'Mikrofon: Słuchawka'}</span>
          </div>
          <div className="rounded-lg bg-[#0E1014] border border-[#2E3340] px-2 py-1.5 flex items-center gap-1.5">
            <Volume2 className="w-3 h-3 text-[#FF9F1C] shrink-0" aria-hidden="true" />
            <span className="truncate">{activeRouteLabel}</span>
          </div>
          <div className="rounded-lg bg-[#0E1014] border border-[#2E3340] px-2 py-1.5 flex items-center gap-1.5">
            <Radio className="w-3 h-3 text-[#FF9F1C] shrink-0" aria-hidden="true" />
            <span className="truncate">PTT: {state.bleConnected ? 'Zello BLE ✓' : 'Offline'}</span>
          </div>
          <div className="rounded-lg bg-[#0E1014] border border-[#2E3340] px-2 py-1.5 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-[#FF9F1C] shrink-0" aria-hidden="true" />
            <span className="truncate">Asystent: {state.defaultAssistantEnabled ? 'Aktywny' : 'Wył.'}</span>
          </div>
        </div>

        {zone === 'hardware' && (
          <div
            className={`rounded-xl bg-[#1E2129] border border-[#2E3340] p-2.5 space-y-2 ${
              spotlightPtt ? 'spotlight-ring' : ''
            }`}
          >
            <p className="font-bold text-[11px] flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
              <span>Symuluj aktywne wyjście audio (ADR-0007)</span>
            </p>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'car_hfp', label: '1. Auto HFP' },
                  { id: 'bt_headset', label: '2. Słuchawka' },
                  { id: 'phone_speaker', label: '3. Telefon' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onChangeAudioRoute(r.id)}
                  className={`py-1.5 px-1 rounded-lg border text-[10px] font-semibold cursor-pointer ${
                    state.audioRoute === r.id
                      ? 'bg-[#FF9F1C]/18 border-[#FF9F1C]/55 text-[#FDE68A]'
                      : 'bg-[#13151A] border-[#2E3340] text-[#94A3B8]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-[#94A3B8] leading-snug">
              W aucie radio FM wycisza się tylko na czas zdania (360 ms wybudzenia), a nagrywa czysty mikrofon telefonu.
            </p>
          </div>
        )}

        {zone === 'triggers' && (
          <div className="rounded-xl bg-[#1E2129] border border-[#2E3340] p-2.5 space-y-2">
            <p className="font-bold text-[11px]">3 prawdziwe dzwonki z APK (kliknij, aby odsłuchać)</p>
            {[
              { label: '1. Alarm pilny (Termin / koniec Przerwy)', url: '/audio/system/meister_alarm.mp3' },
              { label: '2. Wyprzedzenie Terminu (przed godziną)', url: '/audio/system/meister_advance.wav' },
              { label: '3. Meldunek dnia (#auto / #dom / #firma)', url: '/audio/system/meister_daily.wav' },
            ].map((s) => (
              <button
                key={s.url}
                type="button"
                onClick={() => onPlaySystemSound(s.url, s.label)}
                className="w-full text-left rounded-lg bg-[#13151A] border border-[#2E3340] hover:border-[#FF9F1C]/55 px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="truncate">{s.label}</span>
                <Volume2 className="w-3.5 h-3.5 text-[#FF9F1C] shrink-0" aria-hidden="true" />
              </button>
            ))}
            <p className="text-[10px] font-mono text-[#94A3B8]">
              Okno ciszy: {state.quietHoursStart}–{state.quietHoursEnd} + niedziela (zero cronów).
            </p>
          </div>
        )}

        {zone === 'places' && (
          <div className={`space-y-2 ${spotlightPlaces ? 'spotlight-ring rounded-xl p-0.5' : ''}`}>
            {state.savedPlaces.map((place) => (
              <div
                key={place.id}
                className="rounded-xl bg-[#1E2129] border border-[#2E3340] p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
                    <span>{place.label}</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#FF9F1C]">{place.tag}</span>
                </div>
                <p className="text-[10px] text-[#94A3B8]">{place.wifiHint}</p>
                <div className="flex items-center gap-1">
                  {([50, 80, 120] as const).map((rad) => (
                    <button
                      key={rad}
                      type="button"
                      onClick={() => onChangePlaceRadius(place.id, rad)}
                      className={`px-2 py-0.5 rounded-md border text-[10px] font-mono cursor-pointer ${
                        place.radiusM === rad
                          ? 'wp-brand-gradient border-transparent font-bold'
                          : 'bg-[#13151A] border-[#2E3340] text-[#94A3B8]'
                      }`}
                    >
                      {rad} m
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="rounded-xl bg-[#1E2129] border border-[#2E3340] p-2.5 space-y-1.5">
              <p className="font-bold text-[11px]">
                Pamięć ({state.memories.length}/25 slotów)
              </p>
              {state.memories.length === 0 ? (
                <p className="text-[10px] text-[#94A3B8]">
                  Pamięć jest pusta — uruchom scenkę 09 (Slang / DE), żeby zobaczyć jak powstaje 1-slotowy Słownik slangu.
                </p>
              ) : (
                state.memories.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-lg px-2 py-1.5 text-[10px] border ${
                      m.pinned
                        ? 'bg-[#FF9F1C]/12 border-[#FF9F1C]/45 text-[#FDE68A]'
                        : 'bg-[#13151A] border-[#2E3340] text-[#94A3B8]'
                    }`}
                  >
                    {m.pinned ? '📌 ' : ''}
                    {m.content}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {zone === 'account' && (
          <div className="rounded-xl bg-[#1E2129] border border-[#2E3340] p-2.5 space-y-1.5 text-[11px]">
            <p className="font-bold text-[#FDE68A]">Zamknięta Beta (5 testerów)</p>
            <p className="text-[#94A3B8]">
              Dostęp wyłącznie po akceptacji konta Google w Panelu Właściciela (bezpiecznik 100 rozmów/dzień).
            </p>
            <p className="font-mono text-[10px] text-[#94A3B8]">
              Klucz PTT / ESP32: POST /api/agent (mptt_…)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
