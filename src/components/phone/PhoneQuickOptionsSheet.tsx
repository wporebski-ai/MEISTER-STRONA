import { AnimatePresence, motion } from 'motion/react';
import {
  Headphones,
  Languages,
  Mic,
  MicOff,
  Sliders,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { MicSourceMode, VoiceLanguage } from '../../types/showcase';

interface PhoneQuickOptionsSheetProps {
  open: boolean;
  onClose: () => void;
  autoListen: boolean;
  onToggleAutoListen: () => void;
  voiceLanguage: VoiceLanguage;
  onToggleLanguage: () => void;
  micSource: MicSourceMode;
  onToggleMicSource: () => void;
  soundMuted: boolean;
  onToggleMute: () => void;
  ttsSpeed: number;
  onChangeSpeed: (speed: number) => void;
  onOpenSettings: () => void;
}

export function PhoneQuickOptionsSheet({
  open,
  onClose,
  autoListen,
  onToggleAutoListen,
  voiceLanguage,
  onToggleLanguage,
  micSource,
  onToggleMicSource,
  soundMuted,
  onToggleMute,
  ttsSpeed,
  onChangeSpeed,
  onOpenSettings,
}: PhoneQuickOptionsSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <motion.button
            type="button"
            aria-label="Zamknij szybkie opcje"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-[2px] cursor-pointer"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Szybkie opcje rozmowy"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 rounded-t-3xl bg-[#1E2129] border-t-2 border-x border-[#FF9F1C]/45 px-3.5 pt-3 pb-4 space-y-2.5 text-xs text-[#F8FAFC] shadow-[0_-18px_40px_rgba(0,0,0,0.8)]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-1 rounded-full bg-[#2E3340]" aria-hidden="true" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF9F1C]">
                  Szybkie opcje
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-lg bg-[#252932] border border-[#2E3340] text-[11px] cursor-pointer"
              >
                <span>Gotowe</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                aria-pressed={autoListen}
                onClick={onToggleAutoListen}
                className={`min-h-[58px] rounded-xl border p-2 text-left flex flex-col justify-between cursor-pointer ${
                  autoListen
                    ? 'bg-[#FF9F1C]/16 border-[#FF9F1C]/50 text-[#F8FAFC]'
                    : 'bg-[#252932] border-[#2E3340] text-[#94A3B8]'
                }`}
              >
                <span className="inline-flex items-center gap-1 font-bold text-[10px]">
                  {autoListen ? (
                    <Mic className="w-3 h-3 text-[#FF9F1C]" aria-hidden="true" />
                  ) : (
                    <MicOff className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>Nasłuch</span>
                </span>
                <span className="text-[10px] truncate">{autoListen ? 'Po pytaniu' : 'Ręczny'}</span>
              </button>

              <button
                type="button"
                aria-pressed={voiceLanguage === 'de'}
                onClick={onToggleLanguage}
                className={`min-h-[58px] rounded-xl border p-2 text-left flex flex-col justify-between cursor-pointer ${
                  voiceLanguage === 'de'
                    ? 'bg-[#F97316]/18 border-[#F97316]/60 text-[#F8FAFC]'
                    : 'bg-[#252932] border-[#2E3340] text-[#F8FAFC]'
                }`}
              >
                <span className="inline-flex items-center gap-1 font-bold text-[10px]">
                  <Languages className="w-3 h-3 text-[#F97316]" aria-hidden="true" />
                  <span>Język</span>
                </span>
                <span className="text-[10px] truncate">
                  {voiceLanguage === 'de' ? 'Deutsch' : 'Polski'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleMicSource}
                className="min-h-[58px] rounded-xl border bg-[#252932] border-[#2E3340] hover:border-[#FF9F1C]/50 p-2 text-left flex flex-col justify-between text-[#F8FAFC] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1 font-bold text-[10px]">
                  {micSource === 'phone' ? (
                    <Smartphone className="w-3 h-3 text-[#F97316]" aria-hidden="true" />
                  ) : (
                    <Headphones className="w-3 h-3 text-[#FF9F1C]" aria-hidden="true" />
                  )}
                  <span>Mikrofon</span>
                </span>
                <span className="text-[10px] truncate">
                  {micSource === 'phone' ? 'Telefon' : 'Słuchawka'}
                </span>
              </button>
            </div>

            <div className="rounded-xl bg-[#13151A] border border-[#2E3340] p-2.5 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <label htmlFor="sim-speed-range" className="text-[#94A3B8]">
                  Tempo głosu
                </label>
                <span className="font-mono font-bold text-[#FF9F1C]">{ttsSpeed.toFixed(2)}×</span>
              </div>
              <input
                id="sim-speed-range"
                type="range"
                min={0.85}
                max={1.25}
                step={0.05}
                value={ttsSpeed}
                onChange={(e) => onChangeSpeed(Number(e.target.value))}
                className="w-full meister-branded-control cursor-pointer"
              />
            </div>

            <button
              type="button"
              aria-pressed={soundMuted}
              onClick={onToggleMute}
              className="w-full min-h-[36px] px-3 rounded-xl bg-[#252932] border border-[#2E3340] flex items-center justify-between text-[11px] font-semibold cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                {soundMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-300" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
                )}
                <span>Dźwięki symulatora i dzwonki</span>
              </span>
              <span className={soundMuted ? 'text-rose-300' : 'text-[#FDE68A]'}>
                {soundMuted ? 'Wyciszone' : 'Włączone'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="w-full min-h-[38px] px-3 rounded-xl bg-[#252932] border border-[#FF9F1C]/45 flex items-center justify-between text-[11px] font-bold text-[#F8FAFC] cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <Sliders className="w-3.5 h-3.5 text-[#FF9F1C] shrink-0" aria-hidden="true" />
                <span className="truncate">Wszystkie ustawienia (Gotowość 5/5, PTT)</span>
              </span>
              <span className="text-[#FF9F1C]">→</span>
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
