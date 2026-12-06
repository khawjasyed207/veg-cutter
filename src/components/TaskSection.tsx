import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  formatQuantityWithUnit,
  PREP_UNITS,
} from '../data/vegetables';
import {
  PrepAttempt,
  PrepTask,
  PrepUnit,
  SavedTarget,
  TaskSelectionPref,
  TaskTimerState,
  VegetableCategory,
} from '../types/prep';
import { makeTargetKey } from '../utils/storage';
import {
  formatAttemptDate,
  formatClock,
  formatDurationWords,
  splitSecondsToMinSec,
} from '../utils/time';

interface TaskSectionProps {
  vegetable: VegetableCategory;
  task: PrepTask;
  pref: TaskSelectionPref;
  savedTargets: Record<string, SavedTarget>;
  timer: TaskTimerState;
  attempts: PrepAttempt[];
  onUpdatePref: (taskId: string, pref: TaskSelectionPref) => void;
  onSaveTarget: (key: string, targetSeconds: number) => void;
  onDeleteTarget: (key: string) => void;
  onStartTimer: (
    taskId: string,
    quantity: string,
    unit: PrepUnit,
    targetSeconds: number | null
  ) => void;
  onPauseTimer: (taskId: string) => void;
  onResumeTimer: (taskId: string) => void;
  onFinishTimer: (
    vegetable: VegetableCategory,
    task: PrepTask
  ) => PrepAttempt | null;
  onResetTimer: (taskId: string) => void;
  onDeleteAttempt: (attemptId: string) => void;
}

export const TaskSection: React.FC<TaskSectionProps> = ({
  vegetable,
  task,
  pref,
  savedTargets,
  timer,
  attempts,
  onUpdatePref,
  onSaveTarget,
  onDeleteTarget,
  onStartTimer,
  onPauseTimer,
  onResumeTimer,
  onFinishTimer,
  onResetTimer,
  onDeleteAttempt,
}) => {
  const isLocked = timer.status === 'running' || timer.status === 'paused';

  const activeQuantityStr = isLocked
    ? timer.lockedQuantity ?? pref.quantity
    : pref.quantity;
  const activeUnit: PrepUnit = isLocked
    ? timer.lockedUnit ?? pref.unit
    : pref.unit;

  const parsedQty = parseFloat(activeQuantityStr);
  const validQty = Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : null;

  const targetKey = validQty
    ? makeTargetKey(task.id, validQty, activeUnit)
    : null;
  const savedTargetEntry = targetKey ? savedTargets[targetKey] : undefined;

  const [minInput, setMinInput] = useState<string>('');
  const [secInput, setSecInput] = useState<string>('');
  const [qtyError, setQtyError] = useState<string>('');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [latestResult, setLatestResult] = useState<PrepAttempt | null>(null);
  const [showAllTaskHistory, setShowAllTaskHistory] = useState<boolean>(false);

  // Sync target inputs when task, quantity, unit, or locked state changes
  useEffect(() => {
    if (isLocked) {
      if (timer.lockedTargetSeconds !== null && timer.lockedTargetSeconds > 0) {
        const split = splitSecondsToMinSec(timer.lockedTargetSeconds);
        setMinInput(split.minutes);
        setSecInput(split.seconds);
      } else {
        setMinInput('');
        setSecInput('');
      }
      return;
    }

    if (savedTargetEntry && savedTargetEntry.targetSeconds > 0) {
      const split = splitSecondsToMinSec(savedTargetEntry.targetSeconds);
      setMinInput(split.minutes);
      setSecInput(split.seconds);
    } else {
      setMinInput('');
      setSecInput('');
    }
  }, [
    task.id,
    activeQuantityStr,
    activeUnit,
    isLocked,
    timer.lockedTargetSeconds,
    savedTargetEntry?.targetSeconds,
  ]);

  // Clear stale result banner if user changes quantity/unit or starts timer
  useEffect(() => {
    if (timer.status === 'running') {
      setLatestResult(null);
    }
  }, [timer.status]);

  // Wall-clock tick while running + immediate sync on tab focus/screen wake
  useEffect(() => {
    if (timer.status !== 'running') {
      return;
    }
    setNowMs(Date.now());
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 200);

    const handleVisibility = () => {
      if (!document.hidden) {
        setNowMs(Date.now());
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleVisibility);
    };
  }, [timer.status, timer.startedAtMs]);

  const elapsedMs = useMemo(() => {
    if (timer.status === 'running' && timer.startedAtMs !== null) {
      return timer.accumulatedMs + Math.max(0, nowMs - timer.startedAtMs);
    }
    return timer.accumulatedMs;
  }, [timer.status, timer.startedAtMs, timer.accumulatedMs, nowMs]);

  const elapsedSeconds = Math.floor(elapsedMs / 1000);
  const displayedSeconds =
    timer.status === 'idle' && latestResult
      ? latestResult.actualSeconds
      : elapsedSeconds;

  const currentTargetSeconds: number | null = useMemo(() => {
    if (isLocked) return timer.lockedTargetSeconds;
    if (minInput.trim() === '' && secInput.trim() === '') return null;
    const mins = minInput.trim() === '' ? 0 : parseInt(minInput, 10);
    const secs = secInput.trim() === '' ? 0 : parseInt(secInput, 10);
    if (!Number.isFinite(mins) || !Number.isFinite(secs)) return null;
    const total = Math.max(0, mins) * 60 + Math.max(0, secs);
    return total > 0 ? total : null;
  }, [isLocked, timer.lockedTargetSeconds, minInput, secInput]);

  // All saved targets for this specific prep task (across any quantity/unit)
  const taskSavedPresets = useMemo(() => {
    const prefix = `${task.id}::`;
    return Object.entries(savedTargets)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, value]) => {
        const parts = key.split('::');
        const qty = parseFloat(parts[1] ?? '1');
        const unit = (parts[2] ?? 'pieces') as PrepUnit;
        return {
          key,
          qty,
          unit,
          targetSeconds: value.targetSeconds,
        };
      })
      .filter((item) => Number.isFinite(item.qty) && item.qty > 0)
      .sort((a, b) => a.unit.localeCompare(b.unit) || a.qty - b.qty);
  }, [savedTargets, task.id]);

  // Task-specific attempts & comparable attempts (matching taskId + quantity + unit)
  const taskAttempts = useMemo(
    () => attempts.filter((a) => a.taskId === task.id),
    [attempts, task.id]
  );

  const comparableAttempts = useMemo(() => {
    if (!validQty) return [];
    return taskAttempts.filter(
      (a) => a.quantity === validQty && a.unit === activeUnit
    );
  }, [taskAttempts, validQty, activeUnit]);

  const lastComparable = comparableAttempts[0] ?? null;

  const personalBest = useMemo(() => {
    if (comparableAttempts.length === 0) return null;
    return comparableAttempts.reduce((best, curr) =>
      curr.actualSeconds < best.actualSeconds ? curr : best
    );
  }, [comparableAttempts]);

  const handleQuantityChange = (nextVal: string) => {
    if (isLocked) return;
    setQtyError('');
    setLatestResult(null);
    onUpdatePref(task.id, { quantity: nextVal, unit: activeUnit });
  };

  const handleStepQuantity = (delta: number) => {
    if (isLocked) return;
    setQtyError('');
    setLatestResult(null);
    const current = validQty ?? 0;
    const step = activeUnit === 'grams' ? 50 : 1;
    const next = Math.max(activeUnit === 'grams' ? 50 : 1, current + delta * step);
    onUpdatePref(task.id, { quantity: String(next), unit: activeUnit });
  };

  const handleUnitChange = (nextUnit: PrepUnit) => {
    if (isLocked) return;
    setQtyError('');
    setLatestResult(null);
    onUpdatePref(task.id, { quantity: activeQuantityStr, unit: nextUnit });
  };

  const persistTargetFromFields = (nextMin: string, nextSec: string) => {
    if (isLocked || !targetKey) return;
    if (nextMin.trim() === '' && nextSec.trim() === '') {
      onDeleteTarget(targetKey);
      return;
    }
    const mins = nextMin.trim() === '' ? 0 : parseInt(nextMin, 10);
    const secs = nextSec.trim() === '' ? 0 : parseInt(nextSec, 10);
    if (!Number.isFinite(mins) || !Number.isFinite(secs)) return;
    const total = Math.max(0, mins) * 60 + Math.max(0, secs);
    if (total > 0) {
      onSaveTarget(targetKey, total);
    } else {
      onDeleteTarget(targetKey);
    }
  };

  const handleMinutesChange = (val: string) => {
    if (isLocked) return;
    const cleaned = val.replace(/[^\d]/g, '').slice(0, 3);
    setMinInput(cleaned);
    persistTargetFromFields(cleaned, secInput);
  };

  const handleSecondsChange = (val: string) => {
    if (isLocked) return;
    const cleaned = val.replace(/[^\d]/g, '').slice(0, 2);
    setSecInput(cleaned);
    persistTargetFromFields(minInput, cleaned);
  };

  const handleTargetBlur = () => {
    if (isLocked) return;
    if (minInput.trim() === '' && secInput.trim() === '') return;
    const mins = minInput.trim() === '' ? 0 : parseInt(minInput, 10);
    const secs = secInput.trim() === '' ? 0 : parseInt(secInput, 10);
    const total = Math.max(0, mins) * 60 + Math.max(0, secs);
    if (total > 0) {
      const normalized = splitSecondsToMinSec(total);
      setMinInput(normalized.minutes);
      setSecInput(normalized.seconds);
      if (targetKey) {
        onSaveTarget(targetKey, total);
      }
    }
  };

  const handleStart = () => {
    if (!validQty) {
      setQtyError('Enter a quantity greater than 0 before starting.');
      return;
    }
    setQtyError('');
    setLatestResult(null);
    onStartTimer(task.id, String(validQty), activeUnit, currentTargetSeconds);
  };

  const handleFinish = () => {
    const attempt = onFinishTimer(vegetable, task);
    if (attempt) {
      setLatestResult(attempt);
    }
  };

  const handleReset = () => {
    setLatestResult(null);
    onResetTimer(task.id);
  };

  const handleTryAgain = () => {
    setLatestResult(null);
    onResetTimer(task.id);
  };

  const liveComparison = useMemo(() => {
    if (currentTargetSeconds === null || currentTargetSeconds <= 0) return null;
    if (timer.status === 'idle' && displayedSeconds === 0) {
      return {
        text: `Target: ${formatClock(currentTargetSeconds)}`,
        tone: 'neutral' as const,
      };
    }
    const diff = displayedSeconds - currentTargetSeconds;
    if (diff < 0) {
      return {
        text: `Target: ${formatClock(currentTargetSeconds)} · ${formatClock(Math.abs(diff))} left`,
        tone: 'under' as const,
      };
    }
    if (diff === 0) {
      return {
        text: `Target: ${formatClock(currentTargetSeconds)} · At target`,
        tone: 'under' as const,
      };
    }
    return {
      text: `Target: ${formatClock(currentTargetSeconds)} · ${formatDurationWords(diff)} over target`,
      tone: 'over' as const,
    };
  }, [currentTargetSeconds, timer.status, displayedSeconds]);

  const visibleTaskHistory = showAllTaskHistory
    ? taskAttempts
    : taskAttempts.slice(0, 5);

  const activeQuantityText = validQty
    ? formatQuantityWithUnit(validQty, activeUnit)
    : 'Set quantity';

  return (
    <article
      id={`task-section-${task.id}`}
      aria-labelledby={`task-title-${task.id}`}
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-xs min-w-0 scroll-mt-20"
    >
      {/* Task Header + Comparable Stats */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-5 border-b border-slate-100">
        <div>
          <h3
            id={`task-title-${task.id}`}
            className="text-xl font-bold text-slate-900 tracking-tight"
          >
            {task.name}
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            {vegetable.name}
            {task.note ? ` · ${task.note}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
          {validQty ? (
            comparableAttempts.length > 0 ? (
              <>
                <span>
                  Last Attempt ({activeQuantityText}):{' '}
                  <strong className="font-mono-tabular text-slate-900">
                    {formatClock(lastComparable!.actualSeconds)}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  Personal Best ({activeQuantityText}):{' '}
                  <strong className="font-mono-tabular text-green-700">
                    {formatClock(personalBest!.actualSeconds)}
                  </strong>
                </span>
              </>
            ) : (
              <span className="text-slate-500">
                No prior attempts for {activeQuantityText}
              </span>
            )
          ) : (
            <span className="text-slate-500">Enter a quantity to compare</span>
          )}
        </div>
      </div>

      {/* Two Panels: Side-by-side on desktop, stacked on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 pt-4 sm:pt-5 items-stretch">
        {/* Panel 1: Standard Time */}
        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 sm:gap-5 min-w-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-base font-bold text-slate-900">
                Standard Time
              </h4>
              {isLocked && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  Locked during attempt
                </span>
              )}
            </div>

            {/* Quantity & Unit */}
            <div className="space-y-2.5">
              <label
                htmlFor={`qty-${task.id}`}
                className="block text-sm font-semibold text-slate-700"
              >
                Quantity & Unit
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStepQuantity(-1)}
                  disabled={isLocked}
                  aria-label={`Decrease quantity for ${task.name}`}
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-300 bg-white text-slate-800 font-bold text-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  −
                </button>
                <input
                  id={`qty-${task.id}`}
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="any"
                  value={activeQuantityStr}
                  disabled={isLocked}
                  onChange={(e) => handleQuantityChange(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-center text-base font-semibold font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700 disabled:bg-slate-100 disabled:text-slate-600"
                  placeholder="1"
                />
                <button
                  type="button"
                  onClick={() => handleStepQuantity(1)}
                  disabled={isLocked}
                  aria-label={`Increase quantity for ${task.name}`}
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-300 bg-white text-slate-800 font-bold text-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  +
                </button>
              </div>

              {qtyError && (
                <p className="text-xs font-medium text-amber-700" role="alert">
                  {qtyError}
                </p>
              )}

              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1"
                role="group"
                aria-label={`Unit for ${task.name}`}
              >
                {PREP_UNITS.map((u) => {
                  const selected = activeUnit === u.value;
                  return (
                    <button
                      key={u.value}
                      type="button"
                      disabled={isLocked}
                      onClick={() => handleUnitChange(u.value)}
                      aria-pressed={selected}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed ${
                        selected
                          ? 'bg-green-700 text-white border-green-700'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {u.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Time Inputs (Minutes & Seconds) */}
            <div className="space-y-2 pt-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-slate-700">
                  Target Time for {activeQuantityText}
                </span>
                {currentTargetSeconds !== null && (
                  <span className="text-xs font-medium text-green-700 font-mono-tabular">
                    Saved ({formatClock(currentTargetSeconds)})
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`min-${task.id}`}
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Minutes
                  </label>
                  <input
                    id={`min-${task.id}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={minInput}
                    disabled={isLocked}
                    onChange={(e) => handleMinutesChange(e.target.value)}
                    onBlur={handleTargetBlur}
                    placeholder="—"
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3 text-center text-lg font-semibold font-mono-tabular text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700 disabled:bg-slate-100 disabled:text-slate-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`sec-${task.id}`}
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Seconds
                  </label>
                  <input
                    id={`sec-${task.id}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={secInput}
                    disabled={isLocked}
                    onChange={(e) => handleSecondsChange(e.target.value)}
                    onBlur={handleTargetBlur}
                    placeholder="—"
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3 text-center text-lg font-semibold font-mono-tabular text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700 disabled:bg-slate-100 disabled:text-slate-600"
                  />
                </div>
              </div>

              <p className="text-xs text-slate-500">
                {currentTargetSeconds !== null
                  ? `Target is remembered automatically for ${task.name.toLowerCase()} · ${activeQuantityText}.`
                  : 'Leave blank or enter your target in minutes and seconds.'}
              </p>
            </div>
          </div>

          {/* Saved Targets Quick Switch for this task */}
          {taskSavedPresets.length > 0 && (
            <div className="pt-3 border-t border-slate-200/80">
              <div className="text-xs font-semibold text-slate-600 mb-2">
                Saved targets for this task
              </div>
              <div className="flex flex-wrap gap-1.5">
                {taskSavedPresets.map((preset) => {
                  const isCurrent =
                    validQty === preset.qty && activeUnit === preset.unit;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      disabled={isLocked}
                      onClick={() =>
                        onUpdatePref(task.id, {
                          quantity: String(preset.qty),
                          unit: preset.unit,
                        })
                      }
                      className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed ${
                        isCurrent
                          ? 'bg-green-50 text-green-800 border-green-300'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-green-600'
                      }`}
                    >
                      {formatQuantityWithUnit(preset.qty, preset.unit)} ·{' '}
                      <span className="font-mono-tabular">
                        {formatClock(preset.targetSeconds)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Panel 2: Actual Time (Stopwatch) */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 sm:gap-5 min-w-0">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-base font-bold text-slate-900">Actual Time</h4>
            <span
              className={`text-sm font-semibold ${
                timer.status === 'running'
                  ? 'text-green-700'
                  : timer.status === 'paused'
                    ? 'text-amber-700'
                    : 'text-slate-500'
              }`}
            >
              {timer.status === 'running'
                ? 'Running'
                : timer.status === 'paused'
                  ? 'Paused'
                  : latestResult
                    ? 'Finished'
                    : 'Ready'}
            </span>
          </div>

          {/* Current Task & Quantity Context + Clock */}
          <div className="text-center py-3 sm:py-4">
            <div className="text-sm font-semibold text-slate-700 mb-2">
              {task.activeVerb} · {activeQuantityText}
            </div>

            <div
              className={`font-mono-tabular text-5xl sm:text-6xl font-bold tracking-tight select-none ${
                liveComparison?.tone === 'over' && (timer.status !== 'idle' || Boolean(latestResult))
                  ? 'text-amber-700'
                  : timer.status === 'running'
                    ? 'text-green-800'
                    : 'text-slate-900'
              }`}
              aria-live="off"
            >
              {formatClock(displayedSeconds)}
            </div>

            <div className="mt-2.5 min-h-[20px] text-sm font-medium">
              {liveComparison ? (
                <span
                  className={
                    liveComparison.tone === 'over' && (timer.status !== 'idle' || Boolean(latestResult))
                      ? 'text-amber-700 font-semibold'
                      : liveComparison.tone === 'under' && (timer.status !== 'idle' || Boolean(latestResult))
                        ? 'text-green-700'
                        : 'text-slate-600'
                  }
                >
                  {liveComparison.text}
                </span>
              ) : (
                <span className="text-slate-500">
                  No target set · Stopwatch counts up
                </span>
              )}
            </div>
          </div>

          {/* Stopwatch Controls */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {timer.status === 'idle' && (
                <button
                  type="button"
                  onClick={handleStart}
                  className="col-span-2 sm:col-span-1 min-h-[52px] sm:min-h-[48px] px-5 py-3 rounded-xl bg-green-700 hover:bg-green-800 text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  Start
                </button>
              )}

              {timer.status === 'running' && (
                <button
                  type="button"
                  onClick={() => onPauseTimer(task.id)}
                  className="col-span-2 sm:col-span-1 min-h-[52px] sm:min-h-[48px] px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
                >
                  <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                  Pause
                </button>
              )}

              {timer.status === 'paused' && (
                <button
                  type="button"
                  onClick={() => onResumeTimer(task.id)}
                  className="col-span-2 sm:col-span-1 min-h-[52px] sm:min-h-[48px] px-5 py-3 rounded-xl bg-green-700 hover:bg-green-800 text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  Resume
                </button>
              )}

              <button
                type="button"
                disabled={timer.status === 'idle'}
                onClick={handleFinish}
                className="min-h-[48px] px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors active:scale-[0.98] disabled:cursor-not-allowed"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                Finish
              </button>

              <button
                type="button"
                disabled={timer.status === 'idle'}
                onClick={handleReset}
                className="min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:bg-slate-50 disabled:text-slate-400 disabled:border-slate-200 text-slate-800 font-semibold text-base flex items-center justify-center gap-2 transition-colors active:scale-[0.98] disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Result Banner After Finishing */}
      {latestResult && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-5 rounded-xl border p-4 sm:p-5 ${
            latestResult.status === 'over'
              ? 'bg-amber-50 border-amber-200'
              : latestResult.status === 'under' || latestResult.status === 'on-target'
                ? 'bg-green-50 border-green-200'
                : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="text-sm font-medium text-slate-700">
                {latestResult.taskName} ·{' '}
                {formatQuantityWithUnit(latestResult.quantity, latestResult.unit)}
              </div>

              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
                <div>
                  <span className="text-xs font-medium text-slate-600 block">
                    Standard Time
                  </span>
                  <span className="font-mono-tabular text-lg font-bold text-slate-900">
                    {latestResult.targetSeconds !== null
                      ? formatClock(latestResult.targetSeconds)
                      : 'Not set'}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-medium text-slate-600 block">
                    Actual Time
                  </span>
                  <span className="font-mono-tabular text-lg font-bold text-slate-900">
                    {formatClock(latestResult.actualSeconds)}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-medium text-slate-600 block">
                    Result
                  </span>
                  <span
                    className={`text-lg font-bold ${
                      latestResult.status === 'over'
                        ? 'text-amber-800'
                        : latestResult.status === 'under' ||
                            latestResult.status === 'on-target'
                          ? 'text-green-800'
                          : 'text-slate-800'
                    }`}
                  >
                    {latestResult.resultText}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTryAgain}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-green-700 hover:bg-green-50 text-slate-900 font-semibold text-sm flex items-center justify-center gap-2 shrink-0 transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Task-specific History */}
      <div className="mt-6 pt-5 border-t border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <h4 className="text-sm font-bold text-slate-900">
              Task History ({taskAttempts.length})
            </h4>
          </div>
          {taskAttempts.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAllTaskHistory((prev) => !prev)}
              className="text-xs font-semibold text-green-700 hover:underline min-h-[32px] px-2"
            >
              {showAllTaskHistory
                ? 'Show latest 5'
                : `Show all ${taskAttempts.length}`}
            </button>
          )}
        </div>

        {taskAttempts.length === 0 ? (
          <p className="text-sm text-slate-500">
            No completed attempts for {task.name} yet. Start the stopwatch and
            press Finish to log your first time.
          </p>
        ) : (
          <>
            {/* Desktop & Tablet Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 px-3">Quantity</th>
                    <th className="py-2 px-3">Standard</th>
                    <th className="py-2 px-3">Actual</th>
                    <th className="py-2 px-3">Result</th>
                    <th className="py-2 pl-2 text-right">
                      <span className="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleTaskHistory.map((attempt) => {
                    const isBestForThisQty =
                      validQty !== null &&
                      attempt.quantity === validQty &&
                      attempt.unit === activeUnit &&
                      personalBest?.id === attempt.id;

                    return (
                      <tr key={attempt.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 pr-3 text-slate-600 whitespace-nowrap">
                          {formatAttemptDate(attempt.createdAt)}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                          {formatQuantityWithUnit(attempt.quantity, attempt.unit)}
                          {isBestForThisQty && (
                            <span className="ml-2 text-xs font-semibold text-green-700">
                              · Personal Best
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono-tabular text-slate-700 whitespace-nowrap">
                          {attempt.targetSeconds !== null
                            ? formatClock(attempt.targetSeconds)
                            : '—'}
                        </td>
                        <td className="py-2.5 px-3 font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                          {formatClock(attempt.actualSeconds)}
                        </td>
                        <td
                          className={`py-2.5 px-3 font-semibold whitespace-nowrap ${
                            attempt.status === 'over'
                              ? 'text-amber-700'
                              : attempt.status === 'under' ||
                                  attempt.status === 'on-target'
                                ? 'text-green-700'
                                : 'text-slate-600'
                          }`}
                        >
                          {attempt.resultText}
                        </td>
                        <td className="py-2.5 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteAttempt(attempt.id)}
                            aria-label={`Delete attempt from ${formatAttemptDate(attempt.createdAt)}`}
                            className="p-2 text-slate-400 hover:text-amber-700 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked History Cards */}
            <div className="sm:hidden divide-y divide-slate-100 border border-slate-100 rounded-xl bg-slate-50/40">
              {visibleTaskHistory.map((attempt) => {
                const isBestForThisQty =
                  validQty !== null &&
                  attempt.quantity === validQty &&
                  attempt.unit === activeUnit &&
                  personalBest?.id === attempt.id;

                return (
                  <div key={attempt.id} className="p-3 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          {formatQuantityWithUnit(attempt.quantity, attempt.unit)}
                          {isBestForThisQty && (
                            <span className="ml-1.5 text-xs font-semibold text-green-700">
                              · Personal Best
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          {formatAttemptDate(attempt.createdAt)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteAttempt(attempt.id)}
                        aria-label={`Delete attempt from ${formatAttemptDate(attempt.createdAt)}`}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-amber-700 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <div className="flex items-baseline gap-3">
                        <span>
                          <span className="text-slate-500">Target: </span>
                          <strong className="font-mono-tabular text-slate-800">
                            {attempt.targetSeconds !== null
                              ? formatClock(attempt.targetSeconds)
                              : '—'}
                          </strong>
                        </span>
                        <span>
                          <span className="text-slate-500">Actual: </span>
                          <strong className="font-mono-tabular text-slate-900">
                            {formatClock(attempt.actualSeconds)}
                          </strong>
                        </span>
                      </div>

                      <span
                        className={`font-semibold ${
                          attempt.status === 'over'
                            ? 'text-amber-700'
                            : attempt.status === 'under' ||
                                attempt.status === 'on-target'
                              ? 'text-green-700'
                              : 'text-slate-600'
                        }`}
                      >
                        {attempt.resultText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </article>
  );
};
