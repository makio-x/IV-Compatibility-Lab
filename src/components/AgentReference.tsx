import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  ITEMS,
  ITEMS_BY_ID,
  RULES,
  CompatibilityRule,
  getItemDisplayColor,
} from '../data/ivData';

interface AgentReferenceProps {
  onSimulatePair: (idA: string, idB: string) => void;
}

export const AgentReference: React.FC<AgentReferenceProps> = ({ onSimulatePair }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'drug' | 'fluid'>('all');
  const [selectedId, setSelectedId] = useState<string>('CRO');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ITEMS.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q);
    });
  }, [searchQuery, kindFilter]);

  const selectedItem = ITEMS_BY_ID[selectedId] ?? ITEMS[0];

  const relatedRules = useMemo(() => {
    const matches: { partnerId: string; rule: CompatibilityRule }[] = [];
    for (const rule of RULES) {
      if (rule.a === selectedItem.id) {
        matches.push({ partnerId: rule.b, rule });
      } else if (rule.b === selectedItem.id) {
        matches.push({ partnerId: rule.a, rule });
      }
    }
    const order = { bad: 0, caution: 1, ok: 2 };
    return matches.sort((x, y) => order[x.rule.status] - order[y.rule.status]);
  }, [selectedItem.id]);

  const counts = useMemo(() => {
    return {
      bad: relatedRules.filter((r) => r.rule.status === 'bad').length,
      caution: relatedRules.filter((r) => r.rule.status === 'caution').length,
      ok: relatedRules.filter((r) => r.rule.status === 'ok').length,
    };
  }, [relatedRules]);

  return (
    <section
      aria-labelledby="reference-heading"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      {/* Left Agent Directory */}
      <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div>
          <h2
            id="reference-heading"
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            Agent Reference
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Select a drug or IV fluid to inspect its documented interactions.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by name or code…"
            aria-label="Filter agents by name or code"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-2 focus:outline-blue-600"
          />
        </div>

        {/* Filter Tabs */}
        <div
          className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800"
          role="group"
          aria-label="Filter by agent type"
        >
          {(
            [
              ['all', 'All (20)'],
              ['drug', 'Drugs (16)'],
              ['fluid', 'Fluids (4)'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setKindFilter(key)}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                kindFilter === key
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Agent List */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[480px] overflow-y-auto pr-1">
          {filteredItems.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No agents match "{searchQuery}".
            </p>
          ) : (
            filteredItems.map((item) => {
              const isSelected = item.id === selectedItem.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors rounded-lg cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-600 shrink-0"
                      style={{ backgroundColor: getItemDisplayColor(item) }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-medium truncate">{item.name}</span>
                  </div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    {item.id}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Agent Detail Monograph */}
      <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                {selectedItem.id}
              </span>
              <span aria-hidden="true">·</span>
              <span>{selectedItem.kind === 'drug' ? 'Intravenous medication' : 'Carrier / diluent fluid'}</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {selectedItem.name}
            </h3>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
            <span className="text-rose-700 dark:text-rose-400 font-semibold">
              ✖ {counts.bad} incompatible
            </span>
            <span className="text-amber-700 dark:text-amber-400 font-semibold">
              ▲ {counts.caution} caution
            </span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
              ● {counts.ok} compatible
            </span>
          </div>
        </div>

        {relatedRules.length === 0 ? (
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-5 text-sm text-slate-600 dark:text-slate-300">
            No documented pairs appear for <strong>{selectedItem.name}</strong> in this simplified
            20-item teaching dataset. Treat unlisted combinations as unverified rather than safe, and
            consult a current clinical reference before co-infusing.
          </div>
        ) : (
          <div className="space-y-3">
            {relatedRules.map(({ partnerId, rule }) => {
              const partner = ITEMS_BY_ID[partnerId];
              const badge =
                rule.status === 'bad'
                  ? { label: '✖ Incompatible', cls: 'text-rose-700 dark:text-rose-400' }
                  : rule.status === 'caution'
                    ? { label: '▲ Caution', cls: 'text-amber-700 dark:text-amber-400' }
                    : { label: '● Compatible', cls: 'text-emerald-700 dark:text-emerald-400' };

              return (
                <div
                  key={`${selectedItem.id}-${partnerId}`}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-semibold ${badge.cls}`}>{badge.label}</span>
                      <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        With {partner?.name ?? partnerId} ({partnerId})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSimulatePair(selectedItem.id, partnerId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Simulate pair</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {rule.why}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <strong className="font-semibold text-slate-800 dark:text-slate-200">
                      Bedside tip:{' '}
                    </strong>
                    {rule.tip}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
