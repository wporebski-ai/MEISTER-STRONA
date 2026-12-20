import { CheckCircle2, Play, Volume2 } from 'lucide-react';
import type { DemoScenario } from '../types/showcase';

interface TryItYourselfSectionProps {
  scenarios: DemoScenario[];
  activeScenarioId: string | null;
  isPlaying: boolean;
  completedSceneIds: string[];
  onPlayScene: (scenario: DemoScenario) => void;
}

/**
 * 6 large, plain-language scene buttons ("Wypróbuj sam") with zero jargon.
 * Tapping any card scrolls smoothly to the phone and plays that 2-voice clip.
 */
export function TryItYourselfSection({
  scenarios,
  activeScenarioId,
  isPlaying,
  completedSceneIds,
  onPlayScene,
}: TryItYourselfSectionProps) {
  return (
    <section
      id="wyprobuj"
      className="mx-auto max-w-[1140px] px-4 sm:px-6 py-12 sm:py-16 border-t border-[#2E3340]/70 scroll-mt-16"
    >
      <div className="max-w-2xl mb-7 space-y-1.5">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#F8FAFC]">
          Wypróbuj sam — wybierz sytuację z budowy
        </h2>
        <p className="text-sm sm:text-base text-[#94A3B8]">
          Kliknij dowolną kartę, żeby posłuchać konkretnej rozmowy i zobaczyć efekt w telefonie.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {scenarios.map((sc) => {
          const isCurrent = activeScenarioId === sc.id;
          const isNowPlaying = isCurrent && isPlaying;
          const isDone = completedSceneIds.includes(sc.id);

          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => onPlayScene(sc)}
              className={`group text-left rounded-2xl border p-4 sm:p-5 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                isCurrent
                  ? 'bg-[#FF9F1C]/14 border-[#FF9F1C] shadow-[0_12px_28px_rgba(255,159,28,0.16)]'
                  : 'bg-[#1E2129] border-[#2E3340] hover:border-[#FF9F1C]/65 hover:bg-[#252932]/85'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  aria-hidden="true"
                  className="w-12 h-12 rounded-2xl bg-[#13151A] border border-[#2E3340] flex items-center justify-center text-2xl shrink-0"
                >
                  {sc.icon}
                </span>
                <div className="min-w-0">
                  <p className="font-display font-extrabold text-base text-[#F8FAFC] truncate">
                    {sc.shortTitle}
                  </p>
                  <p className="text-xs sm:text-[13px] text-[#94A3B8] mt-0.5 leading-snug">
                    {sc.hint}
                  </p>
                </div>
              </div>

              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  isNowPlaying
                    ? 'wp-brand-gradient'
                    : isDone
                      ? 'bg-[#FF9F1C]/18 text-[#FF9F1C]'
                      : 'bg-[#13151A] border border-[#2E3340] text-[#FF9F1C] group-hover:bg-[#FF9F1C] group-hover:text-[#13151A]'
                }`}
                aria-hidden="true"
              >
                {isNowPlaying ? (
                  <Volume2 className="w-4 h-4" />
                ) : isDone ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
