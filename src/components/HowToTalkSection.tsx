import { useState } from 'react';
import { Mic, MicOff, Play, MessageSquareText } from 'lucide-react';
import { TALK_CATEGORIES, TALK_EXAMPLES } from '../data/guideAndExamplesData';

interface HowToTalkSectionProps {
  onRunScenarioById: (scenarioId: string) => void;
}

export function HowToTalkSection({ onRunScenarioById }: HowToTalkSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<(typeof TALK_CATEGORIES)[number]>('Wszystkie');

  const filtered =
    selectedCategory === 'Wszystkie'
      ? TALK_EXAMPLES
      : TALK_EXAMPLES.filter((ex) => ex.category === selectedCategory);

  return (
    <section
      id="rozmowy"
      className="mx-auto max-w-[1220px] px-4 sm:px-6 py-14 sm:py-20 border-t border-[#2E3340]/70 scroll-mt-16 space-y-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FF9F1C] inline-flex items-center gap-1.5">
            <MessageSquareText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Zero sztywnych komend</span>
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#F8FAFC]">
            Jak z nim rozmawiać po ludzku
          </h2>
          <p className="text-sm text-[#94A3B8]">
            Mówisz własnymi słowami i slangiem z budowy. Meister wie, czy ma tylko zapisać sprawę i zamilknąć, czy otworzyć mikrofon po pytaniu.
          </p>
        </div>

        {/* Contrast pill: normal app vs Meister */}
        <div className="rounded-2xl bg-[#1E2129] border border-[#2E3340] px-4 py-3 text-xs space-y-1 shrink-0">
          <p className="text-[#94A3B8]">
            Zwykła apka: <span className="line-through">odblokuj → szukaj → 5 klików</span>
          </p>
          <p className="text-[#FDE68A] font-bold">
            Meister: 1 klik w kieszeni → zdanie → zapisane (&lt; 2 s)
          </p>
        </div>
      </div>

      {/* Scrollable single-row accessible tablist */}
      <div
        role="tablist"
        aria-label="Kategorie przykładów rozmów"
        className="flex gap-2 overflow-x-auto studio-scroll pb-1"
      >
        {TALK_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={(e) => {
                setSelectedCategory(cat);
                e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
              }}
              className={`amber-underline-tab shrink-0 min-h-[38px] px-3.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                active
                  ? 'bg-[#FF9F1C]/18 border-[#FF9F1C]/60 text-[#FDE68A]'
                  : 'bg-[#1E2129] border-[#2E3340] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((ex) => (
          <div
            key={ex.id}
            className="rounded-2xl bg-[#1E2129] border border-[#2E3340] p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                <span className="text-[#94A3B8]">{ex.category}</span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border ${
                    ex.listenAfter
                      ? 'bg-[#FF9F1C]/15 border-[#FF9F1C]/45 text-[#FDE68A]'
                      : 'bg-[#13151A] border-[#2E3340] text-[#94A3B8]'
                  }`}
                >
                  {ex.listenAfter ? (
                    <>
                      <Mic className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>Auto-nasłuch ON</span>
                    </>
                  ) : (
                    <>
                      <MicOff className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>Cisza po zapisie</span>
                    </>
                  )}
                </span>
              </div>
              <p className="font-semibold text-sm text-[#F8FAFC] leading-snug">{ex.phrase}</p>
              <p className="text-xs text-[#94A3B8] leading-relaxed">{ex.outcome}</p>
            </div>

            {ex.scenarioId && (
              <button
                type="button"
                onClick={() => onRunScenarioById(ex.scenarioId!)}
                className="self-start inline-flex items-center gap-1.5 text-xs font-bold text-[#FF9F1C] hover:text-[#FDE68A] cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Uruchom w telefonie</span>
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
