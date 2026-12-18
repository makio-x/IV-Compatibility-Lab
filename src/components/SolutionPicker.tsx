import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { ITEMS, ITEMS_BY_ID, SolutionItem, getItemDisplayColor } from '../data/ivData';

interface SolutionPickerProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextId: string) => void;
}

export const SolutionPicker: React.FC<SolutionPickerProps> = ({
  id,
  label,
  value,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selected: SolutionItem = ITEMS_BY_ID[value] ?? ITEMS[0];

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 10);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const { drugs, fluids } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = ITEMS.filter((item) => {
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q);
    });
    return {
      drugs: matches.filter((i) => i.kind === 'drug'),
      fluids: matches.filter((i) => i.kind === 'fluid'),
    };
  }, [query]);

  const handleSelect = (nextId: string) => {
    onChange(nextId);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
      >
        {label}
      </label>

      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100/80 dark:hover:bg-slate-700/80 text-left text-sm text-slate-900 dark:text-slate-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span
            className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-600 shrink-0"
            style={{ backgroundColor: getItemDisplayColor(selected) }}
            aria-hidden="true"
          />
          <span className="truncate font-medium">{selected.name}</span>
        </span>
        <span className="flex items-center gap-1.5 shrink-0">
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {selected.id}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute z-30 left-0 right-0 mt-1.5 min-w-[240px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg overflow-hidden"
        >
          {/* Instant Search Header */}
          <div className="p-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
            <div className="relative flex items-center">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search drug, fluid, or code…"
                aria-label={`Search ${label}`}
                className="w-full pl-8 pr-7 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-2 focus:outline-blue-600"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto p-1.5 space-y-2">
            {drugs.length === 0 && fluids.length === 0 ? (
              <div className="py-5 px-3 text-center text-xs text-slate-500 dark:text-slate-400">
                No solutions match "{query}".
              </div>
            ) : (
              <>
                {drugs.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Drugs
                    </div>
                    <div className="space-y-0.5">
                      {drugs.map((item) => {
                        const isSelected = item.id === value;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelect(item.id)}
                            className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-left text-xs transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 font-semibold'
                                : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-slate-300 dark:border-slate-600 shrink-0"
                                style={{ backgroundColor: getItemDisplayColor(item) }}
                                aria-hidden="true"
                              />
                              <span className="truncate">{item.name}</span>
                            </span>
                            <span className="flex items-center gap-1.5 shrink-0">
                              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                {item.id}
                              </span>
                              {isSelected && (
                                <Check
                                  className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400"
                                  aria-hidden="true"
                                />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {fluids.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      IV Fluids
                    </div>
                    <div className="space-y-0.5">
                      {fluids.map((item) => {
                        const isSelected = item.id === value;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelect(item.id)}
                            className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-left text-xs transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100 font-semibold'
                                : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-slate-300 dark:border-slate-600 shrink-0"
                                style={{ backgroundColor: getItemDisplayColor(item) }}
                                aria-hidden="true"
                              />
                              <span className="truncate">{item.name}</span>
                            </span>
                            <span className="flex items-center gap-1.5 shrink-0">
                              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                {item.id}
                              </span>
                              {isSelected && (
                                <Check
                                  className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400"
                                  aria-hidden="true"
                                />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
