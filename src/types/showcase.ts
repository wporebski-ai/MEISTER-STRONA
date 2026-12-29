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

export type MoviePhase =
  | 'idle'
  | 'human_speaking'
  | 'meister_thinking'
  | 'meister_speaking'
  | 'scene_done'
  | 'film_finished';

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
  timeLabel: string; // e.g. "09:00"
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

export interface DemoScenario {
  id: string;
  number: string;
  icon: string;
  shortTitle: string;
  hint: string;
  humanText: string;
  meisterText: string;
  humanAudioUrl: string;
  meisterAudioUrl: string;
  preReplyMood: SimMood;
  speakingBaseMood: SimMood;
  speakingMidMood?: SimMood;
  endMood: SimMood;
  resultSummaryPl: string;
  inspectTarget: ScenarioInspectTarget;
  prepareBeforeHuman?: (prev: SimPhoneState, nowMs: number) => SimPhoneState;
  applyAfterMeister: (prev: SimPhoneState, nowMs: number) => SimPhoneState;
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

export interface EcosystemReleasesInfo {
  meister: ApkReleaseInfo;
  dzialka: ApkReleaseInfo;
  silnikUrl: string;
}
