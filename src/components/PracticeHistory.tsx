import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  formatQuantityWithUnit,
  VEGETABLE_CATEGORIES,
} from '../data/vegetables';
import { PrepAttempt, PrepUnit, VegetableId } from '../types/prep';
import { formatAttemptDate, formatClock } from '../utils/time';

interface PracticeHistoryProps {
  attempts: PrepAttempt[];
  onDeleteAttempt: (id: string) => void;
  onClearAllAttempts: () => void;
}

interface BatchBenchmark {
  key: string;
  vegetableName: string;
  taskName: string;
  quantity: number;
  unit: PrepUnit;
  lastAttempt: PrepAttempt;
  personalBest: PrepAttempt;
  attemptCount: number;
}

export const PracticeHistory: React.FC<PracticeHistoryProps> = ({
  attempts,
  onDeleteAttempt,
  onClearAllAttempts,
}) => {
  const [vegFilter, setVegFilter] = useState<'all' | VegetableId>('all');
  const [taskFilter, setTaskFilter] = useState<string>('all');
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

  const availableTasks = useMemo(() => {
    if (vegFilter === 'all') {
      return VEGETABLE_CATEGORIES.flatMap((v) =>
        v.tasks.map((t) => ({
          id: t.id,
          label: `${v.name} — ${t.name}`,
        }))
      );
    }
    const veg = VEGETABLE_CATEGORIES.find((v) => v.id === vegFilter);
    return veg
      ? veg.tasks.map((t) => ({ id: t.id, label: t.name }))
      : [];
  }, [vegFilter]);

  const handleVegetableFilterChange = (nextVeg: 'all' | VegetableId) => {
    setVegFilter(nextVeg);
    setTaskFilter('all');
  };

  const filteredAttempts = useMemo(() => {
    return attempts.filter((a) => {
      if (vegFilter !== 'all' && a.vegetableId !== vegFilter) return false;
      if (taskFilter !== 'all' && a.taskId !== taskFilter) return false;
      return true;
    });
  }, [attempts, vegFilter, taskFilter]);

  // Comparable benchmarks grouped strictly by (vegetableId, taskId, quantity, unit)
  const benchmarks = useMemo<BatchBenchmark[]>(() => {
    const groups = new Map<string, PrepAttempt[]>();
    for (const attempt of filteredAttempts) {
      const key = `${attempt.vegetableId}::${attempt.taskId}::${attempt.quantity}::${attempt.unit}`;
      const list = groups.get(key) ?? [];
      list.push(attempt);
      groups.set(key, list);
    }

    const result: BatchBenchmark[] = [];
    for (const [key, list] of groups.entries()) {
      // attempts are already ordered newest-first
      const lastAttempt = list[0];
      const personalBest = list.reduce((best, curr) =>
        curr.actualSeconds < best.actualSeconds ? curr : best
      );
      result.push({
        key,
        vegetableName: lastAttempt.vegetableName,
        taskName: lastAttempt.taskName,
        quantity: lastAttempt.quantity,
        unit: lastAttempt.unit,
        lastAttempt,
        personalBest,
        attemptCount: list.length,
      });
    }
    return result;
  }, [filteredAttempts]);

  return (
    <section aria-labelledby="practice-history-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2
            id="practice-history-heading"
            className="text-2xl font-bold text-slate-900 tracking-tight"
          >
            Practice History
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Most recent attempts first · Benchmarks compare matching task,
            quantity, and unit
          </p>
        </div>

        {attempts.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmClear ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-700">
                  Clear all history?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllAttempts();
                    setConfirmClear(false);
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold transition-colors"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
              >
                Clear History
              </button>
            )}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="history-veg-filter"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              Filter by Vegetable
            </label>
            <select
              id="history-veg-filter"
              value={vegFilter}
              onChange={(e) =>
                handleVegetableFilterChange(
                  e.target.value as 'all' | VegetableId
                )
              }
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-base sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
            >
              <option value="all">All Vegetables</option>
              {VEGETABLE_CATEGORIES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="history-task-filter"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              Filter by Prep Task
            </label>
            <select
              id="history-task-filter"
              value={taskFilter}
              onChange={(e) => setTaskFilter(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-base sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
            >
              <option value="all">All Prep Tasks</option>
              {availableTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Comparable Benchmarks (Last Attempt & Personal Best for matching task + qty + unit) */}
      {benchmarks.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-base font-bold text-slate-900">
            Last Attempt & Personal Best (Comparable Batches)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {benchmarks.map((b) => (
              <div
                key={b.key}
                className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {b.taskName}
                  </div>
                  <div className="text-xs text-slate-600">
                    {b.vegetableName} ·{' '}
                    {formatQuantityWithUnit(b.quantity, b.unit)} ·{' '}
                    {b.attemptCount}{' '}
                    {b.attemptCount === 1 ? 'attempt' : 'attempts'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <div className="text-xs text-slate-500">Last Attempt</div>
                    <div className="font-mono-tabular text-base font-bold text-slate-900">
                      {formatClock(b.lastAttempt.actualSeconds)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Personal Best</div>
                    <div className="font-mono-tabular text-base font-bold text-green-700">
                      {formatClock(b.personalBest.actualSeconds)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Attempts List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {filteredAttempts.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-base font-semibold text-slate-900">
              {attempts.length === 0
                ? 'No practice attempts saved yet'
                : 'No attempts match these filters'}
            </p>
            <p className="text-sm text-slate-600 mt-1">
              {attempts.length === 0
                ? 'Choose a vegetable, set a target time, and press Start and Finish to log your first prep attempt.'
                : 'Try selecting a different vegetable or prep task filter.'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Vegetable</th>
                    <th className="py-3 px-4">Prep Task</th>
                    <th className="py-3 px-4">Quantity</th>
                    <th className="py-3 px-4">Target</th>
                    <th className="py-3 px-4">Actual</th>
                    <th className="py-3 px-4">Result</th>
                    <th className="py-3 px-4 text-right">
                      <span className="sr-only">Delete</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAttempts.map((attempt) => (
                    <tr key={attempt.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {formatAttemptDate(attempt.createdAt)}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                        {attempt.vegetableName}
                      </td>
                      <td className="py-3 px-4 text-slate-800">
                        {attempt.taskName}
                      </td>
                      <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                        {formatQuantityWithUnit(attempt.quantity, attempt.unit)}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-slate-700 whitespace-nowrap">
                        {attempt.targetSeconds !== null
                          ? formatClock(attempt.targetSeconds)
                          : '—'}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular font-bold text-slate-900 whitespace-nowrap">
                        {formatClock(attempt.actualSeconds)}
                      </td>
                      <td
                        className={`py-3 px-4 font-semibold whitespace-nowrap ${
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
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteAttempt(attempt.id)}
                          aria-label={`Delete ${attempt.taskName} attempt`}
                          className="p-2 text-slate-400 hover:text-amber-700 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredAttempts.map((attempt) => (
                <div key={attempt.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-base font-bold text-slate-900">
                        {attempt.taskName}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {attempt.vegetableName} ·{' '}
                        {formatQuantityWithUnit(attempt.quantity, attempt.unit)}{' '}
                        · {formatAttemptDate(attempt.createdAt)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteAttempt(attempt.id)}
                      aria-label={`Delete ${attempt.taskName} attempt`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400 hover:text-amber-700 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-baseline justify-between gap-3 pt-1">
                    <div className="flex items-baseline gap-4 text-sm">
                      <span>
                        <span className="text-slate-500">Target: </span>
                        <strong className="font-mono-tabular text-slate-900">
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

                    <div
                      className={`text-sm font-bold ${
                        attempt.status === 'over'
                          ? 'text-amber-700'
                          : attempt.status === 'under' ||
                              attempt.status === 'on-target'
                            ? 'text-green-700'
                            : 'text-slate-600'
                      }`}
                    >
                      {attempt.resultText}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
