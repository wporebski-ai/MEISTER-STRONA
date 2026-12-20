import { BetaAndDownloadSection } from './components/BetaAndDownloadSection';
import { MoviePlayerCard } from './components/MoviePlayerCard';
import { Navbar } from './components/Navbar';
import { PhoneSimulatorFrame } from './components/phone/PhoneSimulatorFrame';
import { SimpleHowItWorksSection } from './components/SimpleHowItWorksSection';
import { TechnicalDetailsAccordion } from './components/TechnicalDetailsAccordion';
import { TryItYourselfSection } from './components/TryItYourselfSection';
import { WakeTriggersSection } from './components/WakeTriggersSection';
import { DEMO_SCENARIOS } from './data/scenariosData';
import { usePhoneSimulator } from './hooks/usePhoneSimulator';
import type {
  AssistantDayMode,
  AudioRouteTarget,
  SimReadinessState,
  SimTab,
} from './types/showcase';

export function App() {
  const sim = usePhoneSimulator();

  const handleChangeTab = (tab: SimTab) => {
    sim.setActiveTab(tab);
    if (tab === 'inbox') {
      sim.setPhoneState((prev) => ({ ...prev, inboxBadge: 0 }));
    }
  };

  return (
    <div className="min-h-screen bg-[#13151A] text-[#F8FAFC] meister-grid-bg">
      <Navbar
        soundMuted={sim.soundMuted}
        onToggleMute={() => sim.setSoundMuted((m) => !m)}
      />

      <main id="start">
        {/* Clean 1-sentence Hero + Phone & 2-voice Auto-Film centerpiece */}
        <section
          id="pokaz-glosowy"
          className="mx-auto max-w-[1140px] px-4 sm:px-6 pt-7 sm:pt-11 pb-12"
        >
          <div className="max-w-3xl space-y-3 mb-7 sm:mb-9">
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#F8FAFC]">
              Mówisz z budowy —{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF9F1C] via-[#FBBF24] to-[#F97316]">
                Meister sam układa zakupy, pomiary i przypomina o terminach.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-[#94A3B8] max-w-2xl leading-relaxed">
              Ręce zostają na robocie, a telefon w kieszeni. Kliknij poniżej i posłuchaj, jak to działa w praktyce.
            </p>
          </div>

          <div
            id="pokaz-scena"
            className="grid lg:grid-cols-[400px_minmax(0,1fr)] gap-7 xl:gap-10 items-start scroll-mt-20"
          >
            {/* On mobile: MoviePlayerCard sits FIRST so "Zobacz jak to działa" + subtitles are immediately visible */}
            <div className="order-1 lg:order-2">
              <MoviePlayerCard
                scenarios={DEMO_SCENARIOS}
                movieMode={sim.movieMode}
                moviePhase={sim.moviePhase}
                activeScenarioIndex={sim.activeScenarioIndex}
                activeScenario={sim.activeScenario}
                completedSceneIds={sim.completedSceneIds}
                isPaused={sim.isPaused}
                soundMuted={sim.soundMuted}
                onStartAutoFilm={sim.startAutoFilm}
                onSelectScene={(sc) => sim.playSingleScene(sc, false)}
                onTogglePause={sim.togglePause}
                onNextScene={sim.nextScene}
                onInspectResult={sim.handleInspectResult}
              />
            </div>

            <div className="order-2 lg:order-1 lg:sticky lg:top-20">
              <PhoneSimulatorFrame
                state={sim.phoneState}
                scenarios={DEMO_SCENARIOS}
                activeScenarioId={sim.activeScenario?.id ?? null}
                activeTab={sim.activeTab}
                inboxMode={sim.inboxMode}
                buildTab={sim.buildTab}
                settingsZone={sim.settingsZone}
                gearOpen={sim.gearOpen}
                scenePickerOpen={sim.scenePickerOpen}
                mood={sim.mood}
                viseme={sim.viseme}
                mouthLevel={sim.mouthLevel}
                isSpeaking={sim.isSpeaking}
                isBusy={sim.isPlaying}
                soundMuted={sim.soundMuted}
                timerNowMs={sim.timerNowMs}
                onChangeTab={handleChangeTab}
                onChangeInboxMode={sim.setInboxMode}
                onChangeBuildTab={sim.setBuildTab}
                onChangeSettingsZone={sim.setSettingsZone}
                onSetGearOpen={sim.setGearOpen}
                onSetScenePickerOpen={sim.setScenePickerOpen}
                onSelectScenario={(sc) => sim.playSingleScene(sc, false)}
                onToggleMute={() => sim.setSoundMuted((m) => !m)}
                onResetDemo={sim.resetDemo}
                onSelectDayMode={(mode: AssistantDayMode) =>
                  sim.setPhoneState((prev) => ({ ...prev, dayMode: mode }))
                }
                onSelectProject={(projectId) =>
                  sim.setPhoneState((prev) => ({ ...prev, activeProjectId: projectId }))
                }
                onTogglePauseSession={() =>
                  sim.setPhoneState((prev) =>
                    prev.activeSession
                      ? {
                          ...prev,
                          activeSession: {
                            ...prev.activeSession,
                            paused: !prev.activeSession.paused,
                          },
                        }
                      : prev
                  )
                }
                onStopSession={() =>
                  sim.setPhoneState((prev) => {
                    if (!prev.activeSession) return prev;
                    const mins = Math.max(
                      1,
                      Math.round((Date.now() - prev.activeSession.startedAtMs) / 60000)
                    );
                    return {
                      ...prev,
                      activeSession: null,
                      completedSessions: [
                        { ...prev.activeSession, running: false, durationMinutes: mins },
                        ...prev.completedSessions,
                      ],
                    };
                  })
                }
                onToggleLanguage={() =>
                  sim.setPhoneState((prev) => ({
                    ...prev,
                    voiceLanguage: prev.voiceLanguage === 'pl' ? 'de' : 'pl',
                  }))
                }
                onToggleAutoListen={() =>
                  sim.setPhoneState((prev) => ({
                    ...prev,
                    autoListenAfterReply: !prev.autoListenAfterReply,
                  }))
                }
                onToggleMicSource={() =>
                  sim.setPhoneState((prev) => ({
                    ...prev,
                    micSource: prev.micSource === 'phone' ? 'auto_headset' : 'phone',
                  }))
                }
                onChangeTtsSpeed={(speed) =>
                  sim.setPhoneState((prev) => ({ ...prev, ttsSpeed: speed }))
                }
                onToggleDailyTask={(id) =>
                  sim.setPhoneState((prev) => ({
                    ...prev,
                    dailyTasks: prev.dailyTasks.map((t) =>
                      t.id === id ? { ...t, done: !t.done } : t
                    ),
                  }))
                }
                onToggleShoppingItem={(id) =>
                  sim.setPhoneState((prev) => ({
                    ...prev,
                    shopping: prev.shopping.map((i) =>
                      i.id === id ? { ...i, done: !i.done } : i
                    ),
                  }))
                }
                onToggleSopStep={(sopId, stepId) =>
                  sim.setPhoneState((prev) => ({
                    ...prev,
                    sops: prev.sops.map((s) =>
                      s.id === sopId
                        ? {
                            ...s,
                            steps: s.steps.map((st) =>
                              st.id === stepId ? { ...st, done: !st.done } : st
                            ),
                          }
                        : s
                    ),
                  }))
                }
                onAddQuickShopping={(projectId, name) =>
                  sim.setPhoneState((prev) => ({
                    ...prev,
                    shopping: [
                      ...prev.shopping,
                      {
                        id: `manual-${Date.now()}`,
                        projectId,
                        name,
                        quantity: 1,
                        unit: 'szt.',
                        done: false,
                        source: 'field_agent',
                      },
                    ],
                  }))
                }
                onRevertHistory={(id) =>
                  sim.setPhoneState((prev) => {
                    const entry = prev.history.find((h) => h.id === id);
                    if (!entry?.snapshotBefore || entry.reverted) return prev;
                    return {
                      ...prev,
                      ...entry.snapshotBefore,
                      history: prev.history.map((h) =>
                        h.id === id ? { ...h, reverted: true } : h
                      ),
                      lastScenarioNote: `Cofnięto zmianę: „${entry.summary}”.`,
                    };
                  })
                }
                onGrantReadiness={(key: keyof SimReadinessState) =>
                  sim.setPhoneState((prev) => ({
                    ...prev,
                    readiness: { ...prev.readiness, [key]: true },
                  }))
                }
                onChangeAudioRoute={(route: AudioRouteTarget) =>
                  sim.setPhoneState((prev) => ({
                    ...prev,
                    audioRoute: route,
                    micSource: route === 'car_hfp' ? 'phone' : 'auto_headset',
                  }))
                }
                onChangePlaceRadius={(placeId, radiusM) =>
                  sim.setPhoneState((prev) => ({
                    ...prev,
                    savedPlaces: prev.savedPlaces.map((p) =>
                      p.id === placeId ? { ...p, radiusM } : p
                    ),
                  }))
                }
                onPlaySystemSound={sim.playSystemSound}
                onListenBanner={sim.handleListenBanner}
                onDismissBanner={() =>
                  sim.setPhoneState((prev) => ({ ...prev, unreadBanner: null }))
                }
              />
            </div>
          </div>
        </section>

        <TryItYourselfSection
          scenarios={DEMO_SCENARIOS}
          activeScenarioId={sim.activeScenario?.id ?? null}
          isPlaying={sim.isPlaying}
          completedSceneIds={sim.completedSceneIds}
          onPlayScene={(sc) => sim.playSingleScene(sc, true)}
        />

        <SimpleHowItWorksSection />

        <WakeTriggersSection />

        <BetaAndDownloadSection />

        <TechnicalDetailsAccordion
          onPlaySystemSound={sim.playSystemSound}
          systemSoundActive={sim.systemSoundActive}
        />
      </main>

      <footer className="border-t border-[#2E3340]/80 bg-[#0E1014]">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/brand/meister-avatar-96.png"
              alt=""
              width={32}
              height={32}
              loading="lazy"
              className="w-8 h-8 rounded-lg border border-[#2E3340] object-cover"
            />
            <div className="leading-tight">
              <p className="font-display font-bold text-[#F8FAFC]">Meister</p>
              <p className="text-[11px]">Głosowy asystent na budowę i do ogrodu</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-[11px]">Projekt i wykonanie</span>
            <img
              src="/assets/brand/wp-logo-128.png"
              alt="WP"
              width={40}
              height={40}
              loading="lazy"
              className="w-10 h-10 rounded-xl border border-[#2E3340] object-cover"
            />
          </div>
        </div>
      </footer>
    </div>
  );
}
