import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CompatibilityStatus,
  ITEMS,
  ITEMS_BY_ID,
  getCompatibilityRule,
} from '../data/ivData';

interface CompatibilityMatrixProps {
  selectedA: string;
  selectedB: string;
  onSelectPair: (idA: string, idB: string) => void;
}

type FilterMode = 'all' | CompatibilityStatus;

export const CompatibilityMatrix: React.FC<CompatibilityMatrixProps> = ({
  selectedA,
  selectedB,
  onSelectPair,
}) => {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [inspected, setInspected] = useState<{ a: string; b: string }>({
    a: selectedA,
    b: selectedB,
  });
  const [hovered, setHovered] = useState<{ a: string; b: string } | null>(null);

  const activePair = hovered ?? inspected;
  const activeRule = getCompatibilityRule(activePair.a, activePair.b);
  const itemA = ITEMS_BY_ID[activePair.a] ?? ITEMS[0];
  const itemB = ITEMS_BY_ID[activePair.b] ?? ITEMS[1];

  const statusMeta = !activeRule
    ? {
        label: '? Not in dataset (unverified)',
        cls: 'text-slate-600 dark:text-slate-400',
      }
    : activeRule.status === 'bad'
      ? {
          label: '✖ Incompatible',
          cls: 'text-rose-700 dark:text-rose-400',
        }
      : activeRule.status === 'caution'
        ? {
            label: '▲ Caution',
            cls: 'text-amber-700 dark:text-amber-400',
          }
        : {
            label: '● Compatible (conditions apply)',
            cls: 'text-emerald-700 dark:text-emerald-400',
          };

  return (
    <section
      id="matrix"
      aria-labelledby="matrix-heading"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      {/* Left 20x20 Matrix Grid */}
      <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2
              id="matrix-heading"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              20×20 Pair Compatibility Matrix
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hover to preview or click any cell to pin its mechanism in the inspector.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800"
            role="group"
            aria-label="Filter matrix pairs by status"
          >
            {(
              [
                ['all', 'All pairs'],
                ['bad', 'Incompatible'],
                ['caution', 'Caution'],
                ['ok', 'Compatible'],
              ] as [FilterMode, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === key
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <table className="border-separate border-spacing-[3px] mx-auto">
            <thead>
              <tr>
                <th className="w-12" />
                {ITEMS.map((item) => (
                  <th
                    key={item.id}
                    scope="col"
                    title={item.name}
                    className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400 px-0.5 pb-1 text-center whitespace-nowrap"
                  >
                    {item.id}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((rowItem) => (
                <tr key={rowItem.id}>
                  <th
                    scope="row"
                    title={rowItem.name}
                    className="font-mono text-[10px] font-semibold text-slate-600 dark:text-slate-400 pr-1.5 text-right whitespace-nowrap"
                  >
                    {rowItem.id}
                  </th>
                  {ITEMS.map((colItem) => {
                    if (rowItem.id === colItem.id) {
                      return (
                        <td key={colItem.id}>
                          <div className="w-[22px] h-[22px] rounded-[5px] bg-slate-200/70 dark:bg-slate-800/70" />
                        </td>
                      );
                    }

                    const rule = getCompatibilityRule(rowItem.id, colItem.id);
                    const status = rule ? rule.status : 'unk';
                    const dimmed = filter !== 'all' && status !== filter;
                    const isPinned =
                      (inspected.a === rowItem.id && inspected.b === colItem.id) ||
                      (inspected.a === colItem.id && inspected.b === rowItem.id);

                    const cellClass =
                      status === 'bad'
                        ? 'bg-rose-600 dark:bg-rose-500 hover:bg-rose-700'
                        : status === 'caution'
                          ? 'bg-amber-200 dark:bg-amber-900/70 ring-1 ring-inset ring-amber-600/70 dark:ring-amber-400/70'
                          : status === 'ok'
                            ? 'bg-emerald-200 dark:bg-emerald-900/70 ring-1 ring-inset ring-emerald-700/70 dark:ring-emerald-400/70'
                            : 'bg-slate-200/90 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700';

                    return (
                      <td key={colItem.id}>
                        <button
                          type="button"
                          onClick={() => setInspected({ a: rowItem.id, b: colItem.id })}
                          onMouseEnter={() => setHovered({ a: rowItem.id, b: colItem.id })}
                          onFocus={() => setHovered({ a: rowItem.id, b: colItem.id })}
                          onMouseLeave={() => setHovered(null)}
                          aria-label={`${rowItem.name} with ${colItem.name}: ${
                            rule ? rule.status : 'not in dataset'
                          }`}
                          className={`block w-[22px] h-[22px] rounded-[5px] transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${cellClass} ${
                            dimmed ? 'opacity-20' : 'opacity-100'
                          } ${
                            isPinned
                              ? 'ring-2 ring-blue-600 dark:ring-blue-400 ring-offset-1 ring-offset-white dark:ring-offset-slate-900'
                              : ''
                          }`}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Non-Hue-Only Legend */}
        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-[3px] bg-rose-600 dark:bg-rose-500" />
            <span className="font-medium text-rose-700 dark:text-rose-400">✖ Incompatible</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-[3px] bg-amber-200 dark:bg-amber-900/70 ring-1 ring-inset ring-amber-600 dark:ring-amber-400" />
            <span className="font-medium text-amber-700 dark:text-amber-400">▲ Caution</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-[3px] bg-emerald-200 dark:bg-emerald-900/70 ring-1 ring-inset ring-emerald-700 dark:ring-emerald-400" />
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              ● Compatible (conditions apply)
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-[3px] bg-slate-200 dark:bg-slate-800" />
            <span className="text-slate-500 dark:text-slate-400">
              ? Not in dataset (unverified, not safe)
            </span>
          </span>
        </div>
      </div>

      {/* Right Pair Detail Inspector */}
      <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {hovered ? 'Previewing pair' : 'Pinned pair'}
          </span>
          <span className={`text-xs font-semibold ${statusMeta.cls}`}>{statusMeta.label}</span>
        </div>

        <div>
          <div className="font-mono text-xs text-slate-500 dark:text-slate-400 mb-1">
            {itemA.id} + {itemB.id}
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
            {activeRule ? activeRule.title : `${itemA.name} + ${itemB.name}`}
          </h3>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {activeRule
            ? activeRule.why
            : 'No record for this pair in this simplified dataset. Treat unlisted combinations as unverified rather than safe.'}
        </p>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 p-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          <strong className="font-semibold text-slate-900 dark:text-slate-100">Bedside tip: </strong>
          {activeRule
            ? activeRule.tip
            : 'Use separate lines or flush between agents until a current reference confirms compatibility.'}
        </div>

        <button
          type="button"
          onClick={() => onSelectPair(itemA.id, itemB.id)}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Open in Simulator</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </aside>
    </section>
  );
};
