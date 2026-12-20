import { useCallback, useEffect, useRef, useState } from 'react';
import { createInitialPhoneState, currentTimeHhMm } from '../data/initialPhoneState';
import { DEMO_SCENARIOS } from '../data/scenariosData';
import type {
  BuildCategoryTab,
  DemoScenario,
  InboxMode,
  MouthViseme,
  PhoneSpotlightTarget,
  ScenarioInspectTarget,
  SettingsZoneId,
  SimMood,
  SimPhoneState,
  SimTab,
} from '../types/showcase';
import { interpretDemoTextLocally } from '../utils/localTextInterpreter';
import {
  buildVisemeTimelineFromText,
  checkOptionalAudioExists,
  playWalkieEarcon,
  startAudioElementLipSync,
} from '../utils/visemeSimulator';

/**
 * Coordinates the interactive phone simulator state, viseme/audio lip-sync playback,
 * virtual Zello BLE gestures, local voice-sample preview, and guided spotlight tour.
 */
export function usePhoneSimulator() {
  const [phoneState, setPhoneState] = useState<SimPhoneState>(() => createInitialPhoneState());
  const [activeTab, setActiveTab] = useState<SimTab>('assistant');
  const [inboxMode, setInboxMode] = useState<InboxMode>('today');
  const [buildTab, setBuildTab] = useState<BuildCategoryTab>('shopping');
  const [settingsZone, setSettingsZone] = useState<SettingsZoneId>('hardware');
  const [gearOpen, setGearOpen] = useState(false);

  const [mood, setMood] = useState<SimMood>('idle');
  const [viseme, setViseme] = useState<MouthViseme>('closed');
  const [mouthLevel, setMouthLevel] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [spotlight, setSpotlight] = useState<PhoneSpotlightTarget | null>(null);
  const [timerNowMs, setTimerNowMs] = useState(() => Date.now());
  const [uploadedVoice, setUploadedVoice] = useState<{ name: string; url: string } | null>(null);

  const scenarioIdxRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopLipSyncRef = useRef<(() => void) | null>(null);

  const clearPlayback = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
    if (stopLipSyncRef.current) {
      stopLipSyncRef.current();
      stopLipSyncRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsSpeaking(false);
    setMouthLevel(0);
    setViseme('closed');
    setIsBusy(false);
  }, []);

  useEffect(() => clearPlayback, [clearPlayback]);

  useEffect(() => {
    return () => {
      if (uploadedVoice?.url) URL.revokeObjectURL(uploadedVoice.url);
    };
  }, [uploadedVoice]);

  useEffect(() => {
    if (!phoneState.activeSession || phoneState.activeSession.paused) return;
    const id = window.setInterval(() => setTimerNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [phoneState.activeSession]);

  const scheduleTimer = (fn: () => void, ms: number) => {
    timersRef.current.push(window.setTimeout(fn, ms));
  };

  const animateVisemesFromText = useCallback(
    (text: string, durationMs: number, onDone: () => void) => {
      const scaledDuration = Math.max(1000, Math.round(durationMs / phoneState.ttsSpeed));
      const frames = buildVisemeTimelineFromText(text, scaledDuration);
      setIsSpeaking(true);
      setMood('speaking');
      for (const frame of frames) {
        scheduleTimer(() => {
          setViseme(frame.viseme);
          setMouthLevel(frame.mouthLevel);
        }, frame.atMs);
      }
      scheduleTimer(() => {
        setIsSpeaking(false);
        setViseme('closed');
        setMouthLevel(0);
        onDone();
      }, scaledDuration + 40);
    },
    [phoneState.ttsSpeed]
  );

  const playRealAudioWithLipSync = useCallback(
    (url: string, fallbackText: string, onDone: () => void) => {
      if (soundMuted) {
        animateVisemesFromText(fallbackText, 1900, onDone);
        return;
      }
      const audio = new Audio(url);
      audio.playbackRate = phoneState.ttsSpeed;
      audioRef.current = audio;
      setIsSpeaking(true);
      setMood('speaking');

      stopLipSyncRef.current = startAudioElementLipSync(audio, (v, lvl) => {
        setViseme(v);
        setMouthLevel(lvl);
      });

      const stopAndClear = () => {
        if (stopLipSyncRef.current) {
          stopLipSyncRef.current();
          stopLipSyncRef.current = null;
        }
      };

      const finish = () => {
        stopAndClear();
        setIsSpeaking(false);
        setViseme('closed');
        setMouthLevel(0);
        onDone();
      };

      const fallback = () => {
        stopAndClear();
        animateVisemesFromText(fallbackText, 1900, onDone);
      };

      audio.addEventListener('ended', finish, { once: true });
      audio.addEventListener('error', fallback, { once: true });
      audio.play().catch(fallback);
    },
    [animateVisemesFromText, phoneState.ttsSpeed, soundMuted]
  );

  const runScenario = useCallback(
    async (scenario: DemoScenario) => {
      clearPlayback();
      setActiveTab('assistant');
      setGearOpen(false);
      setSpotlight(null);
      setActiveScenarioId(scenario.id);
      setIsBusy(true);

      playWalkieEarcon('start', soundMuted);
      setMood('listening');
      const hasScenarioMp3 = !soundMuted && (await checkOptionalAudioExists(scenario.audioSlotUrl));

      scheduleTimer(() => {
        playWalkieEarcon('end', soundMuted);
        setMood('thinking');

        scheduleTimer(() => {
          const nowMs = Date.now();
          setPhoneState((prev) => scenario.applyMutation(prev, nowMs));
          setTimerNowMs(nowMs);

          const afterReply = () => {
            if (scenario.expectsReplyAfter && phoneState.autoListenAfterReply) {
              playWalkieEarcon('start', soundMuted);
              setMood('listening');
              scheduleTimer(() => {
                playWalkieEarcon('end', soundMuted);
                setMood('okSmile');
                setIsBusy(false);
                scheduleTimer(() => setMood('idle'), 1800);
              }, 1150);
            } else {
              setMood('okSmile');
              setIsBusy(false);
              scheduleTimer(() => setMood('idle'), 1600);
            }
          };

          if (scenario.systemSoundUrl && !soundMuted) {
            playRealAudioWithLipSync(scenario.systemSoundUrl, scenario.meisterReply, afterReply);
          } else if (hasScenarioMp3) {
            playRealAudioWithLipSync(scenario.audioSlotUrl, scenario.meisterReply, afterReply);
          } else {
            const spoken = scenario.followUpReply
              ? `${scenario.meisterReply} ${scenario.followUpReply}`
              : scenario.meisterReply;
            animateVisemesFromText(spoken, Math.min(3400, Math.max(1800, spoken.length * 36)), afterReply);
          }
        }, 550);
      }, 650);
    },
    [
      animateVisemesFromText,
      clearPlayback,
      phoneState.autoListenAfterReply,
      playRealAudioWithLipSync,
      soundMuted,
    ]
  );

  const handleListenBanner = () => {
    const banner = phoneState.unreadBanner;
    if (!banner) return;
    clearPlayback();
    setActiveTab('assistant');
    setIsBusy(true);
    setPhoneState((prev) => ({
      ...prev,
      unreadBanner: null,
      messages: [
        ...prev.messages,
        {
          id: `readout-${Date.now()}`,
          sender: 'assistant',
          text: banner.readoutText,
          timeLabel: currentTimeHhMm(),
          channel: 'system',
          opBadge: 'Odsłuch ręczny (ADR-0004)',
        },
      ],
    }));
    playRealAudioWithLipSync(banner.soundUrl, banner.readoutText, () => {
      animateVisemesFromText(banner.readoutText, 2400, () => {
        setIsBusy(false);
        setMood('idle');
      });
    });
  };

  const handlePttGesture = (gesture: 'single' | 'hold' | 'double') => {
    if (gesture === 'double') {
      if (phoneState.unreadBanner) {
        handleListenBanner();
      } else {
        const s4 = DEMO_SCENARIOS.find((s) => s.id === 'scenario-04');
        if (s4) void runScenario(s4);
      }
      return;
    }
    clearPlayback();
    setActiveTab('assistant');
    setIsBusy(true);
    playWalkieEarcon('start', soundMuted);
    setMood('listening');
    const note =
      gesture === 'single'
        ? '1× krótki klik (<0,35 s): nagrywanie bez trzymania palca — samo ucina ~1,5 s po ciszy.'
        : 'Przytrzymaj (≥0,35 s): klasyczne Walkie-Talkie 0 ms — nie ucina na pauzach!';
    setPhoneState((prev) => ({ ...prev, lastScenarioNote: note, lastScenarioInspect: null }));
    scheduleTimer(() => {
      playWalkieEarcon('end', soundMuted);
      setMood('okSmile');
      setIsBusy(false);
      scheduleTimer(() => setMood('idle'), 1400);
    }, gesture === 'single' ? 1100 : 1500);
  };

  const handleUploadAudioSample = (file: File) => {
    const nextUrl = URL.createObjectURL(file);
    setUploadedVoice({ name: file.name, url: nextUrl });
    setActiveTab('assistant');
    setGearOpen(false);
    clearPlayback();
    setIsBusy(true);
    playRealAudioWithLipSync(nextUrl, 'Próbka głosu', () => {
      setIsBusy(false);
      setMood('okSmile');
      scheduleTimer(() => setMood('idle'), 1400);
    });
  };

  const handleReplayUploadedSample = () => {
    if (!uploadedVoice) return;
    setActiveTab('assistant');
    clearPlayback();
    setIsBusy(true);
    playRealAudioWithLipSync(uploadedVoice.url, uploadedVoice.name, () => {
      setIsBusy(false);
      setMood('okSmile');
      scheduleTimer(() => setMood('idle'), 1400);
    });
  };

  const handleSubmitLocalText = (text: string) => {
    clearPlayback();
    setIsBusy(true);
    setMood('thinking');
    scheduleTimer(() => {
      const res = interpretDemoTextLocally(phoneState, text);
      setPhoneState(res.nextState);
      animateVisemesFromText(res.reply, Math.min(2800, Math.max(1500, res.reply.length * 34)), () => {
        setIsBusy(false);
        setMood('okSmile');
        scheduleTimer(() => setMood('idle'), 1300);
      });
    }, 380);
  };

  const handleInspectResult = (target: ScenarioInspectTarget) => {
    setActiveTab(target.tab);
    if (target.inboxMode) setInboxMode(target.inboxMode);
    if (target.buildTab) setBuildTab(target.buildTab);
    if (target.settingsZone) setSettingsZone(target.settingsZone);
    if (target.tab === 'inbox') {
      setPhoneState((prev) => ({ ...prev, inboxBadge: 0 }));
    }
    document.getElementById('telefon-demo')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleFocusSpotlight = (target: PhoneSpotlightTarget) => {
    setActiveTab(target.tab);
    if (target.inboxMode) setInboxMode(target.inboxMode);
    if (target.buildTab) setBuildTab(target.buildTab);
    if (target.settingsZone) setSettingsZone(target.settingsZone);
    setGearOpen(Boolean(target.openGear));
    setSpotlight(target);
    document.getElementById('telefon-demo')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const resetDemo = () => {
    clearPlayback();
    setPhoneState(createInitialPhoneState());
    setActiveTab('assistant');
    setGearOpen(false);
    setSpotlight(null);
    setActiveScenarioId(null);
    setMood('idle');
  };

  const playSystemSound = (url: string, label: string) => {
    clearPlayback();
    setIsBusy(true);
    setPhoneState((prev) => ({
      ...prev,
      lastScenarioNote: `Odtwarzanie prawdziwego pliku z APK: ${label}.`,
    }));
    playRealAudioWithLipSync(url, label, () => {
      setIsBusy(false);
      setMood('idle');
    });
  };

  const triggerNextScenario = () => {
    const sc = DEMO_SCENARIOS[scenarioIdxRef.current % DEMO_SCENARIOS.length];
    scenarioIdxRef.current += 1;
    void runScenario(sc);
  };

  const runScenarioById = (scenarioId: string) => {
    const found = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
    if (!found) return;
    document.getElementById('telefon-demo')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    void runScenario(found);
  };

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
    mood,
    viseme,
    mouthLevel,
    isSpeaking,
    isBusy,
    soundMuted,
    setSoundMuted,
    activeScenarioId,
    spotlight,
    setSpotlight,
    timerNowMs,
    uploadedVoice,
    runScenario,
    runScenarioById,
    triggerNextScenario,
    handleListenBanner,
    handlePttGesture,
    handleUploadAudioSample,
    handleReplayUploadedSample,
    handleSubmitLocalText,
    handleInspectResult,
    handleFocusSpotlight,
    resetDemo,
    playSystemSound,
  };
}
