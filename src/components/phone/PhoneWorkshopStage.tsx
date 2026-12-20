import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarCheck2, ClipboardCheck } from 'lucide-react';
import {
  WORKSHOP_DAILY_PLAN_PLAQUE_RECT,
  WORKSHOP_GEAR_RECT,
  WORKSHOP_HUD_SLOTS,
  WORKSHOP_PANEL_FRAME_CLIP,
  WORKSHOP_SECOND_AUX_PLAQUE_RECT,
  WORKSHOP_TIMER_BAR_ASPECT,
  WORKSHOP_TIMER_BAR_IMAGE_URL,
  WORKSHOP_TIMER_SLOTS,
  type WorkshopLampId,
} from '../../data/workshopGeometry';
import { formatElapsedClock } from '../../data/initialPhoneState';
import type {
  AssistantDayMode,
  MouthViseme,
  SimMood,
  SimPhoneState,
} from '../../types/showcase';
import { PhoneAvatarRig } from './PhoneAvatarRig';
import { PhoneHorizonLine } from './PhoneHorizonLine';

interface PhoneWorkshopStageProps {
  state: SimPhoneState;
  mood: SimMood;
  viseme: MouthViseme;
  mouthLevel: number;
  isSpeaking: boolean;
  timerNowMs: number;
  spotlightHud?: boolean;
  spotlightGear?: boolean;
  onSelectDayMode: (mode: AssistantDayMode) => void;
  onSelectProject: (projectId: string | null) => void;
  onOpenGear: () => void;
  onOpenInbox: (mode: 'today' | 'work', buildTab?: 'shopping' | 'timer' | 'sop') => void;
  onTogglePauseSession: () => void;
  onStopSession: () => void;
}

const MODE_LABELS: Record<AssistantDayMode, string> = {
  normal: 'Normalny',
  work: 'Praca',
  planning: 'Planowanie',
};

export function PhoneWorkshopStage({
  state,
  mood,
  viseme,
  mouthLevel,
  isSpeaking,
  timerNowMs,
  spotlightHud = false,
  spotlightGear = false,
  onSelectDayMode,
  onSelectProject,
  onOpenGear,
  onOpenInbox,
  onTogglePauseSession,
  onStopSession,
}: PhoneWorkshopStageProps) {
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);

  const activeProjects = state.projects.filter((p) => p.status === 'active');
  const activeProj = activeProjects.find((p) => p.id === state.activeProjectId) ?? null;

  const openRemindersCount = state.reminders.filter((r) => !r.done).length;
  const openSavedCount =
    state.shopping.filter((i) => !i.done).length +
    state.scope.filter((s) => s.status === 'open').length;
  const openTodayCount = state.dailyTasks.filter((t) => !t.done && t.dayOffset === 0).length;
  const activeSop = state.sops[0] ?? null;
  const sopDoneCount = activeSop ? activeSop.steps.filter((s) => s.done).length : 0;

  const lampStates: Record<WorkshopLampId, boolean> = {
    mode: state.dayMode !== 'normal' || Boolean(state.activeSession),
    project: Boolean(activeProj),
    gps: Boolean(state.gpsLabel),
    reminders: openRemindersCount > 0,
    saved: openSavedCount > 0,
  };

  const session = state.activeSession;
  const statusLabel =
    mood === 'listening'
      ? 'Słucha...'
      : mood === 'thinking' || mood === 'writing'
        ? 'Zapisuje...'
        : mood === 'reading' && !isSpeaking
          ? 'Sprawdza notatki...'
          : mood === 'question'
            ? 'Dopytuje...'
            : isSpeaking
              ? 'Mówi...'
              : null;

  const dailyPlanRect = activeSop
    ? WORKSHOP_SECOND_AUX_PLAQUE_RECT
    : WORKSHOP_DAILY_PLAN_PLAQUE_RECT;

  return (
    <div className="relative w-full bg-[#13151A] shrink-0">
      {/* STRICT 1:1 SQUARE matching 2048x2048 workshop artwork so every plaque aligns pixel-perfectly */}
      <div className="workshop-stage-container relative w-full aspect-square bg-[#111315] overflow-hidden">
        <img
          src="/assets/meister/tlo-nieaktywne.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center select-none"
        />

        <PhoneAvatarRig mood={mood} viseme={viseme} mouthLevel={mouthLevel} isSpeaking={isSpeaking} />

        {/* Left riveted workshop panel overlay */}
        <img
          src="/assets/meister/tlo-nieaktywne.webp"
          alt=""
          aria-hidden="true"
          style={{ clipPath: WORKSHOP_PANEL_FRAME_CLIP }}
          className="pointer-events-none absolute inset-0 z-[12] w-full h-full object-cover object-center select-none"
        />

        {/* 5 lit indicator lamp slices from tlo-aktywne.webp */}
        <div className="pointer-events-none absolute inset-0 z-[15]" aria-hidden="true">
          {(Object.keys(WORKSHOP_HUD_SLOTS) as WorkshopLampId[]).map((lampId) => {
            const slot = WORKSHOP_HUD_SLOTS[lampId];
            const isLit = lampStates[lampId];
            return (
              <div key={lampId} className="absolute inset-0">
                <div
                  className={`absolute rounded-md workshop-lamp-halo ${
                    isLit ? 'workshop-lamp-halo-lit' : ''
                  }`}
                  style={{
                    left: slot.iconRect.left,
                    top: slot.iconRect.top,
                    width: slot.iconRect.width,
                    height: slot.iconRect.height,
                    boxShadow: isLit
                      ? `0 0 14px 3px rgba(${slot.glowRgb}, 0.45), inset 0 0 8px rgba(${slot.glowRgb}, 0.25)`
                      : 'none',
                  }}
                />
                <img
                  src="/assets/meister/tlo-aktywne.webp"
                  alt=""
                  style={{ clipPath: slot.clipInset }}
                  className={`absolute inset-0 w-full h-full object-cover object-center workshop-lamp-layer ${
                    isLit ? 'workshop-lamp-layer-lit' : ''
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Bottom dark graphite gradient scrim + live state text */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 pt-14 pb-2 px-3 bg-gradient-to-t from-[#13151A] via-[#13151A]/70 to-transparent flex justify-end">
          <AnimatePresence mode="wait">
            {statusLabel && !session && (
              <motion.span
                key={statusLabel}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                className="text-[11px] font-semibold text-[#FDE68A] drop-shadow-[0_1px_5px_rgba(0,0,0,0.9)]"
              >
                {statusLabel}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Interactive HUD plaques */}
        <div className="pointer-events-none absolute inset-0 z-30">
          {spotlightHud && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute rounded-xl spotlight-ring z-40"
              style={{ left: '3.6%', top: '6%', width: '27.6%', height: '33.5%' }}
            />
          )}

          {/* Row 1: Day mode */}
          <div className="pointer-events-auto absolute" style={WORKSHOP_HUD_SLOTS.mode.hitRect}>
            <button
              type="button"
              onClick={() => {
                setProjectMenuOpen(false);
                setModeMenuOpen((v) => !v);
              }}
              aria-label={`Tryb dnia: ${MODE_LABELS[state.dayMode]}`}
              className="w-full h-full rounded-md hover:bg-sky-400/12 cursor-pointer relative"
            >
              <span
                className={`absolute inset-y-0 left-[31%] right-[2.5%] flex items-center px-0.5 font-mono font-bold truncate workshop-plaque-text ${
                  state.dayMode === 'planning'
                    ? 'text-sky-200'
                    : state.dayMode === 'work'
                      ? 'text-emerald-200'
                      : 'text-[#D6DCE2]'
                }`}
              >
                {MODE_LABELS[state.dayMode]}
              </span>
            </button>
            <AnimatePresence>
              {modeMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute top-full left-0 mt-1 w-40 rounded-xl bg-[#1E2129] border border-[#FF9F1C]/45 shadow-xl p-1.5 z-50 space-y-1 text-[11px]"
                >
                  {(['normal', 'work', 'planning'] as AssistantDayMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        onSelectDayMode(m);
                        setModeMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg cursor-pointer ${
                        state.dayMode === m
                          ? 'wp-brand-gradient font-bold'
                          : 'text-[#F8FAFC] hover:bg-[#252932]'
                      }`}
                    >
                      {MODE_LABELS[m]}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Row 2: Active project */}
          <div className="pointer-events-auto absolute" style={WORKSHOP_HUD_SLOTS.project.hitRect}>
            <button
              type="button"
              onClick={() => {
                setModeMenuOpen(false);
                setProjectMenuOpen((v) => !v);
              }}
              aria-label={`Aktywna budowa: ${activeProj?.clientName ?? 'Brak budowy'}`}
              className="w-full h-full rounded-md hover:bg-cyan-400/12 cursor-pointer relative"
            >
              <span
                className={`absolute inset-y-0 left-[31%] right-[2.5%] flex items-center px-0.5 font-mono font-bold truncate workshop-plaque-text ${
                  activeProj ? 'text-cyan-200' : 'text-[#94A3B8]'
                }`}
              >
                {activeProj ? activeProj.clientName : 'Brak'}
              </span>
            </button>
            <AnimatePresence>
              {projectMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute top-full left-0 mt-1 w-44 rounded-xl bg-[#1E2129] border border-[#FF9F1C]/45 shadow-xl p-1.5 z-50 space-y-1 text-[11px]"
                >
                  {activeProjects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectProject(p.id);
                        setProjectMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg cursor-pointer truncate ${
                        state.activeProjectId === p.id
                          ? 'wp-brand-gradient font-bold'
                          : 'text-[#F8FAFC] hover:bg-[#252932]'
                      }`}
                    >
                      {p.clientName}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProject(null);
                      setProjectMenuOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-[#94A3B8] hover:bg-[#252932] cursor-pointer"
                  >
                    Brak wybranej budowy
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Row 3: GPS location */}
          <div className="pointer-events-none absolute" style={WORKSHOP_HUD_SLOTS.gps.hitRect}>
            <span className="absolute inset-y-0 left-[31%] right-[2.5%] flex items-center px-0.5 font-mono font-bold truncate workshop-plaque-text text-emerald-200">
              {state.gpsLabel || 'Włącz GPS'}
            </span>
          </div>

          {/* Row 4A: Reminders count */}
          <button
            type="button"
            onClick={() => onOpenInbox('today')}
            aria-label={`Terminy: ${openRemindersCount}`}
            style={WORKSHOP_HUD_SLOTS.reminders.hitRect}
            className="pointer-events-auto absolute rounded-md hover:bg-amber-400/14 cursor-pointer"
          >
            <span
              className={`absolute inset-y-0 left-[61%] right-[3%] flex items-center justify-center font-mono font-extrabold tabular-nums workshop-plaque-num ${
                openRemindersCount > 0 ? 'text-amber-300' : 'text-[#8C96A0]'
              }`}
            >
              {openRemindersCount}
            </span>
          </button>

          {/* Row 4B: Saved items count */}
          <button
            type="button"
            onClick={() => onOpenInbox('work', 'shopping')}
            aria-label={`Otwarte zakupy i roboty: ${openSavedCount}`}
            style={WORKSHOP_HUD_SLOTS.saved.hitRect}
            className="pointer-events-auto absolute rounded-md hover:bg-emerald-400/14 cursor-pointer"
          >
            <span
              className={`absolute inset-y-0 left-[59.5%] right-[2.5%] flex items-center justify-center font-mono font-extrabold tabular-nums workshop-plaque-num ${
                openSavedCount > 0 ? 'text-emerald-300' : 'text-[#8C96A0]'
              }`}
            >
              {openSavedCount}
            </span>
          </button>

          {/* Auxiliary Row 5A: Active SOP Checklist Plaque ("cisza gdy pusto") */}
          {activeSop && (
            <button
              type="button"
              onClick={() => onOpenInbox('work', 'sop')}
              style={WORKSHOP_DAILY_PLAN_PLAQUE_RECT}
              className="pointer-events-auto absolute rounded-lg border bg-[#1C1610]/94 border-[#FF9F1C]/60 px-1.5 flex items-center gap-1 cursor-pointer hover:border-[#FF9F1C]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF9F1C] animate-pulse shrink-0" aria-hidden="true" />
              <ClipboardCheck className="w-3 h-3 text-[#FF9F1C] shrink-0" aria-hidden="true" />
              <span className="font-mono font-extrabold text-[#FDE68A] workshop-plaque-text truncate">
                SOP {sopDoneCount}/{activeSop.steps.length}
              </span>
            </button>
          )}

          {/* Auxiliary Row 5B: Daily Plan Badge ("cisza gdy pusto") */}
          {openTodayCount > 0 && (
            <button
              type="button"
              onClick={() => onOpenInbox('today')}
              style={dailyPlanRect}
              className="pointer-events-auto absolute rounded-lg border bg-[#14181D]/92 border-sky-400/50 px-1.5 flex items-center gap-1 cursor-pointer hover:border-sky-300"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" aria-hidden="true" />
              <CalendarCheck2 className="w-3 h-3 text-sky-300 shrink-0" aria-hidden="true" />
              <span className="font-mono font-extrabold text-sky-200 workshop-plaque-text truncate">
                DZIŚ: {openTodayCount}
              </span>
            </button>
          )}

          {/* Top-right riveted brass gear button */}
          <button
            type="button"
            onClick={onOpenGear}
            aria-label="Otwórz szybkie opcje (zębatka)"
            style={WORKSHOP_GEAR_RECT}
            className={`pointer-events-auto absolute rounded-xl cursor-pointer transition-all hover:bg-amber-300/12 ${
              spotlightGear ? 'spotlight-ring bg-[#FF9F1C]/15' : ''
            }`}
          />
        </div>

        {/* Sliding riveted stopwatch drawer */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[-6px] z-[32] px-2.5 overflow-hidden">
          <AnimatePresence>
            {session && (
              <motion.div
                key="sim-timer-drawer"
                initial={{ y: '108%', opacity: 0.4 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: '108%', opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                className="pointer-events-auto relative mx-auto w-full max-w-[96%]"
              >
                <div
                  className="workshop-timer-container relative w-full select-none"
                  style={{ aspectRatio: WORKSHOP_TIMER_BAR_ASPECT }}
                >
                  <img
                    src={WORKSHOP_TIMER_BAR_IMAGE_URL}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none block w-full h-full object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.85)]"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenInbox('work', 'timer')}
                    aria-label="Otwórz zakładkę Stoper"
                    style={{
                      left: WORKSHOP_TIMER_SLOTS.iconRect.left,
                      top: WORKSHOP_TIMER_SLOTS.iconRect.top,
                      width: '68.6%',
                      height: WORKSHOP_TIMER_SLOTS.iconRect.height,
                    }}
                    className="absolute cursor-pointer"
                  />
                  <div
                    style={WORKSHOP_TIMER_SLOTS.timeRect}
                    className="pointer-events-none absolute flex items-center justify-center"
                  >
                    <span className="font-mono font-extrabold tabular-nums workshop-timer-clock-text text-amber-300">
                      {session.paused ? 'PAUZA' : formatElapsedClock(session.startedAtMs, timerNowMs)}
                    </span>
                  </div>
                  <div
                    style={WORKSHOP_TIMER_SLOTS.nameRect}
                    className="pointer-events-none absolute flex items-center justify-center px-1"
                  >
                    <span className="font-mono font-bold workshop-timer-name-text text-[#F8FAFC] truncate">
                      {session.kind === 'break' ? `☕ ${session.taskTitle}` : session.taskTitle}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onTogglePauseSession}
                    aria-label={session.paused ? 'Wznów stoper' : 'Wstrzymaj stoper'}
                    style={WORKSHOP_TIMER_SLOTS.pauseRect}
                    className="absolute rounded-[4px] hover:bg-amber-300/20 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={onStopSession}
                    aria-label="Zatrzymaj stoper"
                    style={WORKSHOP_TIMER_SLOTS.stopRect}
                    className="absolute rounded-[4px] hover:bg-rose-400/25 cursor-pointer"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Interactive 2-4px Horizon State Line */}
      <PhoneHorizonLine
        mood={mood}
        mouthLevel={mouthLevel}
        isSpeaking={isSpeaking}
        hidden={Boolean(session)}
      />
    </div>
  );
}
