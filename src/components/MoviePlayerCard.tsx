import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Film,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
} from 'lucide-react';
import type { DemoScenario, MoviePhase, ScenarioInspectTarget } from '../types/showcase';
import type { MovieMode } from '../hooks/usePhoneSimulator';

interface MoviePlayerCardProps {
  scenarios: DemoScenario[];
  movieMode: MovieMode;
  moviePhase: MoviePhase;
  activeScenarioIndex: number;
  activeScenario: DemoScenario | null;
  completedSceneIds: string[];
  isPaused: boolean;
  soundMuted: boolean;
  onStartAutoFilm: () => void;
  onSelectScene: (scenario: DemoScenario) => void;
  onTogglePause: () => void;
  onNextScene: () => void;
  onInspectResult: (target: ScenarioInspectTarget) => void;
}

export function MoviePlayerCard({
  scenarios,
  movieMode,
  moviePhase,
  activeScenarioIndex,
  activeScenario,
  completedSceneIds,
  isPaused,
  soundMuted,
  onStartAutoFilm,
  onSelectScene,
  onTogglePause,
  onNextScene,
  onInspectResult,
}: MoviePlayerCardProps) {
  const isIdle = moviePhase === 'idle';
  const isFinished = moviePhase === 'film_finished';
  const isActive = !isIdle && !isFinished && activeScenario !== null;
  const showMeisterBubble =
    moviePhase === 'meister_thinking' ||
    moviePhase === 'meister_speaking' ||
    moviePhase === 'scene_done';
  const showResultCard = moviePhase === 'scene_done';

  return (
    <div className="rounded-3xl bg-[#1E2129] border border-[#2E3340] p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] space-y-5">
      {/* STATE 1: Ready to watch */}
      {isIdle && (
        <div className="space-y-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FF9F1C]/15 border border-[#FF9F1C]/40 text-[11px] font-bold text-[#FDE68A]">
              <Film className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
              <span>Pokaz 1 minuta · prawdziwy głos</span>
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#F8FAFC] leading-snug">
              Posłuchaj jednego dnia na budowie z Meistrem
            </h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Kliknij przycisk poniżej i po prostu oglądaj. Usłyszysz 6 krótkich rozmów (fachowiec + Meister) i zobaczysz, jak czysty telefon obok sam się wypełnia.
            </p>
          </div>

          <button
            type="button"
            onClick={onStartAutoFilm}
            className="w-full min-h-[60px] px-6 rounded-2xl wp-brand-gradient text-base sm:text-lg font-extrabold inline-flex items-center justify-center gap-2.5 shadow-[0_14px_34px_rgba(255,159,28,0.34)] hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current shrink-0" aria-hidden="true" />
            <span>Zobacz jak to działa</span>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8] pt-1">
            <span className="inline-flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
              <span>
                {soundMuted
                  ? 'Dźwięk wyciszony — zobaczysz napisy na żywo'
                  : 'Włącz dźwięk w telefonie, żeby usłyszeć rozmowę'}
              </span>
            </span>
          </div>

          {/* Subtle clickable 6-scene preview strip */}
          <div className="pt-2 border-t border-[#2E3340]/80">
            <p className="text-[11px] font-semibold text-[#94A3B8] mb-2">
              Co zobaczysz w tym pokazie (możesz też kliknąć wybraną scenkę):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {scenarios.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => onSelectScene(sc)}
                  className="min-h-[34px] px-2.5 rounded-xl bg-[#13151A] border border-[#2E3340] hover:border-[#FF9F1C]/60 text-xs font-semibold text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span aria-hidden="true">{sc.icon}</span>
                  <span>{sc.shortTitle}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STATE 2: Playing a scene or full Auto-Film */}
      {isActive && activeScenario && (
        <div className="space-y-4">
          {/* Header + Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xl" aria-hidden="true">
                {activeScenario.icon}
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FF9F1C]">
                  {movieMode === 'auto_film'
                    ? `Film · Scena ${activeScenarioIndex + 1} z ${scenarios.length}`
                    : `Scenka ${activeScenarioIndex + 1} z ${scenarios.length}`}
                </p>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#F8FAFC] truncate">
                  {activeScenario.shortTitle}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {moviePhase !== 'scene_done' && (
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="min-h-[38px] px-3 rounded-xl bg-[#252932] border border-[#2E3340] hover:border-[#FF9F1C]/60 text-xs font-bold text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isPaused ? (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#FF9F1C] fill-current" aria-hidden="true" />
                      <span>Wznów</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
                      <span>Pauza</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onNextScene}
                className="min-h-[38px] px-3 rounded-xl bg-[#252932] border border-[#2E3340] hover:border-[#FF9F1C]/60 text-xs font-bold text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Następna</span>
                <SkipForward className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 6-step clickable progress bar */}
          <div
            role="tablist"
            aria-label="Sceny pokazu"
            className="grid grid-cols-6 gap-1.5"
          >
            {scenarios.map((sc, idx) => {
              const current = idx === activeScenarioIndex;
              const done = completedSceneIds.includes(sc.id);
              return (
                <button
                  key={sc.id}
                  type="button"
                  role="tab"
                  aria-selected={current}
                  aria-label={`Scena ${idx + 1}: ${sc.shortTitle}`}
                  onClick={() => onSelectScene(sc)}
                  className={`amber-underline-tab min-h-[36px] rounded-xl border text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                    current
                      ? 'bg-[#FF9F1C]/20 border-[#FF9F1C] text-[#FDE68A]'
                      : done
                        ? 'bg-[#252932] border-[#FF9F1C]/40 text-[#F8FAFC]'
                        : 'bg-[#13151A] border-[#2E3340] text-[#94A3B8] hover:border-[#FF9F1C]/45'
                  }`}
                >
                  <span aria-hidden="true">{sc.icon}</span>
                  <span className="hidden sm:inline font-mono text-[11px]">{idx + 1}</span>
                </button>
              );
            })}
          </div>

          {/* Movie Subtitles Box */}
          <div className="space-y-3" aria-live="polite">
            {/* Contractor line */}
            <div
              className={`rounded-2xl border p-4 transition-all ${
                moviePhase === 'human_speaking'
                  ? 'bg-[#252932] border-[#FF9F1C] shadow-[0_0_0_1px_rgba(255,159,28,0.28)]'
                  : 'bg-[#13151A]/85 border-[#2E3340] opacity-85'
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5 flex items-center justify-between">
                <span>👷 Ty mówisz:</span>
                {moviePhase === 'human_speaking' && !isPaused && (
                  <span className="text-[#FF9F1C] font-mono text-[10.5px]">● mówi teraz</span>
                )}
              </p>
              <p className="text-base sm:text-[17px] font-medium text-[#F8FAFC] leading-relaxed">
                „{activeScenario.humanText}”
              </p>
            </div>

            {/* Meister line */}
            {showMeisterBubble && (
              <div
                className={`rounded-2xl border p-4 transition-all ${
                  moviePhase === 'meister_speaking'
                    ? 'bg-[#FF9F1C]/12 border-[#FF9F1C] shadow-[0_0_0_1px_rgba(255,159,28,0.3)]'
                    : 'bg-[#13151A] border-[#FF9F1C]/35'
                }`}
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#FF9F1C] mb-1.5 flex items-center justify-between">
                  <span>🧢 Meister odpowiada:</span>
                  {moviePhase === 'meister_thinking' && (
                    <span className="font-mono text-[10.5px] text-[#FDE68A]">zapisuje...</span>
                  )}
                  {moviePhase === 'meister_speaking' && !isPaused && (
                    <span className="font-mono text-[10.5px] text-[#FDE68A]">● odpowiada</span>
                  )}
                </p>
                {moviePhase === 'meister_thinking' ? (
                  <p className="text-sm text-[#94A3B8] italic">
                    Układa dane w telefonie...
                  </p>
                ) : (
                  <p className="text-base sm:text-[17px] font-semibold text-[#F8FAFC] leading-relaxed">
                    „{activeScenario.meisterText}”
                  </p>
                )}
              </div>
            )}

            {/* Result confirmation box */}
            {showResultCard && (
              <div className="rounded-2xl bg-[#13151A] border border-[#FF9F1C]/50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2 text-xs sm:text-[13px] text-[#FDE68A]">
                  <CheckCircle2 className="w-4 h-4 text-[#FF9F1C] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong className="text-[#F8FAFC]">Zapisane w telefonie:</strong>{' '}
                    {activeScenario.resultSummaryPl}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onInspectResult(activeScenario.inspectTarget)}
                  className="min-h-[36px] px-3 rounded-xl bg-[#252932] border border-[#FF9F1C]/55 hover:bg-[#FF9F1C]/15 text-xs font-bold text-[#FDE68A] inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <span>{activeScenario.inspectTarget.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* When playing a single scene, offer full movie button underneath */}
          {movieMode === 'single_scene' && moviePhase === 'scene_done' && (
            <div className="pt-2 border-t border-[#2E3340]/80 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onStartAutoFilm}
                className="min-h-[42px] px-4 rounded-xl wp-brand-gradient text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Obejrzyj cały film (6 scen po kolei)</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectScene(activeScenario)}
                className="min-h-[42px] px-3.5 rounded-xl bg-[#13151A] border border-[#2E3340] hover:border-[#FF9F1C]/55 text-xs font-bold text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
                <span>Powtórz tę scenkę</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* STATE 3: Full 6-scene film finished */}
      {isFinished && (
        <div className="space-y-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FF9F1C]/18 border border-[#FF9F1C]/50 text-[11px] font-bold text-[#FDE68A]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
              <span>Pokaz zakończony · 6 z 6 scen</span>
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#F8FAFC]">
              Tak wygląda cały dzień z Meistrem — bez wyjmowania telefonu
            </h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Wszystkie zakupy, obmiary, stoper, budzik i notatki trafiły właśnie do telefonu obok. Możesz przeklikać zakładki w telefonie albo zapisać się na prawdziwą aplikację z AI.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <a
              href="#beta-pobierz"
              className="flex-1 min-h-[52px] px-5 rounded-2xl wp-brand-gradient text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
            >
              <span>Zapisz się do testów Beta</span>
              <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onStartAutoFilm}
              className="min-h-[52px] px-4 rounded-2xl bg-[#13151A] border border-[#2E3340] hover:border-[#FF9F1C]/60 text-sm font-bold text-[#F8FAFC] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#FF9F1C]" aria-hidden="true" />
              <span>Obejrzyj jeszcze raz</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
