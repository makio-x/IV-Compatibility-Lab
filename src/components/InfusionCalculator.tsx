import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';

interface PresetConcentration {
  label: string;
  drugMg: number;
  volumeMl: number;
  doseMgHr: number;
}

const CONCENTRATION_PRESETS: PresetConcentration[] = [
  { label: 'Vancomycin 1 g / 250 mL', drugMg: 1000, volumeMl: 250, doseMgHr: 500 },
  { label: 'Dobutamine 250 mg / 250 mL', drugMg: 250, volumeMl: 250, doseMgHr: 15 },
  { label: 'Furosemide 100 mg / 100 mL', drugMg: 100, volumeMl: 100, doseMgHr: 10 },
  { label: 'Phenytoin 500 mg / 100 mL', drugMg: 500, volumeMl: 100, doseMgHr: 1000 },
];

const DROP_FACTOR_PRESETS: { value: number; label: string; type: string }[] = [
  { value: 10, label: '10 gtt/mL', type: 'Macrodrip' },
  { value: 15, label: '15 gtt/mL', type: 'Macrodrip' },
  { value: 20, label: '20 gtt/mL', type: 'Macrodrip' },
  { value: 60, label: '60 gtt/mL', type: 'Microdrip' },
];

export const InfusionCalculator: React.FC = () => {
  const [doseMgPerHr, setDoseMgPerHr] = useState<string>('50');
  const [totalDrugMg, setTotalDrugMg] = useState<string>('250');
  const [totalVolumeMl, setTotalVolumeMl] = useState<string>('250');
  const [dropFactor, setDropFactor] = useState<number>(20);
  const [customDropFactor, setCustomDropFactor] = useState<string>('20');
  const [useCustomDropFactor, setUseCustomDropFactor] = useState(false);

  // Visual cadence pulse for drop-rate metronome preview
  const [pulsePhase, setPulsePhase] = useState(0);

  const parsed = useMemo(() => {
    const dose = parseFloat(doseMgPerHr);
    const drugMg = parseFloat(totalDrugMg);
    const volMl = parseFloat(totalVolumeMl);
    const df = useCustomDropFactor ? parseFloat(customDropFactor) : dropFactor;

    const validDose = Number.isFinite(dose) && dose > 0;
    const validConc =
      Number.isFinite(drugMg) && drugMg > 0 && Number.isFinite(volMl) && volMl > 0;
    const validDf = Number.isFinite(df) && df > 0;

    if (!validDose || !validConc || !validDf) {
      return {
        valid: false as const,
        dose: validDose ? dose : 0,
        drugMg: Number.isFinite(drugMg) ? drugMg : 0,
        volMl: Number.isFinite(volMl) ? volMl : 0,
        df: validDf ? df : 0,
      };
    }

    const concentrationMgPerMl = drugMg / volMl;
    const mlPerHr = dose / concentrationMgPerMl;
    const dropsPerMinExact = (mlPerHr * df) / 60;
    const dropsPerMinRounded = Math.round(dropsPerMinExact);
    const dropsPer15Sec = dropsPerMinExact / 4;
    const secPerDrop = dropsPerMinExact > 0 ? 60 / dropsPerMinExact : 0;
    const durationHours = volMl / mlPerHr;

    return {
      valid: true as const,
      dose,
      drugMg,
      volMl,
      df,
      concentrationMgPerMl,
      mlPerHr,
      dropsPerMinExact,
      dropsPerMinRounded,
      dropsPer15Sec,
      secPerDrop,
      durationHours,
    };
  }, [doseMgPerHr, totalDrugMg, totalVolumeMl, dropFactor, customDropFactor, useCustomDropFactor]);

  useEffect(() => {
    if (!parsed.valid || parsed.secPerDrop <= 0) return;
    const intervalMs = Math.max(180, Math.min(4000, parsed.secPerDrop * 1000));
    const timer = window.setInterval(() => {
      setPulsePhase((p) => (p + 1) % 2);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [parsed.valid, parsed.valid ? parsed.secPerDrop : 0]);

  const applyPreset = (preset: PresetConcentration) => {
    setTotalDrugMg(String(preset.drugMg));
    setTotalVolumeMl(String(preset.volumeMl));
    setDoseMgPerHr(String(preset.doseMgHr));
  };

  const handleReset = () => {
    setDoseMgPerHr('50');
    setTotalDrugMg('250');
    setTotalVolumeMl('250');
    setDropFactor(20);
    setCustomDropFactor('20');
    setUseCustomDropFactor(false);
  };

  const formatDuration = (hours: number) => {
    if (!Number.isFinite(hours) || hours <= 0) return '—';
    const wholeHrs = Math.floor(hours);
    const mins = Math.round((hours - wholeHrs) * 60);
    if (wholeHrs === 0) return `${mins} min`;
    if (mins === 0) return `${wholeHrs} hr`;
    return `${wholeHrs} hr ${mins} min`;
  };

  return (
    <section
      aria-labelledby="calculator-heading"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
    >
      {/* Left Input Deck (5 columns) */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2
              id="calculator-heading"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2"
            >
              <Calculator className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>Infusion & Drip-Rate Calculator</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Convert ordered mg/hr into pump rate (mL/hr) and gravity drip rate (gtt/min).
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Ordered Dose Rate */}
        <div>
          <label
            htmlFor="calc-dose-mg-hr"
            className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1"
          >
            Ordered dose rate (mg/hr)
          </label>
          <div className="relative">
            <input
              id="calc-dose-mg-hr"
              type="number"
              min="0"
              step="any"
              value={doseMgPerHr}
              onChange={(e) => setDoseMgPerHr(e.target.value)}
              className="w-full px-3 py-2 pr-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono tabular-nums text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-blue-600"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-500 dark:text-slate-400">
              mg/hr
            </span>
          </div>
        </div>

        {/* Bag / Syringe Concentration */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="calc-drug-mg"
              className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1"
            >
              Total drug in bag (mg)
            </label>
            <div className="relative">
              <input
                id="calc-drug-mg"
                type="number"
                min="0"
                step="any"
                value={totalDrugMg}
                onChange={(e) => setTotalDrugMg(e.target.value)}
                className="w-full px-3 py-2 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono tabular-nums text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-blue-600"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-500 dark:text-slate-400">
                mg
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="calc-volume-ml"
              className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1"
            >
              Total fluid volume (mL)
            </label>
            <div className="relative">
              <input
                id="calc-volume-ml"
                type="number"
                min="0"
                step="any"
                value={totalVolumeMl}
                onChange={(e) => setTotalVolumeMl(e.target.value)}
                className="w-full px-3 py-2 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono tabular-nums text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-blue-600"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-500 dark:text-slate-400">
                mL
              </span>
            </div>
          </div>
        </div>

        {/* Common Bag Volume Shortcuts */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-1">
            Bag volume:
          </span>
          {[50, 100, 250, 500, 1000].map((vol) => (
            <button
              key={vol}
              type="button"
              onClick={() => setTotalVolumeMl(String(vol))}
              className={`px-2 py-1 rounded-md border font-mono text-[11px] transition-colors cursor-pointer ${
                Number(totalVolumeMl) === vol
                  ? 'border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200 font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {vol} mL
            </button>
          ))}
        </div>

        {/* Tubing Drop Factor */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
              Drip set drop factor (gtt/mL)
            </span>
            <button
              type="button"
              onClick={() => setUseCustomDropFactor((prev) => !prev)}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              {useCustomDropFactor ? 'Use standard sets' : 'Custom factor'}
            </button>
          </div>

          {useCustomDropFactor ? (
            <div className="relative">
              <input
                type="number"
                min="1"
                step="1"
                aria-label="Custom drop factor in drops per mL"
                value={customDropFactor}
                onChange={(e) => setCustomDropFactor(e.target.value)}
                className="w-full px-3 py-2 pr-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono tabular-nums text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-blue-600"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-500 dark:text-slate-400">
                gtt/mL
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {DROP_FACTOR_PRESETS.map((opt) => {
                const active = dropFactor === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDropFactor(opt.value)}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span className="font-mono font-semibold">{opt.label}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {opt.type}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Clinical Presets */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
            Sample clinical orders
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CONCENTRATION_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Calculation Results & Formula Verification (7 columns) */}
      <div className="lg:col-span-7 space-y-4">
        {!parsed.valid ? (
          <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-6 text-sm text-amber-900 dark:text-amber-200">
            Enter positive numbers for ordered dose rate (mg/hr), drug mass (mg), fluid volume (mL),
            and drop factor (gtt/mL) to compute infusion rates.
          </div>
        ) : (
          <>
            {/* Primary Readout Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Infusion pump rate
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-mono font-bold tabular-nums text-blue-700 dark:text-blue-400">
                    {parsed.mlPerHr >= 100
                      ? parsed.mlPerHr.toFixed(1)
                      : parsed.mlPerHr.toFixed(2)}
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                    mL/hr
                  </span>
                </div>
                <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                  Concentration: {parsed.concentrationMgPerMl.toFixed(2)} mg/mL
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Gravity drip rate ({parsed.df} gtt/mL)
                  </span>
                  <span
                    className={`inline-block w-2 h-2 rounded-full transition-opacity duration-150 ${
                      pulsePhase === 0 ? 'bg-blue-500 opacity-100' : 'bg-blue-400 opacity-35'
                    }`}
                    title="Live cadence indicator"
                    aria-hidden="true"
                  />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    {parsed.dropsPerMinRounded}
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                    gtt/min (exact: {parsed.dropsPerMinExact.toFixed(1)})
                  </span>
                </div>
                <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                  1 drop every {parsed.secPerDrop.toFixed(2)} s · {parsed.dropsPer15Sec.toFixed(1)} drops / 15 s
                </div>
              </div>
            </div>

            {/* Secondary Metrics Strip */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800">
              <div className="p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">Volume / min</div>
                <div className="font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {(parsed.mlPerHr / 60).toFixed(2)}{' '}
                  <span className="text-xs font-normal text-slate-500">mL/min</span>
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">15-sec count</div>
                <div className="font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {Math.round(parsed.dropsPer15Sec)}{' '}
                  <span className="text-xs font-normal text-slate-500">drops</span>
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">Bag duration</div>
                <div className="font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatDuration(parsed.durationHours)}
                </div>
              </div>
            </div>

            {/* Step-by-Step Verification Formulas */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Step-by-step dimensional analysis
              </h3>

              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3">
                  <div className="font-medium text-slate-500 dark:text-slate-400 mb-1">
                    1. Solution concentration (mg/mL)
                  </div>
                  <div className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {parsed.drugMg} mg ÷ {parsed.volMl} mL ={' '}
                    <strong>{parsed.concentrationMgPerMl.toFixed(3)} mg/mL</strong>
                  </div>
                </div>

                <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3">
                  <div className="font-medium text-slate-500 dark:text-slate-400 mb-1">
                    2. Pump flow rate (mL/hr)
                  </div>
                  <div className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {parsed.dose} mg/hr ÷ {parsed.concentrationMgPerMl.toFixed(3)} mg/mL ={' '}
                    <strong>{parsed.mlPerHr.toFixed(2)} mL/hr</strong>
                  </div>
                </div>

                <div className="rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3">
                  <div className="font-medium text-slate-500 dark:text-slate-400 mb-1">
                    3. Gravity drip rate (gtt/min)
                  </div>
                  <div className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    ({parsed.mlPerHr.toFixed(2)} mL/hr × {parsed.df} gtt/mL) ÷ 60 min/hr ={' '}
                    <strong>
                      {parsed.dropsPerMinExact.toFixed(1)} gtt/min (≈ {parsed.dropsPerMinRounded}{' '}
                      drops/min)
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
