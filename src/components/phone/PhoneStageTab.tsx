import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Keyboard, Mic, Navigation, Send, Sparkles, X } from 'lucide-react';
import type {
  AssistantDayMode,
  MouthViseme,
  SimMood,
  SimPhoneState,
} from '../../types/showcase';
import { PhoneWorkshopStage } from './PhoneWorkshopStage';

interface PhoneStageTabProps {
  state: SimPhoneState;
  mood: SimMood;
  viseme: MouthViseme;
  mouthLevel: number;
  isSpeaking: boolean;
  isBusy: boolean;
  timerNowMs: number;
  spotlightHud?: boolean;
  spotlightGear?: boolean;
  spotlightMic?: boolean;
  onSelectDayMode: (mode: AssistantDayMode) => void;
  onSelectProject: (projectId: string | null) => void;
  onOpenGear: () => void;
  onOpenInbox: (mode: 'today' | 'work', buildTab?: 'shopping' | 'timer') => void;
  onTogglePauseSession: () => void;
  onStopSession: () => void;
  onToggleLanguage: () => void;
  onSubmitLocalText: (text: string) => void;
  onTriggerNextScenario: () => void;
}

export function PhoneStageTab({
  state,
  mood,
  viseme,
  mouthLevel,
  isSpeaking,
  isBusy,
  timerNowMs,
  spotlightHud,
  spotlightGear,
  spotlightMic,
  onSelectDayMode,
  onSelectProject,
  onOpenGear,
  onOpenInbox,
  onTogglePauseSession,
  onStopSession,
  onToggleLanguage,
  onSubmitLocalText,
  onTriggerNextScenario,
}: PhoneStageTabProps) {
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [draftText, setDraftText] = useState('');
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [state.messages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftText.trim();
    if (!cleaned || isBusy) return;
    onSubmitLocalText(cleaned);
    setDraftText('');
    setKeyboardOpen(false);
  };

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
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-3 py-2 text-[12px] leading-relaxed border ${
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
                  <div className="mt-1.5 rounded-lg bg-[#13151A] border border-[#2E3340] px-2 py-1.5 text-[10px] text-[#FF9F1C] flex items-center gap-1.5 font-mono">
                    <Navigation className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">Akcja telefonu: {msg.deviceActionLabel}</span>
                  </div>
                )}

                {msg.mapLinks && msg.mapLinks.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {msg.mapLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-xl bg-[#13151A] border border-[#2E3340] hover:border-[#FF9F1C]/60 px-2.5 py-1.5 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#F8FAFC]">
                          <span className="truncate">{link.title}</span>
                          <ExternalLink className="w-3 h-3 text-[#FF9F1C] shrink-0" aria-hidden="true" />
                        </div>
                        <p className="text-[10px] text-[#94A3B8] truncate">{link.subtitle}</p>
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <span className="mt-0.5 px-1 text-[9.5px] font-mono text-[#94A3B8]/80">
                {msg.timeLabel}
                {msg.channel === 'ptt' ? ' · PTT' : msg.channel === 'auto_bt' ? ' · Auto HFP' : ''}
              </span>
            </div>
          );
        })}
        <div ref={feedEndRef} />
      </div>

      {/* Bottom talk / language / keyboard controls */}
      <div
        className={`shrink-0 border-t border-[#2E3340] bg-[#0E1014] px-3 py-2.5 ${
          spotlightMic ? 'spotlight-ring' : ''
        }`}
      >
        {keyboardOpen ? (
          <form onSubmit={handleSend} className="flex items-center gap-1.5">
            <input
              type="text"
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Np. dopisz 3 worki kleju / przerwa 10 min"
              aria-label="Wpisz testową komendę dla symulatora"
              autoFocus
              className="flex-1 min-w-0 min-h-[42px] rounded-xl bg-[#1E2129] border border-[#2E3340] focus:border-[#FF9F1C] focus:outline-none px-3 text-[12px] text-[#F8FAFC] placeholder:text-[#94A3B8]/70"
            />
            <button
              type="submit"
              disabled={!draftText.trim() || isBusy}
              aria-label="Wyślij"
              className="min-h-[42px] min-w-[42px] rounded-xl wp-brand-gradient flex items-center justify-center disabled:opacity-45 cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setKeyboardOpen(false)}
              aria-label="Zamknij klawiaturę"
              className="min-h-[42px] min-w-[38px] rounded-xl bg-[#1E2129] border border-[#2E3340] text-[#94A3B8] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={onTriggerNextScenario}
              className={`flex-1 min-h-[44px] rounded-2xl px-4 text-[12px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity disabled:opacity-50 ${
                mood === 'listening'
                  ? 'bg-[#FF9F1C]/20 border border-[#FF9F1C] text-[#FDE68A]'
                  : 'wp-brand-gradient shadow-[0_6px_18px_rgba(255,159,28,0.28)]'
              }`}
            >
              <Mic className={`w-4 h-4 shrink-0 ${mood === 'listening' ? 'animate-pulse' : ''}`} aria-hidden="true" />
              <span>{mood === 'listening' ? 'Słucham (ti-dit!)...' : 'Mów do Meistra (demo)'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleLanguage}
              aria-pressed={state.voiceLanguage === 'de'}
              title="Przełącz język rozmowy PL/DE (zapisy w bazie zawsze po polsku)"
              className={`min-h-[44px] min-w-[44px] rounded-2xl border text-[11px] font-mono font-bold cursor-pointer ${
                state.voiceLanguage === 'de'
                  ? 'bg-[#F97316]/20 border-[#F97316]/70 text-[#FDE68A]'
                  : 'bg-[#1E2129] border-[#2E3340] text-[#F8FAFC] hover:border-[#FF9F1C]'
              }`}
            >
              {state.voiceLanguage.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={() => setKeyboardOpen(true)}
              aria-label="Wpisz własną komendę testową"
              title="Wpisz własny tekst testowy (0 zł API)"
              className="min-h-[44px] min-w-[44px] rounded-2xl bg-[#1E2129] border border-[#2E3340] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#FF9F1C] flex items-center justify-center cursor-pointer"
            >
              <Keyboard className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
