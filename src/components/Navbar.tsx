import { Download, Volume2, VolumeX } from 'lucide-react';
import { MeisterCapIcon } from './icons/MeisterCapIcon';

interface NavbarProps {
  soundMuted: boolean;
  onToggleMute: () => void;
}

export function Navbar({ soundMuted, onToggleMute }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#13151A]/90 backdrop-blur-md border-b border-[#2E3340]/85">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <a
          href="#start"
          className="inline-flex items-center gap-2.5 text-[#F8FAFC] hover:opacity-90 transition-opacity shrink-0"
        >
          <span className="w-9 h-9 rounded-xl wp-brand-gradient flex items-center justify-center shadow-[0_6px_18px_rgba(255,159,28,0.28)]">
            <MeisterCapIcon className="w-5 h-5 text-[#13151A]" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display font-extrabold text-base tracking-tight">MEISTER</span>
            <span className="text-[10px] font-mono text-[#94A3B8] uppercase tracking-wider">
              Asystent terenowy
            </span>
          </span>
        </a>

        <nav
          aria-label="Nawigacja główna strony"
          className="hidden md:flex items-center gap-5 text-xs font-semibold text-[#94A3B8]"
        >
          <a href="#scenariusze" className="hover:text-[#FF9F1C] transition-colors">
            Symulator
          </a>
          <a href="#funkcje" className="hover:text-[#FF9F1C] transition-colors">
            Funkcje i SOP
          </a>
          <a href="#przewodnik" className="hover:text-[#FF9F1C] transition-colors">
            Pierwszy start
          </a>
          <a href="#sprzet" className="hover:text-[#FF9F1C] transition-colors">
            Sprzęt i Auto
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={soundMuted}
            aria-label={soundMuted ? 'Włącz dźwięki symulatora' : 'Wycisz dźwięki symulatora'}
            className="min-h-[38px] px-2.5 sm:px-3 rounded-xl bg-[#1E2129] border border-[#2E3340] hover:border-[#FF9F1C]/55 text-xs font-semibold text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {soundMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-300" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundMuted ? 'Dźwięk WYŁ' : 'Dźwięk WŁ'}</span>
          </button>

          <a
            href="#beta-pobierz"
            className="min-h-[38px] px-3 sm:px-4 rounded-xl wp-brand-gradient text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-95 transition-opacity"
          >
            <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>APK / Beta</span>
          </a>
        </div>
      </div>
    </header>
  );
}
