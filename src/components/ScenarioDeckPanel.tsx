import { useRef } from 'react';
import {
  ArrowRight,
  AudioLines,
  Play,
  Radio,
  Sparkles,
  Upload,
  Volume2,
} from 'lucide-react';
import type { DemoScenario, ScenarioInspectTarget } from '../types/showcase';

interface ScenarioDeckPanelProps {
  scenarios: DemoScenario[];
  activeScenarioId: string | null;
  isBusy: boolean;
  lastScenarioNote: string | null;
  lastScenarioInspect: ScenarioInspectTarget | null | undefined;
  uploadedVoiceName: string | null;
  onRunScenario: (scenario: DemoScenario) => void;
  onInspectResult: (target: ScenarioInspectTarget) => void;
  onPttGesture: (gesture: 'single' | 'hold' | 'double') => void;
  onUploadAudioSample: (file: File) => void;
  onReplayUploadedSample: () => void;
}

export function ScenarioDeckPanel({
  scenarios,
  activeScenarioId,
  isBusy,
  lastScenarioNote,
  lastScenarioInspect,
  uploadedVoiceName,
  onRunScenario,
  onInspectResult,
  onPttGesture,
  onUploadAudioSample,
  onReplayUploadedSample,
}: ScenarioDeckPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div id="scenariusze" className="space-y-5 scroll-mt-20">
      {/* Live explanation bar after a scenario completes */}
      {lastScenarioNote && (
        <div
          role="status"
          className="rounded-2xl bg-[#FF9F1C]/12 border border-[#FF9F1C]/45 p-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-xs sm:text-sm text-[#FDE68A] flex items-start gap-2 min-w-0 flex-1">
            <Sparkles className="w-4 h-4 text-[#FF9F1C] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{lastScenarioNote}</span>
          </p>
          {lastScenarioInspect && (
            <button
              type="button"
              onClick={() => onInspectResult(lastScenarioInspect)}
              className="min-h-[34px] px-3 rounded-xl wp-brand-gradient text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>{lastScenarioInspect.label}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* 8 One-Click Field Scenarios */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#F8FAFC]">
            8 scenariuszy z trasy (kliknij i sprawdź telefon)
          </h2>
          <span className="text-[11px] font-mono text-[#94A3B8]">
            0 zużycia API · gotowe sloty .mp3
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-2.5">
          {scenarios.map((sc) => {
            const active = activeScenarioId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                disabled={isBusy && !active}
                onClick={() => onRunScenario(sc)}
                className={`group text-left rounded-2xl border p-3.5 transition-all cursor-pointer disabled:opacity-55 ${
                  active
                    ? 'bg-[#252932] border-[#FF9F1C] shadow-[0_12px_30px_rgba(255,159,28,0.16)]'
                    : 'bg-[#1E2129] border-[#2E3340] hover:border-[#FF9F1C]/55 hover:bg-[#252932]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#13151A] text-[#FF9F1C] border border-[#FF9F1C]/30">
                      {sc.number}
                    </span>
                    <span className="text-[10.5px] font-mono text-[#94A3B8] truncate">
                      {sc.badge}
                    </span>
                  </span>
                  <span className="w-6 h-6 rounded-full bg-[#13151A] border border-[#2E3340] group-hover:border-[#FF9F1C] flex items-center justify-center shrink-0">
                    <Play className="w-3 h-3 text-[#FF9F1C] ml-0.5" aria-hidden="true" />
                  </span>
                </div>
                <p className="font-display font-bold text-sm text-[#F8FAFC] leading-snug">
                  {sc.title}
                </p>
                <p className="mt-1 text-[11.5px] text-[#94A3B8] leading-snug line-clamp-2">
                  „{sc.userUtterance}”
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Virtual Zello BLE PTT Button (3 Gestures) */}
      <div className="rounded-2xl bg-[#1E2129] border border-[#2E3340] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm sm:text-base font-bold text-[#F8FAFC] flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#FF9F1C]" aria-hidden="true" />
            <span>Wypróbuj 3 gesty guzika Zello BLE w kieszeni</span>
          </h3>
          <span className="text-[10.5px] font-mono text-[#94A3B8]">Start 0 ms</span>
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onPttGesture('single')}
            className="rounded-xl bg-[#13151A] border border-[#2E3340] hover:border-[#FF9F1C]/60 px-3 py-2.5 text-left cursor-pointer disabled:opacity-50"
          >
            <p className="text-xs font-bold text-[#FF9F1C]">1× krótki klik (&lt;0,35 s)</p>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">Mówisz bez trzymania palca; samo ucina po ciszy.</p>
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onPttGesture('hold')}
            className="rounded-xl bg-[#13151A] border border-[#2E3340] hover:border-[#FF9F1C]/60 px-3 py-2.5 text-left cursor-pointer disabled:opacity-50"
          >
            <p className="text-xs font-bold text-[#FF9F1C]">Przytrzymaj (≥0,35 s)</p>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">Walkie-talkie: nie ucina na pauzach, puszczasz = leci.</p>
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onPttGesture('double')}
            className="rounded-xl bg-[#13151A] border border-[#FF9F1C]/45 hover:border-[#FF9F1C] px-3 py-2.5 text-left cursor-pointer disabled:opacity-50"
          >
            <p className="text-xs font-bold text-[#FDE68A]">2× szybki klik (offline WAV)</p>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">Czyta alarm albo gra prawdziwe „Czysto, brak powiadomień”.</p>
          </button>
        </div>
      </div>

      {/* Zero-API Local Voice Sample Tester (for owner testing ElevenLabs / Fish Audio samples!) */}
      <div className="rounded-2xl bg-[#1E2129] border border-dashed border-[#2E3340] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="text-xs sm:text-sm font-bold text-[#F8FAFC] flex items-center gap-2">
            <AudioLines className="w-4 h-4 text-[#FF9F1C] shrink-0" aria-hidden="true" />
            <span>Testuj własną próbkę głosu na awatarze (.mp3 / .wav)</span>
          </p>
          <p className="text-[11px] text-[#94A3B8]">
            Głosy TTS wstrzymane do wyboru nowego kanału — możesz lokalnie wgrać plik audio i sprawdzić ruch ust oraz bursztynową Linię Stanu (plik zostaje tylko w Twojej przeglądarce).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadAudioSample(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[38px] px-3 rounded-xl bg-[#252932] border border-[#2E3340] hover:border-[#FF9F1C]/60 text-xs font-bold text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
            <span>Wgraj audio</span>
          </button>
          {uploadedVoiceName && (
            <button
              type="button"
              onClick={onReplayUploadedSample}
              className="min-h-[38px] px-3 rounded-xl wp-brand-gradient text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="max-w-[120px] truncate">{uploadedVoiceName}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
