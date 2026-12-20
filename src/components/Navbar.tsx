import { Volume2, VolumeX } from 'lucide-react';

interface NavbarProps {
  soundMuted: boolean;
  onToggleMute: () => void;
}

export function Navbar({ soundMuted, onToggleMute }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#13151A]/92 backdrop-blur-md border-b border-[#2E3340]/85">
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <a
          href="#start"
          className="inline-flex items-center gap-2.5 text-[#F8FAFC] hover:opacity-90 transition-opacity min-w-0"
        >
          <img
            src="/assets/brand/meister-avatar-96.png"
            alt=""
            width={40}
            height={40}
            className="w-10 h-10 rounded-xl border border-[#FF9F1C]/45 object-cover shrink-0 shadow-[0_6px_18px_rgba(255,159,28,0.22)]"
          />
          <span className="flex flex-col leading-none min-w-0">
            <span className="font-display font-extrabold text-base tracking-tight">MEISTER</span>
            <span className="text-[10.5px] text-[#94A3B8] truncate">Asystent głosowy na budowę</span>
          </span>
        </a>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={soundMuted}
            aria-label={soundMuted ? 'Włącz dźwięk pokazu' : 'Wycisz dźwięk pokazu'}
            className="min-h-[40px] px-3 rounded-xl bg-[#1E2129] border border-[#2E3340] hover:border-[#FF9F1C]/55 text-xs font-semibold text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {soundMuted ? (
              <VolumeX className="w-4 h-4 text-rose-300" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#FF9F1C]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundMuted ? 'Dźwięk WYŁ' : 'Dźwięk WŁ'}</span>
          </button>

          <a
            href="#beta-pobierz"
            className="min-h-[40px] px-3.5 sm:px-4 rounded-xl wp-brand-gradient text-xs sm:text-[13px] font-bold inline-flex items-center hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            Dołącz / Pobierz
          </a>
        </div>
      </div>
    </header>
  );
}
