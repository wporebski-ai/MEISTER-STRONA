import { ArrowDown, ShieldCheck, Smartphone, Zap } from 'lucide-react';
import { BetaAndDownloadSection } from './components/BetaAndDownloadSection';
import { GuidedTourSection } from './components/GuidedTourSection';
import { HardwareEcosystemSection } from './components/HardwareEcosystemSection';
import { HowToTalkSection } from './components/HowToTalkSection';
import { Navbar } from './components/Navbar';
import { PhoneSimulatorFrame } from './components/phone/PhoneSimulatorFrame';
import { ScenarioDeckPanel } from './components/ScenarioDeckPanel';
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
        <section className="mx-auto max-w-[1220px] px-4 sm:px-6 pt-8 sm:pt-12 pb-14">
          <div className="max-w-3xl space-y-4 mb-8 sm:mb-10">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FF9F1C]/15 border border-[#FF9F1C]/45 text-[#FDE68A] font-bold">
                <Zap className="w-3 h-3 text-[#FF9F1C]" aria-hidden="true" />
                <span>Wydanie V3 Testers · Bursztyn &amp; Czerń</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1E2129] border border-[#2E3340] text-[#94A3B8]">
                <Smartphone className="w-3 h-3 text-[#FF9F1C]" aria-hidden="true" />
                <span>Interaktywny telefon 1:1 bez logowania</span>
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#F8FAFC]">
              Głosowy asystent do roboty w terenie.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF9F1C] via-[#FBBF24] to-[#F97316]">
                Ręce wolne, łeb spokojny.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#94A3B8] max-w-2xl leading-relaxed">
              Telefon siedzi w kieszeni, mówisz przez guzik Zello BLE albo słuchawkę BT. Meister rozkłada Zakupy, Zakres prac, Terminy, Stoper, Mapy i Meldunki miejsc dokładnie tam, gdzie ich szukasz — poniżej masz żywy ekran aplikacji do przeklikania.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="#beta-pobierz"
                className="min-h-[44px] px-5 rounded-2xl wp-brand-gradient text-xs sm:text-sm font-bold inline-flex items-center gap-2"
              >
                <span>Pobierz meister.apk / Beta</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#przewodnik"
                className="min-h-[44px] px-5 rounded-2xl bg-[#1E2129] border border-[#2E3340] hover:border-[#FF9F1C]/60 text-xs sm:text-sm font-bold text-[#F8FAFC] inline-flex items-center gap-2"
              >
                <span>Przewodnik krok po kroku</span>
              </a>
            </div>
          </div>

          <div className="grid lg:grid-cols-[410px_minmax(0,1fr)] gap-8 xl:gap-10 items-start">
            <div className="lg:sticky lg:top-20">
              <PhoneSimulatorFrame
                state={sim.phoneState}
                activeTab={sim.activeTab}
                inboxMode={sim.inboxMode}
                buildTab={sim.buildTab}
                settingsZone={sim.settingsZone}
                gearOpen={sim.gearOpen}
                mood={sim.mood}
                viseme={sim.viseme}
                mouthLevel={sim.mouthLevel}
                isSpeaking={sim.isSpeaking}
                isBusy={sim.isBusy}
                soundMuted={sim.soundMuted}
                timerNowMs={sim.timerNowMs}
                spotlight={sim.spotlight}
                onDismissSpotlight={() => sim.setSpotlight(null)}
                onChangeTab={handleChangeTab}
                onChangeInboxMode={sim.setInboxMode}
                onChangeBuildTab={sim.setBuildTab}
                onChangeSettingsZone={sim.setSettingsZone}
                onSetGearOpen={sim.setGearOpen}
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
                onSubmitLocalText={sim.handleSubmitLocalText}
                onTriggerNextScenario={sim.triggerNextScenario}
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

            <ScenarioDeckPanel
              scenarios={DEMO_SCENARIOS}
              activeScenarioId={sim.activeScenarioId}
              isBusy={sim.isBusy}
              lastScenarioNote={sim.phoneState.lastScenarioNote}
              lastScenarioInspect={sim.phoneState.lastScenarioInspect}
              uploadedVoiceName={sim.uploadedVoice?.name ?? null}
              onRunScenario={(sc) => void sim.runScenario(sc)}
              onInspectResult={sim.handleInspectResult}
              onPttGesture={sim.handlePttGesture}
              onUploadAudioSample={sim.handleUploadAudioSample}
              onReplayUploadedSample={sim.handleReplayUploadedSample}
            />
          </div>
        </section>

        <GuidedTourSection
          activeSpotlightId={sim.spotlight?.id ?? null}
          onFocusSpotlight={sim.handleFocusSpotlight}
        />

        <HowToTalkSection onRunScenarioById={sim.runScenarioById} />

        <HardwareEcosystemSection />

        <BetaAndDownloadSection />
      </main>

      <footer className="border-t border-[#2E3340]/80 bg-[#0E1014]">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 py-7 flex flex-wrap items-center justify-between gap-3 text-xs text-[#94A3B8]">
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#FF9F1C]" aria-hidden="true" />
            <span>
              Meister · osobna strona pokazowa na Vercel (0 zużycia limitów Gemini/TTS)
            </span>
          </p>
          <p className="font-mono text-[11px]">
            Paleta: 02 · Industrialny Bursztyn &amp; Czerń
          </p>
        </div>
      </footer>
    </div>
  );
}
