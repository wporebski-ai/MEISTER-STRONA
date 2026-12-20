import { ArrowUpRight, Compass } from 'lucide-react';
import { GUIDED_TOUR_STEPS } from '../data/guideAndExamplesData';
import type { PhoneSpotlightTarget } from '../types/showcase';

interface GuidedTourSectionProps {
  activeSpotlightId: string | null;
  onFocusSpotlight: (spotlight: PhoneSpotlightTarget) => void;
}

export function GuidedTourSection({
  activeSpotlightId,
  onFocusSpotlight,
}: GuidedTourSectionProps) {
  return (
    <section
      id="przewodnik"
      className="mx-auto max-w-[1220px] px-4 sm:px-6 py-14 sm:py-20 border-t border-[#2E3340]/70 scroll-mt-16"
    >
      <div className="max-w-2xl space-y-2 mb-8">
        <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FF9F1C] inline-flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Przewodnik krok po kroku</span>
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#F8FAFC]">
          Od instalacji do jazdy z wolnymi rękami w 6 krokach
        </h2>
        <p className="text-sm text-[#94A3B8]">
          Kliknij dowolny krok poniżej — strona przewinie do telefonu obok, przełączy właściwą zakładkę i podświetli strzałką dokładnie to miejsce.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {GUIDED_TOUR_STEPS.map((step) => {
          const isActive = activeSpotlightId === step.spotlight.id;
          return (
            <article
              key={step.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                isActive
                  ? 'bg-[#252932] border-[#FF9F1C]'
                  : 'bg-[#1E2129] border-[#2E3340] hover:border-[#FF9F1C]/45'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-[#FF9F1C]/15 border border-[#FF9F1C]/40 text-[#FF9F1C]">
                    Krok {step.stepNumber}
                  </span>
                  <span aria-hidden="true" className="text-[#FF9F1C]/60 font-mono text-xs">
                    →
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#F8FAFC] leading-snug">
                  {step.title}
                </h3>
                <p className="text-xs font-semibold text-[#FDE68A]/90">{step.summary}</p>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{step.details}</p>
              </div>

              <button
                type="button"
                onClick={() => onFocusSpotlight(step.spotlight)}
                className="w-full min-h-[40px] px-3 rounded-xl bg-[#13151A] border border-[#2E3340] hover:border-[#FF9F1C] text-xs font-bold text-[#F8FAFC] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>{step.buttonLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
