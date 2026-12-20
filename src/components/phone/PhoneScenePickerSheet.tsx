import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Play, X } from 'lucide-react';
import type { DemoScenario } from '../../types/showcase';

interface PhoneScenePickerSheetProps {
  open: boolean;
  scenarios: DemoScenario[];
  activeScenarioId: string | null;
  onClose: () => void;
  onSelectScenario: (scenario: DemoScenario) => void;
}

/**
 * Honest zero-API bottom sheet inside the phone simulator: lets visitors tap any
 * of the 9 pre-built field scenarios without pretending the browser has live AI.
 */
export function PhoneScenePickerSheet({
  open,
  scenarios,
  activeScenarioId,
  onClose,
  onSelectScenario,
}: PhoneScenePickerSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <motion.button
            type="button"
            aria-label="Zamknij wybór scenki"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-[2px] cursor-pointer"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Wybierz scenkę głosową"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[82%] flex flex-col rounded-t-3xl bg-[#1E2129] border-t-2 border-x border-[#FF9F1C]/50 shadow-[0_-18px_40px_rgba(0,0,0,0.8)] overflow-hidden"
          >
            <div className="px-3.5 pt-3 pb-2.5 border-b border-[#2E3340] flex items-center justify-between gap-2 shrink-0">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF9F1C]">
                  Scenki pokazowe ({scenarios.length})
                </p>
                <p className="text-[10.5px] text-[#94A3B8]">
                  Kliknij przykład, żeby zobaczyć jak Meister układa go w aplikacji.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Zamknij listę scenek"
                className="p-1.5 rounded-lg bg-[#252932] border border-[#2E3340] text-[#F8FAFC] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto studio-scroll p-3 space-y-1.5">
              {scenarios.map((sc) => {
                const active = sc.id === activeScenarioId;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectScenario(sc);
                    }}
                    className={`w-full text-left rounded-xl border px-3 py-2 flex items-start justify-between gap-2.5 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#FF9F1C]/16 border-[#FF9F1C]'
                        : 'bg-[#13151A] border-[#2E3340] hover:border-[#FF9F1C]/55'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[11.5px] font-bold text-[#F8FAFC] flex items-center gap-1.5">
                        <span className="font-mono text-[10px] text-[#FF9F1C]">{sc.number}</span>
                        <span className="truncate">{sc.title}</span>
                      </p>
                      <p className="text-[10px] text-[#94A3B8] line-clamp-2 mt-0.5 leading-snug">
                        „{sc.userUtterance}”
                      </p>
                    </div>
                    <Play className="w-3.5 h-3.5 text-[#FF9F1C] shrink-0 mt-1" aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <div className="px-3.5 py-2.5 border-t border-[#2E3340] bg-[#0E1014] shrink-0">
              <a
                href="#beta-pobierz"
                onClick={onClose}
                className="w-full min-h-[38px] px-3 rounded-xl wp-brand-gradient text-[11px] font-bold inline-flex items-center justify-center gap-1.5"
              >
                <span>Chcesz mówić własnym głosem do AI? Zapisz się na Betę</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
