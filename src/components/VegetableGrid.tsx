import React from 'react';
import { TaskTimerState, VegetableCategory, VegetableId } from '../types/prep';
import { VegetableIcon } from './VegetableIcons';

interface VegetableGridProps {
  vegetables: VegetableCategory[];
  selectedId: VegetableId | null;
  timers: Record<string, TaskTimerState>;
  onSelect: (id: VegetableId) => void;
}

export const VegetableGrid: React.FC<VegetableGridProps> = ({
  vegetables,
  selectedId,
  timers,
  onSelect,
}) => {
  return (
    <section aria-labelledby="vegetable-picker-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3 sm:mb-4">
        <h2
          id="vegetable-picker-heading"
          className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight"
        >
          Choose a Vegetable
        </h2>
        <p className="text-xs sm:text-sm text-slate-600">
          Tap a vegetable to open its prep timers
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2.5 sm:gap-3">
        {vegetables.map((veg) => {
          const isSelected = selectedId === veg.id;
          const activeCount = veg.tasks.filter((t) => {
            const state = timers[t.id];
            return (
              state && (state.status === 'running' || state.status === 'paused')
            );
          }).length;
          const hasRunning = veg.tasks.some(
            (t) => timers[t.id]?.status === 'running'
          );

          return (
            <button
              key={veg.id}
              type="button"
              onClick={() => onSelect(veg.id)}
              aria-pressed={isSelected}
              className={`group text-left rounded-2xl p-3 sm:p-4 min-h-[72px] sm:min-h-[108px] border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 active:scale-[0.98] flex flex-row sm:flex-col items-center sm:items-stretch sm:justify-between gap-2.5 sm:gap-3 min-w-0 ${
                isSelected
                  ? 'bg-green-50/80 border-green-700 ring-2 ring-green-700/15'
                  : 'bg-white border-slate-200 hover:border-green-600/60 hover:bg-slate-50/60'
              }`}
            >
              <div className="flex items-center sm:items-start justify-between gap-2 shrink-0">
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-white border border-green-200'
                      : 'bg-slate-50 border border-slate-100 group-hover:bg-white'
                  }`}
                >
                  <VegetableIcon
                    id={veg.id}
                    className="w-7 h-7 sm:w-8 sm:h-8"
                  />
                </div>
                <span className="hidden sm:inline text-xs font-medium text-slate-500 tabular-nums">
                  {veg.tasks.length}{' '}
                  {veg.tasks.length === 1 ? 'task' : 'tasks'}
                </span>
              </div>

              <div className="min-w-0 flex-1 sm:flex-initial">
                <div
                  className={`text-sm sm:text-base font-bold leading-snug break-words ${
                    isSelected ? 'text-green-900' : 'text-slate-900'
                  }`}
                >
                  {veg.name}
                </div>
                <div className="text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-snug truncate">
                  {veg.subtitle}
                </div>
                {activeCount > 0 && (
                  <div
                    className={`text-[11px] sm:text-xs font-semibold mt-1 ${
                      hasRunning ? 'text-green-700' : 'text-amber-700'
                    }`}
                  >
                    {hasRunning ? 'Timer running' : 'Timer paused'}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
