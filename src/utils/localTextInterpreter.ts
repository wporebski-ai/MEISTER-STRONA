import { currentTimeHhMm, takeSimSnapshot } from '../data/initialPhoneState';
import type { SimPhoneState } from '../types/showcase';

export interface LocalInterpretResult {
  nextState: SimPhoneState;
  reply: string;
  expectsReply: boolean;
}

/**
 * Lightweight zero-API local responder ONLY for the free-text demo box inside the
 * interactive phone simulator (never calls Gemini, 0 quota spent).
 */
export function interpretDemoTextLocally(
  prev: SimPhoneState,
  rawInput: string,
  nowMs = Date.now()
): LocalInterpretResult {
  const text = rawInput.trim();
  const lower = text.toLowerCase();
  const timeLabel = currentTimeHhMm(nowMs);
  const stamp = `${nowMs}-kbd`;
  const snapshotBefore = takeSimSnapshot(prev);

  // Silence / goodbye commands close mic
  if (/(dzięki|dzieki|koniec|na razie|spokój|spokoj|cisza)/.test(lower)) {
    const reply = 'Jasne, wyłączam mikrofon. Daj znać jak będę potrzebny.';
    return {
      reply,
      expectsReply: false,
      nextState: {
        ...prev,
        messages: [
          ...prev.messages,
          { id: `u-${stamp}`, sender: 'user', text, timeLabel, channel: 'screen' },
          {
            id: `a-${stamp}`,
            sender: 'assistant',
            text: reply,
            timeLabel,
            channel: 'screen',
            expectsReply: false,
          },
        ],
        lastScenarioNote: 'Wykryto zakończenie rozmowy — mikrofon zostaje zamknięty.',
      },
    };
  }

  // Break command (also understands learned slang "szlug")
  if (/(przerw|szlug|kawa|obiad)/.test(lower)) {
    const minMatch = lower.match(/(\d+)\s*min/);
    const mins = minMatch ? Number(minMatch[1]) : 15;
    const reply = `Włączam przerwę na ${mins} min${minMatch ? ' z budzikiem końca.' : '.'}`;
    return {
      reply,
      expectsReply: false,
      nextState: {
        ...prev,
        activeSession: {
          id: `sess-${nowMs}`,
          projectId: prev.activeProjectId ?? 'rubi',
          taskTitle: `Przerwa (${mins} min)`,
          kind: 'break',
          startedAtMs: nowMs,
          plannedBreakMinutes: mins,
          running: true,
          paused: false,
        },
        messages: [
          ...prev.messages,
          { id: `u-${stamp}`, sender: 'user', text, timeLabel, channel: 'screen' },
          {
            id: `a-${stamp}`,
            sender: 'assistant',
            text: reply,
            timeLabel,
            channel: 'screen',
            opBadge: `Przerwa ${mins} min`,
            expectsReply: false,
          },
        ],
        history: [
          {
            id: `h-${stamp}`,
            timestampLabel: timeLabel,
            channel: 'Ekran',
            summary: `Uruchomiono Przerwę (${mins} min).`,
            reverted: false,
            snapshotBefore,
          },
          ...prev.history,
        ],
        lastScenarioNote: 'Szuflada stopera wysunęła się u dołu sceny w trybie Przerwa.',
      },
    };
  }

  // Shopping add command
  if (/(dopisz|kup|dodaj|brakuje|worek|work|cement|klej|rur|tarc)/.test(lower)) {
    const qtyMatch = lower.match(/(\d+)\s*(worków|workow|worki|szt|m|t|kg)?/);
    const qty = qtyMatch ? Number(qtyMatch[1]) : 1;
    const unit = qtyMatch?.[2]?.replace('workow', 'worków') || 'szt.';
    const cleanName = text
      .replace(/^(dopisz|dodaj|kup|brakuje)\s+/i, '')
      .replace(/\s+(u\s+rubiego|u\s+kowalskiego)/i, '')
      .trim() || 'Materiał z budowy';
    const targetProjectId = lower.includes('kowalsk') ? 'kowalski' : prev.activeProjectId || 'rubi';
    const targetLabel = prev.projects.find((p) => p.id === targetProjectId)?.clientName ?? 'Rubi';
    const reply = `Dopisane do Zakupów (${targetLabel}): ${cleanName}.`;
    return {
      reply,
      expectsReply: false,
      nextState: {
        ...prev,
        activeProjectId: targetProjectId,
        shopping: [
          ...prev.shopping,
          {
            id: `shop-kbd-${nowMs}`,
            projectId: targetProjectId,
            name: cleanName,
            quantity: qty,
            unit,
            done: false,
            source: 'field_agent',
          },
        ],
        messages: [
          ...prev.messages,
          { id: `u-${stamp}`, sender: 'user', text, timeLabel, channel: 'screen' },
          {
            id: `a-${stamp}`,
            sender: 'assistant',
            text: reply,
            timeLabel,
            channel: 'screen',
            opBadge: `Zakupy · ${targetLabel}`,
            expectsReply: false,
          },
        ],
        history: [
          {
            id: `h-${stamp}`,
            timestampLabel: timeLabel,
            channel: 'Ekran',
            summary: `Dopisano „${cleanName}” do Zakupów (${targetLabel}).`,
            reverted: false,
            snapshotBefore,
          },
          ...prev.history,
        ],
        inboxBadge: prev.inboxBadge + 1,
        lastScenarioNote: `Pozycja trafiła do Skrzynki → Budowy (${targetLabel}) → Zakupy.`,
      },
    };
  }

  // Fallback demo reply (asks user & opens Auto-listen)
  const reply = `W tej pokazówce działam bez API (0 zł). Wrzuciłem „${text.slice(0, 48)}” do Planu dnia — kliknij też gotowe scenariusze obok, żeby zobaczyć pełne automatyzacje.`;
  return {
    reply,
    expectsReply: false,
    nextState: {
      ...prev,
      dailyTasks: [
        { id: `d-kbd-${nowMs}`, title: text.slice(0, 80), dayOffset: 0, done: false },
        ...prev.dailyTasks,
      ],
      messages: [
        ...prev.messages,
        { id: `u-${stamp}`, sender: 'user', text, timeLabel, channel: 'screen' },
        {
          id: `a-${stamp}`,
          sender: 'assistant',
          text: reply,
          timeLabel,
          channel: 'screen',
          opBadge: 'Plan dnia (demo offline)',
          expectsReply: false,
        },
      ],
      history: [
        {
          id: `h-${stamp}`,
          timestampLabel: timeLabel,
          channel: 'Ekran',
          summary: `Dodano demo zadanie na Plan dnia: „${text.slice(0, 50)}”.`,
          reverted: false,
          snapshotBefore,
        },
        ...prev.history,
      ],
      inboxBadge: prev.inboxBadge + 1,
      lastScenarioNote: 'Wpis trafił lokalnie do zakładki Dziś i Kalendarz.',
    },
  };
}
