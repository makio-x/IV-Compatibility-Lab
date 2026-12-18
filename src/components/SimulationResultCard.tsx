import React from 'react';
import {
  COMBINATION_MODES,
  CombinationMode,
  CompatibilityRule,
  PREDICTION_LABELS,
  PredictionKey,
  SolutionItem,
} from '../data/ivData';

interface SimulationResultCardProps {
  visible: boolean;
  sameItemSelected: boolean;
  solutionA: SolutionItem;
  solutionB: SolutionItem;
  rule: CompatibilityRule | null;
  mode: CombinationMode;
  lastPrediction: {
    predicted: PredictionKey;
    correct: boolean;
    streak: number;
  } | null;
}

export const SimulationResultCard: React.FC<SimulationResultCardProps> = ({
  visible,
  sameItemSelected,
  solutionA,
  solutionB,
  rule,
  mode,
  lastPrediction,
}) => {
  if (!visible) return null;

  if (sameItemSelected) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-4"
      >
        <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1">
          ▲ Select two distinct agents
        </div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Choose two different items
        </h3>
        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
          Solution A and Solution B are currently the same ({solutionA.name}).
        </p>
      </div>
    );
  }

  const modeContext =
    mode === 's' && rule?.sequentialNote
      ? rule.sequentialNote
      : COMBINATION_MODES.find((m) => m.value === mode)?.context ?? '';

  const statusMeta = !rule
    ? {
        label: '? Not in dataset',
        title: `${solutionA.name} + ${solutionB.name}`,
        why: 'No record for this pair in this simplified 20-item dataset. That is not a green light: treat it as unverified.',
        tip: 'Use separate lines or flush between agents until a current clinical reference confirms compatibility for your exact products and concentrations.',
        containerClass:
          'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90',
        labelClass: 'text-slate-700 dark:text-slate-300',
      }
    : rule.status === 'bad'
      ? {
          label: '✖ Incompatible',
          title: rule.title,
          why: rule.why,
          tip: rule.tip,
          containerClass:
            'border-rose-300 dark:border-rose-900/80 bg-rose-50/60 dark:bg-rose-950/25',
          labelClass: 'text-rose-700 dark:text-rose-400',
        }
      : rule.status === 'caution'
        ? {
            label: '▲ Caution',
            title: rule.title,
            why: rule.why,
            tip: rule.tip,
            containerClass:
              'border-amber-300 dark:border-amber-800/80 bg-amber-50/60 dark:bg-amber-950/25',
            labelClass: 'text-amber-800 dark:text-amber-300',
          }
        : {
            label: '● Compatible (conditions apply)',
            title: rule.title,
            why: rule.why,
            tip: rule.tip,
            containerClass:
              'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/60 dark:bg-emerald-950/25',
            labelClass: 'text-emerald-800 dark:text-emerald-300',
          };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-xl border p-4 space-y-2.5 ${statusMeta.containerClass}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`text-xs font-semibold ${statusMeta.labelClass}`}>
          {statusMeta.label}
        </span>
        {lastPrediction && (
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
            Predicted {PREDICTION_LABELS[lastPrediction.predicted]}:{' '}
            <strong
              className={
                lastPrediction.correct
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }
            >
              {lastPrediction.correct ? 'correct' : 'not quite'}
            </strong>{' '}
            · Streak {lastPrediction.streak}
          </span>
        )}
      </div>

      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
        {statusMeta.title}
      </h3>

      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{statusMeta.why}</p>

      <div className="rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 px-3 py-2.5 text-sm text-slate-800 dark:text-slate-200">
        <span className="font-semibold text-slate-900 dark:text-slate-100">Bedside tip: </span>
        {statusMeta.tip}
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{modeContext}</p>
    </div>
  );
};
