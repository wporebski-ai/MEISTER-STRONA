import { Clock, RotateCcw } from 'lucide-react';
import type { SimHistoryEntry } from '../../types/showcase';

interface PhoneHistoryTabProps {
  entries: SimHistoryEntry[];
  onRevertEntry: (id: string) => void;
}

export function PhoneHistoryTab({ entries, onRevertEntry }: PhoneHistoryTabProps) {
  return (
    <div className="flex flex-col h-full min-h-0 bg-[#13151A] text-[#F8FAFC]">
      <div className="px-3 pt-3 pb-2.5 border-b border-[#2E3340] shrink-0">
        <h3 className="font-display text-sm font-bold flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-[#FF9F1C]" aria-hidden="true" />
          <span>Historia akcji</span>
        </h3>
        <p className="text-[10.5px] text-[#94A3B8] mt-0.5">
          Rozmowy z guzika PTT dopisują się tu na żywo — każdą zmianę cofniesz 1 kliknięciem.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto studio-scroll px-3 py-3 space-y-2">
        {entries.length === 0 && (
          <p className="rounded-xl bg-[#1E2129]/60 border border-[#2E3340] px-3 py-2.5 text-[11px] text-[#94A3B8]">
            Historia jest pusta — uruchom dowolną scenkę, żeby zobaczyć zapis i przycisk „Cofnij”.
          </p>
        )}
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={`rounded-xl border p-2.5 space-y-1.5 text-[11px] ${
              entry.reverted
                ? 'bg-[#0E1014] border-[#2E3340]/70 opacity-65'
                : 'bg-[#1E2129] border-[#2E3340]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
              <span className="text-[#FF9F1C] font-bold">{entry.channel}</span>
              <span className="text-[#94A3B8]">{entry.timestampLabel}</span>
            </div>
            <p className={entry.reverted ? 'line-through text-[#94A3B8]' : 'text-[#F8FAFC]'}>
              {entry.summary}
            </p>
            {entry.snapshotBefore && !entry.reverted && (
              <button
                type="button"
                onClick={() => onRevertEntry(entry.id)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#252932] border border-[#2E3340] hover:border-[#FF9F1C]/55 text-[10px] font-semibold text-[#FDE68A] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Cofnij zmianę</span>
              </button>
            )}
            {entry.reverted && (
              <span className="inline-block text-[9.5px] font-mono text-[#94A3B8]">
                Cofnięto ✓
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
