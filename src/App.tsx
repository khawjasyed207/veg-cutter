import { useEffect, useMemo, useRef, useState } from 'react';
import { History, Timer } from 'lucide-react';
import { PracticeHistory } from './components/PracticeHistory';
import { TaskSection } from './components/TaskSection';
import { VegetableGrid } from './components/VegetableGrid';
import {
  formatQuantityWithUnit,
  getVegetableById,
  VEGETABLE_CATEGORIES,
} from './data/vegetables';
import {
  PrepAttempt,
  PrepTask,
  PrepUnit,
  SavedTarget,
  TaskSelectionPref,
  TaskTimerState,
  VegetableCategory,
  VegetableId,
} from './types/prep';
import {
  loadAttempts,
  loadSavedTargets,
  loadTaskPrefs,
  loadTimers,
  saveAttempts,
  saveSavedTargets,
  saveTaskPrefs,
  saveTimers,
} from './utils/storage';
import { compareAttemptToTarget } from './utils/time';

type ActiveView = 'timers' | 'history';

const DEFAULT_TIMER: TaskTimerState = {
  status: 'idle',
  startedAtMs: null,
  accumulatedMs: 0,
  lockedQuantity: null,
  lockedUnit: null,
  lockedTargetSeconds: null,
};

const DEFAULT_PREF: TaskSelectionPref = {
  quantity: '1',
  unit: 'pieces',
};

export default function App() {
  const [view, setView] = useState<ActiveView>('timers');
  const [selectedVegId, setSelectedVegId] = useState<VegetableId>('tomato');
  const [savedTargets, setSavedTargets] = useState<Record<string, SavedTarget>>(
    () => loadSavedTargets()
  );
  const [attempts, setAttempts] = useState<PrepAttempt[]>(() => loadAttempts());
  const [timers, setTimers] = useState<Record<string, TaskTimerState>>(() =>
    loadTimers()
  );
  const [taskPrefs, setTaskPrefs] = useState<Record<string, TaskSelectionPref>>(
    () => loadTaskPrefs()
  );

  const tasksSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveSavedTargets(savedTargets);
  }, [savedTargets]);

  useEffect(() => {
    saveAttempts(attempts);
  }, [attempts]);

  useEffect(() => {
    saveTimers(timers);
  }, [timers]);

  useEffect(() => {
    saveTaskPrefs(taskPrefs);
  }, [taskPrefs]);

  const selectedVegetable = useMemo(
    () => getVegetableById(selectedVegId),
    [selectedVegId]
  );

  const activeTimersSummary = useMemo(() => {
    const active: {
      veg: VegetableCategory;
      task: PrepTask;
      timer: TaskTimerState;
    }[] = [];
    for (const veg of VEGETABLE_CATEGORIES) {
      for (const task of veg.tasks) {
        const t = timers[task.id];
        if (t && (t.status === 'running' || t.status === 'paused')) {
          active.push({ veg, task, timer: t });
        }
      }
    }
    return active;
  }, [timers]);

  const handleSelectVegetable = (id: VegetableId) => {
    setSelectedVegId(id);
    setView('timers');
    if (window.innerWidth < 1024 && tasksSectionRef.current) {
      window.setTimeout(() => {
        tasksSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 60);
    }
  };

  const handleUpdatePref = (taskId: string, pref: TaskSelectionPref) => {
    setTaskPrefs((prev) => ({
      ...prev,
      [taskId]: pref,
    }));
  };

  const handleSaveTarget = (key: string, targetSeconds: number) => {
    setSavedTargets((prev) => ({
      ...prev,
      [key]: {
        targetSeconds,
        updatedAt: Date.now(),
      },
    }));
  };

  const handleDeleteTarget = (key: string) => {
    setSavedTargets((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleStartTimer = (
    taskId: string,
    quantity: string,
    unit: PrepUnit,
    targetSeconds: number | null
  ) => {
    setTimers((prev) => ({
      ...prev,
      [taskId]: {
        status: 'running',
        startedAtMs: Date.now(),
        accumulatedMs: 0,
        lockedQuantity: quantity,
        lockedUnit: unit,
        lockedTargetSeconds: targetSeconds,
      },
    }));
  };

  const handlePauseTimer = (taskId: string) => {
    const now = Date.now();
    setTimers((prev) => {
      const current = prev[taskId] ?? DEFAULT_TIMER;
      if (current.status !== 'running') return prev;
      const delta =
        current.startedAtMs !== null ? Math.max(0, now - current.startedAtMs) : 0;
      return {
        ...prev,
        [taskId]: {
          ...current,
          status: 'paused',
          startedAtMs: null,
          accumulatedMs: current.accumulatedMs + delta,
        },
      };
    });
  };

  const handleResumeTimer = (taskId: string) => {
    setTimers((prev) => {
      const current = prev[taskId] ?? DEFAULT_TIMER;
      if (current.status !== 'paused') return prev;
      return {
        ...prev,
        [taskId]: {
          ...current,
          status: 'running',
          startedAtMs: Date.now(),
        },
      };
    });
  };

  const handleFinishTimer = (
    vegetable: VegetableCategory,
    task: PrepTask
  ): PrepAttempt | null => {
    const current = timers[task.id];
    if (!current || current.status === 'idle') return null;

    const now = Date.now();
    const delta =
      current.status === 'running' && current.startedAtMs !== null
        ? Math.max(0, now - current.startedAtMs)
        : 0;
    const totalMs = current.accumulatedMs + delta;
    const actualSeconds = Math.floor(totalMs / 1000);

    const parsedQty = parseFloat(current.lockedQuantity ?? '1');
    const quantity = Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : 1;
    const unit = current.lockedUnit ?? 'pieces';
    const targetSeconds = current.lockedTargetSeconds;

    const comparison = compareAttemptToTarget(actualSeconds, targetSeconds);

    const newAttempt: PrepAttempt = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${now}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: now,
      vegetableId: vegetable.id,
      vegetableName: vegetable.name,
      taskId: task.id,
      taskName: task.name,
      quantity,
      unit,
      targetSeconds,
      actualSeconds,
      diffSeconds: comparison.diffSeconds,
      status: comparison.status,
      resultText: comparison.resultText,
    };

    setAttempts((prev) => [newAttempt, ...prev]);
    setTimers((prev) => ({
      ...prev,
      [task.id]: DEFAULT_TIMER,
    }));

    return newAttempt;
  };

  const handleResetTimer = (taskId: string) => {
    setTimers((prev) => ({
      ...prev,
      [taskId]: DEFAULT_TIMER,
    }));
  };

  const handleDeleteAttempt = (attemptId: string) => {
    setAttempts((prev) => prev.filter((a) => a.id !== attemptId));
  };

  const handleClearAllAttempts = () => {
    setAttempts([]);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 flex flex-col">
      {/* Compact Sticky Top Bar (3 zones, <= 56px height on mobile) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-14 flex items-center justify-between gap-3 sm:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setView('timers');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-base sm:text-xl font-bold tracking-tight text-slate-900 truncate min-w-0"
          >
            Vegetable Prep Timer
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600"
          >
            <button
              type="button"
              onClick={() => setView('timers')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors hover:text-green-800 ${
                view === 'timers'
                  ? 'text-green-800 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Prep Timers
            </button>
            <button
              type="button"
              onClick={() => setView('history')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors hover:text-green-800 ${
                view === 'history'
                  ? 'text-green-800 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Practice History
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            {view === 'timers' ? (
              <button
                type="button"
                onClick={() => setView('history')}
                className="min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <History className="w-4 h-4" aria-hidden="true" />
                <span>
                  History{attempts.length > 0 ? ` (${attempts.length})` : ''}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setView('timers')}
                className="min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <Timer className="w-4 h-4" aria-hidden="true" />
                <span>Prep Timers</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-8 space-y-6 sm:space-y-8 min-w-0">
        {/* Active Timer Quick Switcher (shown if any timer is currently running or paused) */}
        {activeTimersSummary.length > 0 && (
          <div
            aria-label="Active timers"
            className="bg-white border border-green-200 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-2.5"
          >
            <div className="text-xs sm:text-sm font-semibold text-slate-800">
              Active {activeTimersSummary.length === 1 ? 'timer' : 'timers'}:
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeTimersSummary.map(({ veg, task, timer }) => {
                const qty = parseFloat(timer.lockedQuantity ?? '1') || 1;
                const unit = timer.lockedUnit ?? 'pieces';
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => handleSelectVegetable(veg.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap ${
                      timer.status === 'running'
                        ? 'bg-green-50 text-green-800 border-green-300 hover:bg-green-100'
                        : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                    }`}
                  >
                    {task.name} · {formatQuantityWithUnit(qty, unit)} ·{' '}
                    {timer.status === 'running' ? 'Running' : 'Paused'}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {view === 'timers' ? (
          <>
            {/* Intro + 7 Vegetable Cards */}
            <div className="space-y-4 sm:space-y-6">
              <div className="max-w-2xl">
                <h1 className="text-xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                  Practice kitchen prep speed against your target time
                </h1>
                <p className="hidden sm:block text-base text-slate-600 mt-1.5">
                  Select a vegetable below, enter your batch quantity and target
                  time, and time each prep task independently.
                </p>
              </div>

              <VegetableGrid
                vegetables={VEGETABLE_CATEGORIES}
                selectedId={selectedVegId}
                timers={timers}
                onSelect={handleSelectVegetable}
              />
            </div>

            {/* Selected Vegetable's Prep Task Sections */}
            <section
              ref={tasksSectionRef}
              aria-labelledby="selected-veg-tasks-heading"
              className="space-y-4 sm:space-y-5 scroll-mt-16"
            >
              <div className="space-y-3 pt-3 sm:pt-2 border-t border-slate-200">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2
                      id="selected-veg-tasks-heading"
                      className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight"
                    >
                      {selectedVegetable.name} Prep Tasks
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      {selectedVegetable.tasks.length} separate prep{' '}
                      {selectedVegetable.tasks.length === 1 ? 'section' : 'sections'}{' '}
                      with independent targets and stopwatches
                    </p>
                  </div>
                </div>

                {selectedVegetable.tasks.length > 1 && (
                  <div
                    aria-label="Jump to prep task"
                    className="flex flex-wrap gap-1.5"
                  >
                    {selectedVegetable.tasks.map((task) => (
                      <a
                        key={task.id}
                        href={`#task-section-${task.id}`}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-green-700 hover:bg-green-50 text-xs sm:text-sm font-semibold text-slate-800 inline-flex items-center transition-colors"
                      >
                        {task.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {selectedVegetable.tasks.map((task) => (
                  <TaskSection
                    key={task.id}
                    vegetable={selectedVegetable}
                    task={task}
                    pref={taskPrefs[task.id] ?? DEFAULT_PREF}
                    savedTargets={savedTargets}
                    timer={timers[task.id] ?? DEFAULT_TIMER}
                    attempts={attempts}
                    onUpdatePref={handleUpdatePref}
                    onSaveTarget={handleSaveTarget}
                    onDeleteTarget={handleDeleteTarget}
                    onStartTimer={handleStartTimer}
                    onPauseTimer={handlePauseTimer}
                    onResumeTimer={handleResumeTimer}
                    onFinishTimer={handleFinishTimer}
                    onResetTimer={handleResetTimer}
                    onDeleteAttempt={handleDeleteAttempt}
                  />
                ))}
              </div>
            </section>
          </>
        ) : (
          <PracticeHistory
            attempts={attempts}
            onDeleteAttempt={handleDeleteAttempt}
            onClearAllAttempts={handleClearAllAttempts}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Vegetable Prep Timer · Targets and history are saved locally in your
            browser
          </span>
          <button
            type="button"
            onClick={() =>
              setView((prev) => (prev === 'timers' ? 'history' : 'timers'))
            }
            className="font-semibold text-green-700 hover:underline"
          >
            {view === 'timers' ? 'Open Practice History' : 'Back to Prep Timers'}
          </button>
        </div>
      </footer>
    </div>
  );
}
