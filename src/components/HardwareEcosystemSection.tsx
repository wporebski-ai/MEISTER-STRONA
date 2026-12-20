import { Box, Car, Headphones, Radio, Smartphone, Volume2 } from 'lucide-react';
import { HARDWARE_VARIANTS } from '../data/guideAndExamplesData';

const ICONS = {
  'hw-phone': Smartphone,
  'hw-headset': Headphones,
  'hw-rsm': Radio,
  'hw-cube': Box,
} as const;

export function HardwareEcosystemSection() {
  return (
    <section
      id="sprzet"
      className="mx-auto max-w-[1220px] px-4 sm:px-6 py-14 sm:py-20 border-t border-[#2E3340]/70 scroll-mt-16 space-y-8"
    >
      <div className="max-w-2xl space-y-2">
        <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FF9F1C] inline-flex items-center gap-1.5">
          <Car className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Ekosystem sprzętowy i router dźwięku</span>
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#F8FAFC]">
          4 warianty pracy w terenie i jedna zasada audio
        </h2>
        <p className="text-sm text-[#94A3B8]">
          Dźwięk nigdy nie skacze losowo między autem, słuchawką i kieszenią — obowiązuje jeden twardy router dla rozmów, dzwonków i meldunków miejsc.
        </p>
      </div>

      {/* Unified Audio Router Diagram (ADR-0007) */}
      <div className="rounded-3xl bg-[#1E2129] border border-[#2E3340] p-5 sm:p-6 space-y-4">
        <div className="grid md:grid-cols-3 gap-3 items-stretch">
          {[
            {
              rank: 'Priorytet 1',
              title: 'AUTO (HFP Radio FM)',
              desc: 'Przejmuje głośniki auta na czas zdania (360 ms wybudzenia), wycisza FM i oddaje radio z powrotem. Mikrofon zostaje czysty na telefonie.',
            },
            {
              rank: 'Priorytet 2',
              title: 'Słuchawka Bluetooth',
              desc: 'Gdy nie jesteś w aucie, wszystko — odpowiedzi i dzwonki alarmów — leci wyłącznie do słuchawki (cisza w kieszeni).',
            },
            {
              rank: 'Priorytet 3',
              title: 'Głośnik telefonu (90%)',
              desc: 'Bez auta i bez słuchawki gra głośno z telefonu, a po wypowiedzi sam wraca do wcześniejszej głośności.',
            },
          ].map((item, idx) => (
            <div
              key={item.rank}
              className={`rounded-2xl p-4 border space-y-1.5 ${
                idx === 0
                  ? 'bg-[#FF9F1C]/12 border-[#FF9F1C]/50'
                  : 'bg-[#13151A] border-[#2E3340]'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="font-bold text-[#FF9F1C]">{item.rank}</span>
                <Volume2 className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
              </div>
              <p className="font-display font-bold text-sm text-[#F8FAFC]">{item.title}</p>
              <p className="text-xs text-[#94A3B8] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-[#FDE68A] font-semibold">
          Zasada mikrofonu: „Najbliżej twarzy wygrywa” — słuchawka z pałąkiem zawsze wygrywa nad kieszenią, a zestaw głośnomówiący auta nigdy nie kradnie mikrofonu.
        </p>
      </div>

      {/* 4 Hardware Tiers */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {HARDWARE_VARIANTS.map((hw) => {
          const Icon = ICONS[hw.id as keyof typeof ICONS] ?? Smartphone;
          return (
            <article
              key={hw.id}
              className="rounded-2xl bg-[#1E2129] border border-[#2E3340] p-4 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="w-9 h-9 rounded-xl bg-[#13151A] border border-[#2E3340] flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[#FF9F1C]" aria-hidden="true" />
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#252932] text-[#FDE68A] border border-[#2E3340]">
                  {hw.status}
                </span>
              </div>
              <div>
                <p className="text-[10px] font-mono text-[#94A3B8]">{hw.tier}</p>
                <h3 className="font-display font-bold text-sm text-[#F8FAFC] mt-0.5 leading-snug">
                  {hw.name}
                </h3>
              </div>
              <p className="text-xs text-[#94A3B8] leading-relaxed">{hw.bestFor}</p>
              <p className="text-[11px] text-[#FDE68A]/85 leading-snug mt-auto pt-2 border-t border-[#2E3340]/70">
                {hw.examples}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
