import { useCallback, useEffect, useRef, useState } from 'react';
import { createInitialPhoneState, currentTimeHhMm } from '../data/initialPhoneState';
import { DEMO_SCENARIOS } from '../data/scenariosData';
import type {
  BuildCategoryTab,
  DemoScenario,
  InboxMode,
  MouthViseme,
  MoviePhase,
  ScenarioInspectTarget,
  SettingsZoneId,
  SimMood,
  SimPhoneState,
  SimTab,
} from '../types/showcase';
import { buildVisemeTimelineFromText, PersistentShowcaseAudio } from '../utils/visemeSimulator';

export type MovieMode = 'idle' | 'auto_film' | 'single_scene';

/**
 * Coordinates the interactive phone simulator and the mobile-safe two-voice
 * Auto-Film player (1 persistent HTMLAudioElement + AudioContext pipeline).
 */
export function usePhoneSimulator() {
  const [phoneState, setPhoneState] = useState<SimPhoneState>(() => createInitialPhoneState());
  const [activeTab, setActiveTab] = useState<SimTab>('assistant');
  const [inboxMode, setInboxMode] = useState<InboxMode>('today');
  const [buildTab, setBuildTab] = useState<BuildCategoryTab>('shopping');
  const [settingsZone, setSettingsZone] = useState<SettingsZoneId>('hardware');
  const [gearOpen, setGearOpen] = useState(false);
  const [scenePickerOpen, setScenePickerOpen] = useState(false);

  const [mood, setMood] = useState<SimMood>('idle');
  const [viseme, setViseme] = useState<MouthViseme>('closed');
  const [mouthLevel, setMouthLevel] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [timerNowMs, setTimerNowMs] = useState(() => Date.now());

  const [movieMode, setMovieMode] = useState<MovieMode>('idle');
  const [moviePhase, setMoviePhase] = useState<MoviePhase>('idle');
  const [activeScenarioIndex, setActiveScenarioIndex] = useState<number>(-1);
  const [completedSceneIds, setCompletedSceneIds] = useState<string[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [systemSoundActive, setSystemSoundActive] = useState(false);

  const playerRef = useRef<PersistentShowcaseAudio | null>(null);
  const runIdRef = useRef(0);
  const pausedRef = useRef(false);
  const ttsSpeedRef = useRef(phoneState.ttsSpeed);

  const getPlayer = useCallback(() => {
    if (!playerRef.current) {
      playerRef.current = new PersistentShowcaseAudio();
    }
    return playerRef.current;
  }, []);

  useEffect(() => {
    ttsSpeedRef.current = phoneState.ttsSpeed;
    playerRef.current?.setPlaybackRate(phoneState.ttsSpeed);
  }, [phoneState.ttsSpeed]);

  useEffect(() => {
    playerRef.current?.setMuted(soundMuted);
  }, [soundMuted]);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      playerRef.current?.dispose();
      playerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!phoneState.activeSession || phoneState.activeSession.paused) return;
    const id = window.setInterval(() => setTimerNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [phoneState.activeSession]);

  /** Pause-aware, cancelable delay so Pausing freezes cleanly even between clips. */
  const waitMs = useCallback((ms: number, runId: number): Promise<boolean> => {
    return new Promise((resolve) => {
      let remaining = ms;
      const step = 60;
      const tick = () => {
        if (runIdRef.current !== runId) {
          resolve(false);
          return;
        }
        if (!pausedRef.current) {
          remaining -= step;
          if (remaining <= 0) {
            resolve(true);
            return;
          }
        }
        window.setTimeout(tick, step);
      };
      window.setTimeout(tick, Math.min(step, ms));
    });
  }, []);

  /** Fallback silent viseme animation if audio ever fails to decode or play. */
  const runFallbackSpeech = useCallback(
    async (
      text: string,
      withLipSync: boolean,
      runId: number,
      onMidway?: () => void
    ): Promise<boolean> => {
      const scaledMs = Math.max(1800, Math.round((text.length * 44) / ttsSpeedRef.current));
      const frames = buildVisemeTimelineFromText(text, scaledMs);
      let elapsed = 0;
      let frameIdx = 0;
      let midwayFired = false;
      const tickMs = 50;

      while (elapsed < scaledMs) {
        if (runIdRef.current !== runId) return false;
        if (!pausedRef.current) {
          elapsed += tickMs;
          if (onMidway && !midwayFired && elapsed >= 1800) {
            midwayFired = true;
            onMidway();
          }
          if (withLipSync) {
            while (frameIdx + 1 < frames.length && frames[frameIdx + 1].atMs <= elapsed) {
              frameIdx += 1;
            }
            const f = frames[frameIdx];
            if (f) {
              setViseme(f.viseme);
              setMouthLevel(f.mouthLevel);
            }
          }
        } else if (withLipSync) {
          setViseme('closed');
          setMouthLevel(0);
        }
        await new Promise((r) => window.setTimeout(r, tickMs));
      }
      if (withLipSync) {
        setViseme('closed');
        setMouthLevel(0);
      }
      return runIdRef.current === runId;
    },
    []
  );

  const cancelPlayback = useCallback(() => {
    runIdRef.current += 1;
    pausedRef.current = false;
    setIsPaused(false);
    setSystemSoundActive(false);
    playerRef.current?.stop();
    setIsSpeaking(false);
    setViseme('closed');
    setMouthLevel(0);
  }, []);

  const executeSceneSequence = useCallback(
    async (startIndex: number, mode: 'auto_film' | 'single_scene', runId: number) => {
      const player = getPlayer();
      const endIndex = mode === 'auto_film' ? DEMO_SCENARIOS.length - 1 : startIndex;

      for (let idx = startIndex; idx <= endIndex; idx += 1) {
        if (runIdRef.current !== runId) return;
        const sc = DEMO_SCENARIOS[idx];
        if (!sc) break;

        setActiveScenarioIndex(idx);
        setActiveTab('assistant');
        setGearOpen(false);
        setScenePickerOpen(false);

        const startNow = Date.now();
        if (sc.prepareBeforeHuman) {
          setPhoneState((prev) => sc.prepareBeforeHuman!(prev, startNow));
          setTimerNowMs(startNow);
        }

        // Phase 1: Contractor speaks — Meister listens intently
        setMoviePhase('human_speaking');
        setMood('listening');
        setIsSpeaking(false);
        setViseme('closed');
        setMouthLevel(0);

        const humanOutcome = await player.playClip(sc.humanAudioUrl, {
          playbackRate: ttsSpeedRef.current,
          withLipSync: false,
        });
        if (runIdRef.current !== runId) return;
        if (humanOutcome === 'error') {
          const ok = await runFallbackSpeech(sc.humanText, false, runId);
          if (!ok) return;
        }

        // Push contractor bubble as soon as they finish speaking
        const userMsgTime = currentTimeHhMm(Date.now());
        setPhoneState((prev) => ({
          ...prev,
          messages: [
            ...prev.messages,
            {
              id: `m-${sc.number}-u-${Date.now()}`,
              sender: 'user',
              text: sc.humanText,
              timeLabel: userMsgTime,
              channel: 'ptt',
            },
          ],
        }));

        // Phase 2: Short thinking / writing / reading beat
        setMoviePhase('meister_thinking');
        setMood(sc.preReplyMood);
        const afterBeat = await waitMs(320, runId);
        if (!afterBeat) return;

        // Phase 3: Meister responds with real WAV + live AnalyserNode lip-sync
        setMoviePhase('meister_speaking');
        setMood(sc.speakingBaseMood);
        setIsSpeaking(true);

        const onMidway = sc.speakingMidMood
          ? () => {
              if (runIdRef.current === runId && sc.speakingMidMood) {
                setMood(sc.speakingMidMood);
              }
            }
          : undefined;

        const meisterOutcome = await player.playClip(sc.meisterAudioUrl, {
          playbackRate: ttsSpeedRef.current,
          withLipSync: true,
          onFrame: (v, lvl) => {
            if (runIdRef.current !== runId) return;
            setViseme(v);
            setMouthLevel(lvl);
          },
          onMidway,
          midwayMs: 2100,
        });
        if (runIdRef.current !== runId) return;
        if (meisterOutcome === 'error') {
          const ok = await runFallbackSpeech(sc.meisterText, true, runId, onMidway);
          if (!ok) return;
        }

        // Phase 4: Apply phone state changes & show end pose
        setIsSpeaking(false);
        setViseme('closed');
        setMouthLevel(0);

        const finishNow = Date.now();
        setPhoneState((prev) => sc.applyAfterMeister(prev, finishNow));
        setTimerNowMs(finishNow);
        setMood(sc.endMood);
        setCompletedSceneIds((prev) => (prev.includes(sc.id) ? prev : [...prev, sc.id]));
        setMoviePhase('scene_done');

        // Natural breath so the viewer sees the confirmation badge & never hears clipped tail
        const pauseAfterMs = mode === 'auto_film' && idx < endIndex ? 1250 : 220;
        const afterPause = await waitMs(pauseAfterMs, runId);
        if (!afterPause) return;
      }

      if (runIdRef.current !== runId) return;
      if (mode === 'auto_film') {
        setMoviePhase('film_finished');
      }
    },
    [getPlayer, runFallbackSpeech, waitMs]
  );

  /** Starts the full 6-scene two-voice Auto-Film from a clean phone state. */
  const startAutoFilm = useCallback(() => {
    const player = getPlayer();
    // Unlock audio synchronously inside user tap for iOS Safari / Android Chrome
    player.unlock();
    cancelPlayback();
    const runId = runIdRef.current;

    setPhoneState(createInitialPhoneState());
    setCompletedSceneIds([]);
    setMovieMode('auto_film');
    setActiveScenarioIndex(0);
    void executeSceneSequence(0, 'auto_film', runId);
  }, [cancelPlayback, executeSceneSequence, getPlayer]);

  /** Plays a single selected scene (from "Wypróbuj sam" or phone picker). */
  const playSingleScene = useCallback(
    (scenario: DemoScenario, scrollToPhone = false) => {
      const idx = DEMO_SCENARIOS.findIndex((s) => s.id === scenario.id);
      if (idx < 0) return;

      const player = getPlayer();
      player.unlock();
      cancelPlayback();
      const runId = runIdRef.current;

      setMovieMode('single_scene');
      setActiveScenarioIndex(idx);

      if (scrollToPhone) {
        const anchor =
          document.getElementById('pokaz-scena') ?? document.getElementById('telefon-demo');
        anchor?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      void executeSceneSequence(idx, 'single_scene', runId);
    },
    [cancelPlayback, executeSceneSequence, getPlayer]
  );

  const playSceneById = useCallback(
    (scenarioId: string, scrollToPhone = true) => {
      const found = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
      if (found) playSingleScene(found, scrollToPhone);
    },
    [playSingleScene]
  );

  const togglePause = useCallback(() => {
    const player = getPlayer();
    if (pausedRef.current) {
      pausedRef.current = false;
      setIsPaused(false);
      player.resume();
    } else {
      pausedRef.current = true;
      setIsPaused(true);
      player.pause();
    }
  }, [getPlayer]);

  const nextScene = useCallback(() => {
    const player = getPlayer();
    player.unlock();
    const nextIdx = activeScenarioIndex < 0 ? 0 : (activeScenarioIndex + 1) % DEMO_SCENARIOS.length;
    const keepAuto = movieMode === 'auto_film';

    cancelPlayback();
    const runId = runIdRef.current;
    setMovieMode(keepAuto ? 'auto_film' : 'single_scene');
    setActiveScenarioIndex(nextIdx);
    void executeSceneSequence(nextIdx, keepAuto ? 'auto_film' : 'single_scene', runId);
  }, [activeScenarioIndex, cancelPlayback, executeSceneSequence, getPlayer, movieMode]);

  const resetDemo = useCallback(() => {
    cancelPlayback();
    setPhoneState(createInitialPhoneState());
    setActiveTab('assistant');
    setGearOpen(false);
    setScenePickerOpen(false);
    setMovieMode('idle');
    setMoviePhase('idle');
    setActiveScenarioIndex(-1);
    setCompletedSceneIds([]);
    setMood('idle');
  }, [cancelPlayback]);

  const playSystemSound = useCallback(
    (url: string, label: string) => {
      const player = getPlayer();
      player.unlock();
      cancelPlayback();
      const runId = runIdRef.current;

      setSystemSoundActive(true);
      setPhoneState((prev) => ({
        ...prev,
        lastScenarioNote: `Dźwięk z aplikacji: ${label}.`,
      }));
      void player
        .playClip(url, { playbackRate: 1.0, withLipSync: false })
        .finally(() => {
          if (runIdRef.current === runId) {
            setSystemSoundActive(false);
          }
        });
    },
    [cancelPlayback, getPlayer]
  );

  const handleListenBanner = useCallback(() => {
    const banner = phoneState.unreadBanner;
    if (!banner) return;
    setPhoneState((prev) => ({ ...prev, unreadBanner: null }));
    playSystemSound(banner.soundUrl, banner.title);
  }, [phoneState.unreadBanner, playSystemSound]);

  const handleInspectResult = useCallback((target: ScenarioInspectTarget) => {
    setActiveTab(target.tab);
    if (target.inboxMode) setInboxMode(target.inboxMode);
    if (target.buildTab) setBuildTab(target.buildTab);
    if (target.settingsZone) setSettingsZone(target.settingsZone);
    if (target.tab === 'inbox') {
      setPhoneState((prev) => ({ ...prev, inboxBadge: 0 }));
    }
    document.getElementById('telefon-demo')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }, []);

  const activeScenario =
    activeScenarioIndex >= 0 ? (DEMO_SCENARIOS[activeScenarioIndex] ?? null) : null;

  const isPlaying =
    moviePhase === 'human_speaking' ||
    moviePhase === 'meister_thinking' ||
    moviePhase === 'meister_speaking';

  return {
    phoneState,
    setPhoneState,
    activeTab,
    setActiveTab,
    inboxMode,
    setInboxMode,
    buildTab,
    setBuildTab,
    settingsZone,
    setSettingsZone,
    gearOpen,
    setGearOpen,
    scenePickerOpen,
    setScenePickerOpen,
    mood,
    viseme,
    mouthLevel,
    isSpeaking,
    isPlaying,
    isPaused,
    systemSoundActive,
    soundMuted,
    setSoundMuted,
    movieMode,
    moviePhase,
    activeScenarioIndex,
    activeScenario,
    completedSceneIds,
    timerNowMs,
    startAutoFilm,
    playSingleScene,
    playSceneById,
    togglePause,
    nextScene,
    resetDemo,
    playSystemSound,
    handleListenBanner,
    handleInspectResult,
  };
}
