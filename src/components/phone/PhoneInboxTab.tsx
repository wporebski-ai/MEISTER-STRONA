import { useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  ChevronDown,
  Circle,
  ClipboardCheck,
  Clock,
  Download,
  FileJson,
  Plus,
  ShoppingCart,
  Wrench,
} from 'lucide-react';
import { buildProjectExportJsonV1 } from '../../data/initialPhoneState';
import type {
  BuildCategoryTab,
  ContextTag,
  InboxMode,
  SimPhoneState,
} from '../../types/showcase';

interface PhoneInboxTabProps {
  state: SimPhoneState;
  mode: InboxMode;
  buildTab: BuildCategoryTab;
  spotlightSwitch?: boolean;
  onChangeMode: (mode: InboxMode) => void;
  onChangeBuildTab: (tab: BuildCategoryTab) => void;
  onSelectProject: (projectId: string) => void;
  onToggleDailyTask: (id: string) => void;
  onToggleShoppingItem: (id: string) => void;
  onToggleSopStep: (sopId: string, stepId: string) => void;
  onAddQuickShopping: (projectId: string, name: string) => void;
}

const WEEK_DAYS = [
  { offset: 0, label: 'Dziś', num: '20' },
  { offset: 1, label: 'Jutro', num: '21' },
  { offset: 2, label: 'Wt', num: '22' },
  { offset: 3, label: 'Śr', num: '23' },
  { offset: 4, label: 'Czw', num: '24' },
];

export function PhoneInboxTab({
  state,
  mode,
  buildTab,
  spotlightSwitch,
  onChangeMode,
  onChangeBuildTab,
  onSelectProject,
  onToggleDailyTask,
  onToggleShoppingItem,
  onToggleSopStep,
  onAddQuickShopping,
}: PhoneInboxTabProps) {
  const [selectedDay, setSelectedDay] = useState(0);
  const [tagFilter, setTagFilter] = useState<'all' | ContextTag>('all');
  const [jsonPreview, setJsonPreview] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');

  const activeProjects = state.projects.filter((p) => p.status === 'active');
  const closedProjects = state.projects.filter((p) => p.status === 'closed');
  const selectedProjId =
    state.activeProjectId && activeProjects.some((p) => p.id === state.activeProjectId)
      ? state.activeProjectId
      : activeProjects[0]?.id ?? 'draft';

  const visibleDaily = state.dailyTasks.filter(
    (t) => t.dayOffset === selectedDay && (tagFilter === 'all' || t.tag === tagFilter)
  );
  const visibleReminders = state.reminders.filter(
    (r) => r.dayOffset === selectedDay && (tagFilter === 'all' || r.tag === tagFilter)
  );

  const projectShopping = state.shopping.filter((i) => i.projectId === selectedProjId);
  const projectScope = state.scope.filter((s) => s.projectId === selectedProjId);
  const projectSessions = state.completedSessions.filter((s) => s.projectId === selectedProjId);

  const handleDownloadJson = () => {
    const content = buildProjectExportJsonV1(state, selectedProjId);
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meister-${selectedProjId}-v1.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#13151A] text-[#F8FAFC]">
      <div className="px-3 pt-3 pb-2 space-y-2.5 border-b border-[#2E3340] shrink-0">
        {/* 2-Mode root segmented tablist */}
        <div
          role="tablist"
          aria-label="Tryby Skrzynki"
          className={`grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0E1014] border border-[#2E3340] ${
            spotlightSwitch ? 'spotlight-ring' : ''
          }`}
        >
          <button
            type="button"
            role="tab"
            id="inbox-root-today"
            aria-selected={mode === 'today'}
            onClick={() => onChangeMode('today')}
            className={`amber-underline-tab min-h-[38px] rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
              mode === 'today'
                ? 'wp-brand-gradient'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Dziś i Kalendarz
          </button>
          <button
            type="button"
            role="tab"
            id="inbox-root-work"
            aria-selected={mode === 'work'}
            onClick={() => onChangeMode('work')}
            className={`amber-underline-tab min-h-[38px] rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
              mode === 'work'
                ? 'wp-brand-gradient'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Budowy
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto studio-scroll px-3 py-3 space-y-3 text-xs">
        {mode === 'today' ? (
          <div role="tabpanel" aria-labelledby="inbox-root-today" className="space-y-3">
            {/* Compact week strip */}
            <div className="grid grid-cols-5 gap-1">
              {WEEK_DAYS.map((d) => {
                const active = selectedDay === d.offset;
                const count =
                  state.dailyTasks.filter((t) => !t.done && t.dayOffset === d.offset).length +
                  state.reminders.filter((r) => !r.done && r.dayOffset === d.offset).length;
                return (
                  <button
                    key={d.offset}
                    type="button"
                    onClick={() => setSelectedDay(d.offset)}
                    className={`rounded-xl py-1.5 border flex flex-col items-center cursor-pointer ${
                      active
                        ? 'bg-[#FF9F1C]/18 border-[#FF9F1C]/60 text-[#FDE68A]'
                        : 'bg-[#1E2129] border-[#2E3340] text-[#94A3B8]'
                    }`}
                  >
                    <span className="text-[9.5px] uppercase">{d.label}</span>
                    <span className="font-mono font-bold text-xs text-[#F8FAFC]">{d.num}</span>
                    <span className="text-[9px] font-mono text-[#FF9F1C]">{count > 0 ? count : '·'}</span>
                  </button>
                );
              })}
            </div>

            {/* Context tag filters */}
            <div className="flex items-center gap-1 flex-wrap">
              {(['all', '#auto', '#dom', '#firma'] as const).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setTagFilter(tag)}
                  className={`px-2 py-1 rounded-lg border text-[10px] font-mono cursor-pointer ${
                    tagFilter === tag
                      ? 'bg-[#FF9F1C]/20 border-[#FF9F1C]/55 text-[#FDE68A]'
                      : 'bg-[#1E2129] border-[#2E3340] text-[#94A3B8]'
                  }`}
                >
                  {tag === 'all' ? 'Wszystkie' : tag}
                </button>
              ))}
            </div>

            {/* Daily Plan */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Plan dnia ({visibleDaily.length})
              </p>
              {visibleDaily.length === 0 ? (
                <p className="rounded-xl bg-[#1E2129]/60 border border-[#2E3340] px-3 py-2 text-[11px] text-[#94A3B8]">
                  Brak spraw na ten filtr.
                </p>
              ) : (
                visibleDaily.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onToggleDailyTask(task.id)}
                    className="w-full text-left rounded-xl bg-[#1E2129] border border-[#2E3340] hover:border-[#FF9F1C]/45 px-2.5 py-2 flex items-start gap-2 cursor-pointer"
                  >
                    {task.done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#FF9F1C] shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#94A3B8] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[11.5px] ${task.done ? 'line-through text-[#94A3B8]' : 'text-[#F8FAFC]'}`}>
                        {task.title}
                      </span>
                      {task.tag && (
                        <span className="inline-block mt-0.5 text-[9.5px] font-mono text-[#FF9F1C]">
                          {task.tag}
                        </span>
                      )}
                    </span>
                  </button>
                ))
              )}
            </div>

            {/* Timed Reminders */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
                <BellRing className="w-3 h-3 text-[#FF9F1C]" aria-hidden="true" />
                <span>Terminy zegarowe ({visibleReminders.length})</span>
              </p>
              {visibleReminders.length === 0 ? (
                <p className="rounded-xl bg-[#1E2129]/60 border border-[#2E3340] px-3 py-2 text-[11px] text-[#94A3B8]">
                  Brak terminów z godziną.
                </p>
              ) : (
                visibleReminders.map((rem) => (
                  <div
                    key={rem.id}
                    className="rounded-xl bg-[#1E2129] border border-[#FF9F1C]/35 px-2.5 py-2 space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[11.5px] text-[#F8FAFC] truncate">
                        {rem.title}
                      </span>
                      <span className="font-mono font-bold text-[11px] text-[#FF9F1C] shrink-0">
                        {rem.timeLabel}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#94A3B8] font-mono">
                      {rem.remindBeforeMinutes
                        ? `Podwójny budzik: −${rem.remindBeforeMinutes} min + ${rem.timeLabel}`
                        : `Alarm pilny: ${rem.timeLabel}`}
                      {rem.tag ? ` · ${rem.tag}` : ''}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div role="tabpanel" aria-labelledby="inbox-root-work" className="space-y-3">
            {/* Project switcher + JSON v1.0 export */}
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Wybierz budowę"
                value={selectedProjId}
                onChange={(e) => {
                  onSelectProject(e.target.value);
                  setJsonPreview(null);
                }}
                className="flex-1 min-w-0 min-h-[36px] rounded-xl bg-[#1E2129] border border-[#2E3340] px-2.5 text-[11.5px] font-semibold text-[#F8FAFC]"
              >
                {activeProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.clientName} — {p.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  setJsonPreview((cur) =>
                    cur ? null : buildProjectExportJsonV1(state, selectedProjId)
                  )
                }
                title="Podgląd kontraktu JSON v1.0 dla kosztorysanta"
                className="min-h-[36px] px-2.5 rounded-xl bg-[#1E2129] border border-[#FF9F1C]/45 text-[#FDE68A] inline-flex items-center gap-1 text-[10px] font-mono font-bold cursor-pointer shrink-0"
              >
                <FileJson className="w-3.5 h-3.5" aria-hidden="true" />
                <span>JSON</span>
              </button>
            </div>

            {jsonPreview && (
              <div className="rounded-xl bg-[#0E1014] border border-[#FF9F1C]/40 p-2 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#FDE68A]">
                  <span>ProjectExportContractV1 (1.0)</span>
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="inline-flex items-center gap-1 text-[#FF9F1C] cursor-pointer"
                  >
                    <Download className="w-3 h-3" aria-hidden="true" />
                    <span>Pobierz</span>
                  </button>
                </div>
                <pre className="max-h-32 overflow-auto studio-scroll text-[9.5px] text-[#94A3B8] font-mono leading-snug">
                  {jsonPreview}
                </pre>
              </div>
            )}

            {/* 4 build category tabs */}
            <div role="tablist" aria-label="Kategorie budowy" className="grid grid-cols-4 gap-1">
              {(
                [
                  { id: 'shopping', label: 'Zakupy', icon: ShoppingCart },
                  { id: 'scope', label: 'Pomiary', icon: Wrench },
                  { id: 'timer', label: 'Stoper', icon: Clock },
                  { id: 'sop', label: 'SOP', icon: ClipboardCheck },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={buildTab === id}
                  onClick={() => onChangeBuildTab(id)}
                  className={`amber-underline-tab min-h-[36px] rounded-lg border text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                    buildTab === id
                      ? 'bg-[#FF9F1C]/16 border-[#FF9F1C]/50 text-[#FDE68A]'
                      : 'bg-[#1E2129] border-[#2E3340] text-[#94A3B8]'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {buildTab === 'shopping' && (
              <div className="space-y-1.5">
                {projectShopping.length === 0 ? (
                  <p className="rounded-xl bg-[#1E2129]/60 border border-[#2E3340] px-3 py-2.5 text-[11px] text-[#94A3B8]">
                    Lista zakupów jest pusta — włącz scenkę „Zakupy w biegu” albo dopisz coś niżej.
                  </p>
                ) : (
                  projectShopping.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleShoppingItem(item.id)}
                      className="w-full text-left rounded-xl bg-[#1E2129] border border-[#2E3340] px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        {item.done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#FF9F1C] shrink-0" aria-hidden="true" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#94A3B8] shrink-0" aria-hidden="true" />
                        )}
                        <span className={`truncate text-[11.5px] ${item.done ? 'line-through text-[#94A3B8]' : ''}`}>
                          {item.name}
                        </span>
                      </span>
                      <span className="font-mono text-[11px] font-bold text-[#FDE68A] shrink-0">
                        {item.quantity} {item.unit}
                      </span>
                    </button>
                  ))
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newItemName.trim()) return;
                    onAddQuickShopping(selectedProjId, newItemName.trim());
                    setNewItemName('');
                  }}
                  className="flex gap-1.5 pt-1"
                >
                  <input
                    type="text"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder="Dodaj ręcznie (np. rękawice)"
                    className="flex-1 min-w-0 min-h-[34px] rounded-xl bg-[#0E1014] border border-[#2E3340] px-2.5 text-[11px]"
                  />
                  <button
                    type="submit"
                    aria-label="Dodaj pozycję zakupów"
                    className="min-h-[34px] px-2.5 rounded-xl wp-brand-gradient font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </form>
              </div>
            )}

            {buildTab === 'scope' && (
              <div className="space-y-1.5">
                {projectScope.length === 0 ? (
                  <p className="rounded-xl bg-[#1E2129]/60 border border-[#2E3340] px-3 py-2.5 text-[11px] text-[#94A3B8]">
                    Brak pomiarów — włącz scenkę „Obmiar pod wycenę”, żeby zobaczyć zapis u Nowaka.
                  </p>
                ) : (
                  projectScope.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl bg-[#1E2129] border border-[#2E3340] px-2.5 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-medium truncate">{s.title}</p>
                        <p className="text-[9.5px] font-mono text-[#94A3B8]">
                          source: {s.source}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-[11px] text-[#FF9F1C] shrink-0">
                        {s.measure}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {buildTab === 'timer' && (
              <div className="space-y-2">
                {state.activeSession ? (
                  <div className="rounded-xl bg-[#FF9F1C]/14 border border-[#FF9F1C]/45 px-3 py-2.5">
                    <p className="text-[10px] font-mono uppercase text-[#FF9F1C]">Aktywna sesja</p>
                    <p className="font-bold text-[12px]">{state.activeSession.taskTitle}</p>
                  </div>
                ) : (
                  <p className="rounded-xl bg-[#1E2129]/60 border border-[#2E3340] px-3 py-2.5 text-[11px] text-[#94A3B8]">
                    Stoper nie leci — włącz scenkę „Stoper i tempo”, żeby zobaczyć przełączenie pracy.
                  </p>
                )}
                {projectSessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="rounded-xl bg-[#1E2129] border border-[#2E3340] px-2.5 py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-[11px] truncate">{sess.taskTitle}</span>
                    <span className="font-mono text-[11px] text-[#FDE68A] shrink-0">
                      {sess.durationMinutes ?? 0} min
                    </span>
                  </div>
                ))}
              </div>
            )}

            {buildTab === 'sop' && (
              <div className="space-y-2">
                {state.sops.length === 0 ? (
                  <p className="rounded-xl bg-[#1E2129]/60 border border-[#2E3340] px-3 py-2.5 text-[11px] text-[#94A3B8]">
                    Tu trafiają własne checklisty powtarzalnych prac (SOP) zapisywane głosem w aplikacji.
                  </p>
                ) : (
                  state.sops.map((sop) => (
                    <div
                      key={sop.id}
                      className="rounded-xl bg-[#1E2129] border border-[#FF9F1C]/35 p-2.5 space-y-1.5"
                    >
                      <p className="text-[11.5px] font-bold text-[#FDE68A]">{sop.title}</p>
                      {sop.steps.map((step) => (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => onToggleSopStep(sop.id, step.id)}
                          className="w-full text-left flex items-start gap-1.5 text-[11px] cursor-pointer"
                        >
                          {step.done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9F1C] shrink-0 mt-0.5" aria-hidden="true" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-[#94A3B8] shrink-0 mt-0.5" aria-hidden="true" />
                          )}
                          <span className={step.done ? 'line-through text-[#94A3B8]' : 'text-[#F8FAFC]'}>
                            {step.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Collapsed closed projects at bottom (matching V3 spec) */}
            <details className="rounded-xl bg-[#0E1014] border border-[#2E3340] px-2.5 py-2">
              <summary className="cursor-pointer text-[11px] font-semibold text-[#94A3B8] flex items-center justify-between list-none">
                <span>Zakończone ({closedProjects.length})</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </summary>
              <div className="pt-2 space-y-1">
                {closedProjects.map((p) => (
                  <div key={p.id} className="text-[11px] text-[#94A3B8]">
                    {p.clientName} — {p.name}
                  </div>
                ))}
              </div>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
