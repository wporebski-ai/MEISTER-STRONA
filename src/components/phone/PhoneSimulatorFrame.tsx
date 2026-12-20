import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BellRing,
  ClipboardList,
  Clock,
  RotateCcw,
  Volume2,
  Wrench,
  X,
} from 'lucide-react';
import type {
  AssistantDayMode,
  AudioRouteTarget,
  BuildCategoryTab,
  InboxMode,
  MouthViseme,
  PhoneSpotlightTarget,
  SettingsZoneId,
  SimMood,
  SimPhoneState,
  SimReadinessState,
  SimTab,
} from '../../types/showcase';
import { MeisterCapIcon } from '../icons/MeisterCapIcon';
import { PhoneHistoryTab } from './PhoneHistoryTab';
import { PhoneInboxTab } from './PhoneInboxTab';
import { PhoneQuickOptionsSheet } from './PhoneQuickOptionsSheet';
import { PhoneSettingsTab } from './PhoneSettingsTab';
import { PhoneStageTab } from './PhoneStageTab';

interface PhoneSimulatorFrameProps {
  state: SimPhoneState;
  activeTab: SimTab;
  inboxMode: InboxMode;
  buildTab: BuildCategoryTab;
  settingsZone: SettingsZoneId;
  gearOpen: boolean;
  mood: SimMood;
  viseme: MouthViseme;
  mouthLevel: number;
  isSpeaking: boolean;
  isBusy: boolean;
  soundMuted: boolean;
  timerNowMs: number;
  spotlight: PhoneSpotlightTarget | null;
  onDismissSpotlight: () => void;
  onChangeTab: (tab: SimTab) => void;
  onChangeInboxMode: (mode: InboxMode) => void;
  onChangeBuildTab: (tab: BuildCategoryTab) => void;
  onChangeSettingsZone: (zone: SettingsZoneId) => void;
  onSetGearOpen: (open: boolean) => void;
  onToggleMute: () => void;
  onResetDemo: () => void;
  onSelectDayMode: (mode: AssistantDayMode) => void;
  onSelectProject: (projectId: string | null) => void;
  onTogglePauseSession: () => void;
  onStopSession: () => void;
  onToggleLanguage: () => void;
  onToggleAutoListen: () => void;
  onToggleMicSource: () => void;
  onChangeTtsSpeed: (speed: number) => void;
  onSubmitLocalText: (text: string) => void;
  onTriggerNextScenario: () => void;
  onToggleDailyTask: (id: string) => void;
  onToggleShoppingItem: (id: string) => void;
  onToggleSopStep: (sopId: string, stepId: string) => void;
  onAddQuickShopping: (projectId: string, name: string) => void;
  onRevertHistory: (id: string) => void;
  onGrantReadiness: (key: keyof SimReadinessState) => void;
  onChangeAudioRoute: (route: AudioRouteTarget) => void;
  onChangePlaceRadius: (placeId: 'home' | 'office', radiusM: 50 | 80 | 120) => void;
  onPlaySystemSound: (url: string, label: string) => void;
  onListenBanner: () => void;
  onDismissBanner: () => void;
}

export function PhoneSimulatorFrame(props: PhoneSimulatorFrameProps) {
  const { state, activeTab, spotlight } = props;
  const [clockText] = useState('10:24');

  const routeBadge =
    state.audioRoute === 'car_hfp'
      ? 'AUTO HFP'
      : state.audioRoute === 'bt_headset'
        ? 'BT'
        : '90%';

  return (
    <div id="telefon-demo" className="relative flex flex-col items-center">
      {/* Guided Tour Arrow Callout */}
      <AnimatePresence>
        {spotlight && (
          <motion.div
            key={spotlight.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-3 w-full max-w-[390px] rounded-2xl bg-[#1E2129] border border-[#FF9F1C]/65 px-3.5 py-2.5 shadow-[0_12px_28px_rgba(0,0,0,0.55)] flex items-start justify-between gap-2"
          >
            <div>
              <p className="text-[11px] font-bold text-[#FF9F1C]">{spotlight.hintTitle} ↓</p>
              <p className="text-[11.5px] text-[#F8FAFC] leading-snug">{spotlight.hintText}</p>
            </div>
            <button
              type="button"
              onClick={props.onDismissSpotlight}
              aria-label="Ukryj podpowiedź"
              className="p-1 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rugged Android Phone Bezel */}
      <div className="relative w-full max-w-[388px] rounded-[42px] bg-[#0B0D11] border-[6px] border-[#252932] shadow-[0_32px_90px_rgba(0,0,0,0.75),0_0_0_1px_rgba(255,159,28,0.16)] overflow-hidden">
        {/* Android Status Bar with Meister Cap Notification Icon */}
        <div className="h-9 px-5 bg-[#0E1014] border-b border-[#2E3340]/60 flex items-center justify-between text-[10.5px] font-mono text-[#F8FAFC] select-none">
          <div className="flex items-center gap-1.5">
            <span className="font-bold">{clockText}</span>
            <MeisterCapIcon className="w-3.5 h-3.5 text-[#FF9F1C]" />
          </div>
          <div className="w-16 h-3.5 rounded-full bg-[#13151A] border border-[#2E3340]/80" aria-hidden="true" />
          <div className="flex items-center gap-1.5 text-[9.5px] text-[#94A3B8]">
            <span className="text-[#FF9F1C] font-bold">{routeBadge}</span>
            {state.bleConnected && <span>PTT</span>}
          </div>
        </div>

        {/* Phone Screen Viewport */}
        <div className="relative h-[610px] sm:h-[640px] flex flex-col bg-[#13151A] overflow-hidden">
          {/* Simulated Android Proactive Notification Banner (ADR-0004 manual readout) */}
          <AnimatePresence>
            {state.unreadBanner && (
              <motion.div
                key={state.unreadBanner.id}
                initial={{ y: -90, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -90, opacity: 0 }}
                className="absolute top-2 inset-x-2 z-40 rounded-2xl bg-[#1E2129]/98 border border-[#FF9F1C]/65 shadow-[0_14px_30px_rgba(0,0,0,0.75)] p-2.5 flex items-center justify-between gap-2"
              >
                <div className="flex items-start gap-2 min-w-0">
                  <BellRing className="w-4 h-4 text-[#FF9F1C] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#FDE68A] truncate">
                      {state.unreadBanner.title}
                    </p>
                    <p className="text-[10px] text-[#F8FAFC] truncate">
                      {state.unreadBanner.subtitle}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={props.onListenBanner}
                    className="min-h-[30px] px-2.5 rounded-lg wp-brand-gradient text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" aria-hidden="true" />
                    <span>Odsłuchaj</span>
                  </button>
                  <button
                    type="button"
                    onClick={props.onDismissBanner}
                    aria-label="Zamknij powiadomienie"
                    className="p-1 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Screen */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {activeTab === 'assistant' && (
              <PhoneStageTab
                state={state}
                mood={props.mood}
                viseme={props.viseme}
                mouthLevel={props.mouthLevel}
                isSpeaking={props.isSpeaking}
                isBusy={props.isBusy}
                timerNowMs={props.timerNowMs}
                spotlightHud={spotlight?.id === 'hud_panel'}
                spotlightGear={spotlight?.id === 'gear_sheet'}
                spotlightMic={spotlight?.id === 'mic_bar'}
                onSelectDayMode={props.onSelectDayMode}
                onSelectProject={props.onSelectProject}
                onOpenGear={() => props.onSetGearOpen(true)}
                onOpenInbox={(mode, bTab) => {
                  props.onChangeInboxMode(mode);
                  if (bTab) props.onChangeBuildTab(bTab);
                  props.onChangeTab('inbox');
                }}
                onTogglePauseSession={props.onTogglePauseSession}
                onStopSession={props.onStopSession}
                onToggleLanguage={props.onToggleLanguage}
                onSubmitLocalText={props.onSubmitLocalText}
                onTriggerNextScenario={props.onTriggerNextScenario}
              />
            )}
            {activeTab === 'inbox' && (
              <PhoneInboxTab
                state={state}
                mode={props.inboxMode}
                buildTab={props.buildTab}
                spotlightSwitch={spotlight?.id === 'inbox_switch'}
                onChangeMode={props.onChangeInboxMode}
                onChangeBuildTab={props.onChangeBuildTab}
                onSelectProject={(id) => props.onSelectProject(id)}
                onToggleDailyTask={props.onToggleDailyTask}
                onToggleShoppingItem={props.onToggleShoppingItem}
                onToggleSopStep={props.onToggleSopStep}
                onAddQuickShopping={props.onAddQuickShopping}
              />
            )}
            {activeTab === 'history' && (
              <PhoneHistoryTab
                entries={state.history}
                onRevertEntry={props.onRevertHistory}
              />
            )}
            {activeTab === 'settings' && (
              <PhoneSettingsTab
                state={state}
                zone={props.settingsZone}
                spotlightReadiness={spotlight?.id === 'readiness_card'}
                spotlightPtt={spotlight?.id === 'ptt_status'}
                spotlightPlaces={spotlight?.id === 'places_radius'}
                onChangeZone={props.onChangeSettingsZone}
                onGrantReadiness={props.onGrantReadiness}
                onChangeAudioRoute={props.onChangeAudioRoute}
                onChangePlaceRadius={props.onChangePlaceRadius}
                onPlaySystemSound={props.onPlaySystemSound}
              />
            )}
          </div>

          {/* 4-Tab Bottom Navigation Bar (58px exact height matching V3) */}
          <nav
            aria-label="Nawigacja w symulatorze telefonu"
            className="h-[58px] shrink-0 bg-[#0E1014] border-t border-[#2E3340] grid grid-cols-4"
          >
            {(
              [
                { id: 'assistant', label: 'Meister' },
                { id: 'inbox', label: 'Skrzynka', icon: ClipboardList },
                { id: 'history', label: 'Historia', icon: Clock },
                { id: 'settings', label: 'Ustawienia', icon: Wrench },
              ] as const
            ).map((item) => {
              const active = activeTab === item.id;
              const Icon = 'icon' in item ? item.icon : null;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => props.onChangeTab(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold cursor-pointer transition-colors ${
                    active ? 'text-[#FF9F1C]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 inset-x-3 h-0.5 wp-brand-gradient rounded-full"
                    />
                  )}
                  <span className="relative inline-flex items-center">
                    {item.id === 'assistant' ? (
                      <MeisterCapIcon className="w-[21px] h-[21px]" />
                    ) : (
                      Icon && <Icon className="w-4 h-4" aria-hidden="true" />
                    )}
                    {item.id === 'inbox' && state.inboxBadge > 0 && (
                      <span className="absolute -top-1.5 -right-3.5 min-w-[16px] h-[16px] px-1 rounded-md wp-brand-gradient font-mono text-[9.5px] font-bold flex items-center justify-center">
                        {state.inboxBadge}
                      </span>
                    )}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Bottom-sheet Quick Options inside phone */}
          <PhoneQuickOptionsSheet
            open={props.gearOpen}
            onClose={() => props.onSetGearOpen(false)}
            autoListen={state.autoListenAfterReply}
            onToggleAutoListen={props.onToggleAutoListen}
            voiceLanguage={state.voiceLanguage}
            onToggleLanguage={props.onToggleLanguage}
            micSource={state.micSource}
            onToggleMicSource={props.onToggleMicSource}
            soundMuted={props.soundMuted}
            onToggleMute={props.onToggleMute}
            ttsSpeed={state.ttsSpeed}
            onChangeSpeed={props.onChangeTtsSpeed}
            onOpenSettings={() => {
              props.onChangeSettingsZone('hardware');
              props.onChangeTab('settings');
            }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={props.onResetDemo}
        className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-[#94A3B8] hover:text-[#FF9F1C] transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Resetuj stan telefonu demo</span>
      </button>
    </div>
  );
}
