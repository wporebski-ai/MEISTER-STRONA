import { useEffect, useRef } from 'react';
import { ExternalLink, ListVideo, Navigation, Sparkles } from 'lucide-react';
import type {
  AssistantDayMode,
  MouthViseme,
  SimMood,
  SimPhoneState,
} from '../../types/showcase';
import { PhoneWorkshopStage } from './PhoneWorkshopStage';

interface PhoneStageTabProps {
  state: SimPhoneState;
  scenarioCount: number;
  mood: SimMood;
  viseme: MouthViseme;
  mouthLevel: number;
  isSpeaking: boolean;
  isBusy: boolean;
  timerNowMs: number;
  spotlightHud?: boolean;
  spotlightGear?: boolean;
  onSelectDayMode: (mode: AssistantDayMode) => void;
  onSelectProject: (projectId: string | null) => void;
  onOpenGear: () => void;
  onOpenInbox: (mode: 'today' | 'work', buildTab?: 'shopping' | 'timer' | 'sop') => void;
  onTogglePauseSession: () => void;
  onStopSession: () => void;
  onToggleLanguage: () => void;
  onOpenScenePicker: () => void;
}

export function PhoneStageTab({
  state,
  scenarioCount,
  mood,
  viseme,
  mouthLevel,
  isSpeaking,
  isBusy,
  timerNowMs,
  spotlightHud,
  spotlightGear,
  onSelectDayMode,
  onSelectProject,
  onOpenGear,
  onOpenInbox,
  onTogglePauseSession,
  onStopSession,
  onToggleLanguage,
  onOpenScenePicker,
}: PhoneStageTabProps) {
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [state.messages.length]);

  const busyButtonLabel =
    mood === 'listening'
      ? 'Słucha wypowiedzi...'
      : mood === 'thinking' || mood === 'writing'
        ? 'Układa w szufladach...'
        : isSpeaking
          ? 'Meister odpowiada...'
          : `Wybierz scenkę głosową (${scenarioCount})`;

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#13151A]">
      <PhoneWorkshopStage
        state={state}
        mood={mood}
        viseme={viseme}
        mouthLevel={mouthLevel}
        isSpeaking={isSpeaking}
        timerNowMs={timerNowMs}
        spotlightHud={spotlightHud}
        spotlightGear={spotlightGear}
        onSelectDayMode={onSelectDayMode}
        onSelectProject={onSelectProject}
        onOpenGear={onOpenGear}
        onOpenInbox={onOpenInbox}
        onTogglePauseSession={onTogglePauseSession}
        onStopSession={onStopSession}
      />

      {/* Chat message feed */}
      <div className="flex-1 min-h-0 overflow-y-auto studio-scroll px-3 py-2.5 space-y-2">
        {state.messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[92%] rounded-2xl px-3 py-2 text-[11.5px] leading-relaxed border ${
                  isUser
                    ? 'bg-[#252932] border-[#2E3340] text-[#F8FAFC] rounded-br-sm'
                    : 'bg-[#1E2129] border-[#FF9F1C]/30 text-[#F8FAFC] rounded-bl-sm'
                }`}
              >
                <p>{msg.text}</p>

                {msg.opBadge && (
                  <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-[#FF9F1C]/15 border border-[#FF9F1C]/35 px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#FDE68A]">
                    <Sparkles className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                    <span>{msg.opBadge}</span>
                  </p>
                )}

                {msg.deviceActionLabel && (
                  <div className="mt-1.5 rounded-lg bg-[#13151A] border border-[#2E3340] px-2 py-1 text-[10px] text-[#FF9F1C] flex items-center gap-1.5 font-mono">
                    <Navigation className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">Akcja telefonu: {msg.deviceActionLabel}</span>
                  </div>
                )}

                {msg.mapLinks && msg.mapLinks.length > 0 && (
                  <div className="mt-1.5 space-y-1">
                    {msg.mapLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-xl bg-[#13151A] border border-[#2E3340] hover:border-[#FF9F1C]/60 px-2.5 py-1.5 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[#F8FAFC]">
                          <span className="truncate">{link.title}</span>
                          <ExternalLink className="w-3 h-3 text-[#FF9F1C] shrink-0" aria-hidden="true" />
                        </div>
                        <p className="text-[9.5px] text-[#94A3B8] truncate">{link.subtitle}</p>
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <span className="mt-0.5 px-1 text-[9px] font-mono text-[#94A3B8]/80">
                {msg.timeLabel}
                {msg.channel === 'ptt' ? ' · PTT' : msg.channel === 'auto_bt' ? ' · Auto HFP' : ''}
              </span>
            </div>
          );
        })}
        <div ref={feedEndRef} />
      </div>

      {/* Bottom honest scene-picker button (no fake microphone!) */}
      <div className="shrink-0 border-t border-[#2E3340] bg-[#0E1014] px-3 py-2.5 flex items-center gap-2">
        <button
          type="button"
          disabled={isBusy}
          onClick={onOpenScenePicker}
          className={`flex-1 min-h-[42px] rounded-2xl px-3.5 text-[12px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity disabled:opacity-75 ${
            isBusy
              ? 'bg-[#FF9F1C]/20 border border-[#FF9F1C]/60 text-[#FDE68A]'
              : 'wp-brand-gradient shadow-[0_6px_18px_rgba(255,159,28,0.28)]'
          }`}
        >
          <ListVideo className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{busyButtonLabel}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLanguage}
          aria-pressed={state.voiceLanguage === 'de'}
          title="Przełącz język rozmowy PL/DE (zapisy w bazie zawsze po polsku)"
          className={`min-h-[42px] min-w-[42px] rounded-2xl border text-[11px] font-mono font-bold cursor-pointer ${
            state.voiceLanguage === 'de'
              ? 'bg-[#F97316]/20 border-[#F97316]/70 text-[#FDE68A]'
              : 'bg-[#1E2129] border-[#2E3340] text-[#F8FAFC] hover:border-[#FF9F1C]'
          }`}
        >
          {state.voiceLanguage.toUpperCase()}
        </button>
      </div>
    </div>
  );
}
