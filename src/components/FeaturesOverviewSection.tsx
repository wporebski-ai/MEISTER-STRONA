import { Play, Layers } from 'lucide-react';
import { FEATURE_MODULES } from '../data/guideAndExamplesData';

interface FeaturesOverviewSectionProps {
  onRunScenarioById: (scenarioId: string) => void;
}

export function FeaturesOverviewSection({
  onRunScenarioById,
}: FeaturesOverviewSectionProps) {
  return (
    <section
      id="funkcje"
      className="mx-auto max-w-[1220px] px-4 sm:px-6 py-14 sm:py-20 border-t border-[#2E3340]/70 scroll-mt-16 space-y-8"
    >
      <div className="max-w-2xl space-y-2">
        <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FF9F1C] inline-flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Komplet możliwości Meistra</span>
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#F8FAFC]">
          Wszystkie 9 funkcji po ludzku (łącznie z SOP)
        </h2>
        <p className="text-sm text-[#94A3B8]">
          Bez korporacyjnego żargonu — zobacz co trafia do jakiej szuflady i jednym kliknięciem odtwórz scenkę na telefonie wyżej.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURE_MODULES.map((feat) => {
          const isSop = feat.id === 'feat-sop';
          return (
            <article
              key={feat.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-3.5 ${
                isSop
                  ? 'bg-[#252932] border-[#FF9F1C]/65 shadow-[0_12px_28px_rgba(255,159,28,0.12)]'
                  : 'bg-[#1E2129] border-[#2E3340]'
              }`}
            >
              <div className="space-y-2">
                <span className="inline-block font-mono text-[10.5px] font-bold px-2 py-0.5 rounded-md bg-[#13151A] border border-[#FF9F1C]/35 text-[#FF9F1C]">
                  {feat.badge}
                </span>
                <h3 className="font-display text-base font-bold text-[#F8FAFC] leading-snug">
                  {feat.title}
                </h3>
                <p className="text-xs text-[#F8FAFC]/90 leading-relaxed">{feat.plainSummary}</p>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{feat.howYouUseIt}</p>
              </div>

              <button
                type="button"
                onClick={() => onRunScenarioById(feat.scenarioId)}
                className="self-start inline-flex items-center gap-1.5 text-xs font-bold text-[#FF9F1C] hover:text-[#FDE68A] cursor-pointer pt-1"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Odtwórz w telefonie ↑</span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
