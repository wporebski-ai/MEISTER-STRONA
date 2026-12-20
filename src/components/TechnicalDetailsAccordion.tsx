import { ChevronDown, Cpu, Headphones, Radio, Smartphone, Volume2, Wrench } from 'lucide-react';
import {
  APK_SYSTEM_SOUNDS,
  HARDWARE_VARIANTS,
  TECH_SPECS_ITEMS,
} from '../data/guideAndExamplesData';

interface TechnicalDetailsAccordionProps {
  onPlaySystemSound: (url: string, label: string) => void;
  systemSoundActive: boolean;
}

const HARDWARE_ICONS = [Smartphone, Headphones, Radio, Cpu] as const;

/**
 * Collapsed technical section ("Szczegóły techniczne dla fachowców ▾") keeping all
 * advanced specs (Auto HFP, Zello BLE PTT, 4 hardware tiers, SOP, GPS, PL/DE, JSON v1.0,
 * and playable real APK system sounds) cleanly tucked away from first-time visitors.
 */
export function TechnicalDetailsAccordion({
  onPlaySystemSound,
  systemSoundActive,
}: TechnicalDetailsAccordionProps) {
  return (
    <section
      id="szczegoly-techniczne"
      className="mx-auto max-w-[1140px] px-4 sm:px-6 pb-16 pt-4"
    >
      <details className="group rounded-3xl bg-[#1E2129]/85 border border-[#2E3340] overflow-hidden">
        <summary className="list-none cursor-pointer px-6 py-5 flex items-center justify-between gap-4 hover:bg-[#252932]/70 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#13151A] border border-[#2E3340] flex items-center justify-center shrink-0">
              <Wrench className="w-4 h-4 text-[#FF9F1C]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-display font-bold text-base sm:text-lg text-[#F8FAFC]">
                Szczegóły techniczne dla fachowców
              </p>
              <p className="text-xs text-[#94A3B8] truncate">
                Sprzęt (Bluetooth auta, Zello BLE, słuchawki), procedury SOP, GPS, PL/DE, JSON i dźwięki z APK
              </p>
            </div>
          </div>
          <ChevronDown
            className="w-5 h-5 text-[#FF9F1C] shrink-0 transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div className="px-6 pb-6 pt-2 border-t border-[#2E3340]/80 space-y-8">
          {/* 4 Hardware Tiers */}
          <div className="space-y-3 pt-4">
            <h3 className="font-display text-lg font-extrabold text-[#F8FAFC]">
              Z jakim sprzętem działa Meister (4 warianty)
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {HARDWARE_VARIANTS.map((hw, idx) => {
                const Icon = HARDWARE_ICONS[idx] ?? Smartphone;
                const badgeClass =
                  hw.status === 'Działa dziś'
                    ? 'bg-[#FF9F1C]/18 border-[#FF9F1C]/45 text-[#FDE68A]'
                    : hw.status === 'Gotowe w kodzie'
                      ? 'bg-sky-500/15 border-sky-400/40 text-sky-200'
                      : 'bg-[#252932] border-[#2E3340] text-[#94A3B8]';

                return (
                  <article
                    key={hw.id}
                    className="rounded-2xl bg-[#13151A] border border-[#2E3340] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="w-8 h-8 rounded-lg bg-[#1E2129] border border-[#2E3340] flex items-center justify-center">
                          <Icon className="w-4 h-4 text-[#FF9F1C]" aria-hidden="true" />
                        </span>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${badgeClass}`}>
                          {hw.status}
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-sm text-[#F8FAFC] leading-snug">
                        {hw.name}
                      </h4>
                      <p className="text-xs text-[#94A3B8] leading-relaxed">{hw.bestFor}</p>
                    </div>
                    <div className="space-y-1.5 pt-2 border-t border-[#2E3340]/70 text-[11px]">
                      <p className="font-mono text-[#FDE68A]">{hw.examples}</p>
                      <p className="text-[#94A3B8] leading-snug">{hw.howItWorks}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* 5 Deep-dive specs */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-extrabold text-[#F8FAFC]">
              Jak to jest spięte pod maską
            </h3>
            <div className="grid md:grid-cols-2 gap-3">
              {TECH_SPECS_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#13151A] border border-[#2E3340] p-4 space-y-1.5"
                >
                  <h4 className="font-display font-bold text-sm text-[#FDE68A]">{item.title}</h4>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">{item.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Playable real APK system sounds */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-extrabold text-[#F8FAFC]">
                Prawdziwe dźwięki systemowe z aplikacji Android
              </h3>
              {systemSoundActive && (
                <span className="text-xs font-mono text-[#FF9F1C]">Odtwarzanie dźwięku...</span>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {APK_SYSTEM_SOUNDS.map((snd) => (
                <button
                  key={snd.id}
                  type="button"
                  onClick={() => onPlaySystemSound(snd.url, snd.label)}
                  className="min-h-[44px] text-left rounded-xl bg-[#13151A] border border-[#2E3340] hover:border-[#FF9F1C]/60 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs font-semibold text-[#F8FAFC] cursor-pointer transition-colors"
                >
                  <span>{snd.label}</span>
                  <Volume2 className="w-4 h-4 text-[#FF9F1C] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </details>
    </section>
  );
}
