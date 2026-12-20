export type SimTab = 'assistant' | 'inbox' | 'history' | 'settings';
export type InboxMode = 'today' | 'work';
export type BuildCategoryTab = 'shopping' | 'scope' | 'timer' | 'sop';
export type SettingsZoneId = 'hardware' | 'triggers' | 'places' | 'account';
export type AssistantDayMode = 'normal' | 'work' | 'planning';
export type ContextTag = '#auto' | '#dom' | '#firma';
export type VoiceLanguage = 'pl' | 'de';
export type MicSourceMode = 'auto_headset' | 'phone';
export type AudioRouteTarget = 'car_hfp' | 'bt_headset' | 'phone_speaker';

export type SimMood =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'writing'
  | 'reading'
  | 'speaking'
  | 'okSmile'
  | 'serious'
  | 'question';

export type MouthViseme = 'closed' | 'a' | 'e' | 'f' | 'o' | 's' | 'u';

export interface SimProject {
  id: string;
  name: string;
  clientName: string;
  status: 'active' | 'closed';
  gpsRadiusM?: 50 | 80 | 120;
  siteLabel?: string;
}

export interface SimShoppingItem {
  id: string;
  projectId: string;
  name: string;
  quantity: number;
  unit: string;
  done: boolean;
  source: 'field_agent' | 'estimate_engine';
}

export interface SimScopeItem {
  id: string;
  projectId: string;
  title: string;
  measure: string;
  status: 'open' | 'done';
  source: 'field_agent' | 'estimate_engine';
}

export interface SimDailyTask {
  id: string;
  title: string;
  dayOffset: number; // 0 = dziś, 1 = jutro
  done: boolean;
  tag?: ContextTag;
  projectId?: string;
}

export interface SimTimedReminder {
  id: string;
  title: string;
  dayOffset: number;
  timeLabel: string; // e.g. "10:00"
  remindBeforeMinutes?: number;
  done: boolean;
  tag?: ContextTag;
  projectId?: string;
}

export type WorkSessionKind = 'field_work' | 'planning' | 'break';

export interface SimWorkSession {
  id: string;
  projectId: string;
  taskTitle: string;
  kind: WorkSessionKind;
  startedAtMs: number;
  durationMinutes?: number;
  plannedBreakMinutes?: number;
  running: boolean;
  paused: boolean;
}

export interface SimSopStep {
  id: string;
  text: string;
  done: boolean;
}

export interface SimSop {
  id: string;
  title: string;
  steps: SimSopStep[];
}

export interface SimMapLink {
  title: string;
  subtitle: string;
  url: string;
}

export interface SimChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timeLabel: string;
  channel?: 'screen' | 'ptt' | 'auto_bt' | 'system';
  opBadge?: string;
  mapLinks?: SimMapLink[];
  deviceActionLabel?: string;
  expectsReply?: boolean;
}

export interface SimHistoryEntry {
  id: string;
  timestampLabel: string;
  channel: 'PTT kieszeń' | 'Ekran' | 'Auto BT' | 'Miejsca GPS';
  summary: string;
  reverted: boolean;
  snapshotBefore?: SimStateSnapshot;
}

export interface SimMemoryItem {
  id: string;
  category: 'styl' | 'ekipa' | 'dostawca' | 'preferencje';
  pinned: boolean;
  content: string;
}

export interface SimReadinessState {
  microphone: boolean;
  notifications: boolean;
  bluetooth: boolean;
  location: boolean;
  battery: boolean;
}

export interface SimAndroidBanner {
  id: string;
  tier: 'urgent' | 'advance' | 'daily';
  title: string;
  subtitle: string;
  readoutText: string;
  soundUrl: string;
}

export interface SimSavedPlace {
  id: 'home' | 'office';
  label: string;
  tag: '#dom' | '#firma';
  radiusM: 50 | 80 | 120;
  wifiHint: string;
  bidirectional: boolean;
}

/** Snapshot used by History "Cofnij" (omits history itself to avoid recursion). */
export interface SimStateSnapshot {
  projects: SimProject[];
  activeProjectId: string | null;
  dayMode: AssistantDayMode;
  shopping: SimShoppingItem[];
  scope: SimScopeItem[];
  dailyTasks: SimDailyTask[];
  reminders: SimTimedReminder[];
  sops: SimSop[];
  activeSession: SimWorkSession | null;
  memories: SimMemoryItem[];
}

export interface SimPhoneState extends SimStateSnapshot {
  completedSessions: SimWorkSession[];
  messages: SimChatMessage[];
  history: SimHistoryEntry[];
  savedPlaces: SimSavedPlace[];
  readiness: SimReadinessState;
  defaultAssistantEnabled: boolean;
  bleConnected: boolean;
  audioRoute: AudioRouteTarget;
  micSource: MicSourceMode;
  voiceLanguage: VoiceLanguage;
  autoListenAfterReply: boolean;
  ttsSpeed: number;
  gpsLabel: string | null;
  quietHoursStart: string;
  quietHoursEnd: string;
  unreadBanner: SimAndroidBanner | null;
  inboxBadge: number;
  lastScenarioNote: string | null;
  lastScenarioInspect?: ScenarioInspectTarget | null;
}

export interface ScenarioInspectTarget {
  tab: SimTab;
  inboxMode?: InboxMode;
  buildTab?: BuildCategoryTab;
  settingsZone?: SettingsZoneId;
  label: string;
}

export interface PhoneSpotlightTarget {
  id:
    | 'hud_panel'
    | 'gear_sheet'
    | 'inbox_switch'
    | 'readiness_card'
    | 'ptt_status'
    | 'places_radius'
    | 'mic_bar';
  tab: SimTab;
  inboxMode?: InboxMode;
  buildTab?: BuildCategoryTab;
  settingsZone?: SettingsZoneId;
  openGear?: boolean;
  hintTitle: string;
  hintText: string;
}

export interface ScenarioStep {
  phase: 'user_speaking' | 'thinking' | 'assistant_speaking' | 'follow_up_user' | 'follow_up_assistant';
  durationMs: number;
  mood: SimMood;
  text: string;
  banner?: SimAndroidBanner;
  systemSoundUrl?: string;
}

export interface DemoScenario {
  id: string;
  number: string;
  shortLabel: string;
  badge: string;
  title: string;
  situation: string;
  userUtterance: string;
  meisterReply: string;
  followUpUser?: string;
  followUpReply?: string;
  expectsReplyAfter: boolean;
  underTheHoodNote: string;
  audioSlotUrl: string;
  systemSoundUrl?: string;
  voiceLang?: VoiceLanguage;
  inspectTarget: ScenarioInspectTarget;
  applyMutation: (prev: SimPhoneState, nowMs: number) => SimPhoneState;
}

export interface GuidedTourStep {
  id: string;
  stepNumber: string;
  title: string;
  summary: string;
  details: string;
  buttonLabel: string;
  spotlight: PhoneSpotlightTarget;
}

export interface TalkExample {
  id: string;
  category:
    | 'Zakupy i obmiary'
    | 'Plan i Terminy'
    | 'Stoper i Fajrant'
    | 'W aucie i Mapy'
    | 'Slang i PL/DE'
    | 'Cisza i Auto-nasłuch';
  phrase: string;
  outcome: string;
  listenAfter: boolean;
  scenarioId?: string;
}

export interface ApkReleaseInfo {
  available: boolean;
  downloadUrl: string;
  releasePageUrl: string;
  versionTag: string | null;
  publishedAtIso: string | null;
  sizeMb: string | null;
  repo: string;
}
