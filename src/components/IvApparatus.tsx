import React from 'react';
import { Eye, EyeOff, Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX, Waves } from 'lucide-react';
import { CombinationMode, VisualEffect } from '../data/ivData';

export interface ParticleState {
  id: number;
  x: number;
  y: number;
  rf: number;
  r: number;
  st: 'fall' | 'slide' | 'rest' | 'neck' | 'plug' | 'wash' | 'oil' | 'mol';
  t: number;
  vt: number;
  ph: number;
  vx: number;
  sl: boolean;
  jx: number;
}

export interface BlobState {
  id: number;
  x: number;
  y: number;
  vy: number;
  r: number;
  l: number;
}

export interface SimulationSnapshot {
  t: number;
  running: boolean;
  paused: boolean;
  shown: boolean;
  ca: string;
  cb: string;
  bagFill: string;
  lumStroke: string;
  lum2Stroke: string;
  lum2Opacity: number;
  frontRadius: number;
  frontFill: string;
  frontOpacity: number;
  emuHeight: number;
  plungerOffset: number;
  branchOpacity: number;
  dropCy: number;
  dropR: number;
  dropletTrail: { y: number; r: number; opacity: number }[];
  meniscusPhase: number;
  meniscusAmp: number;
  rippleRx: number;
  rippleRy: number;
  rippleOpacity: number;
  flowOffset: number;
  potency: number;
  potencyHistory: { t: number; v: number }[];
  flowRatePct: number;
  plug: number;
  molVisible: boolean;
  particles: ParticleState[];
  blobs: BlobState[];
  caption: string;
}

interface IvApparatusProps {
  solutionAId: string;
  solutionAName: string;
  solutionBId: string;
  solutionBName: string;
  mode: CombinationMode;
  effect: VisualEffect;
  sim: SimulationSnapshot;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStartMix: () => void;
  onTogglePause: () => void;
  onStepForward: () => void;
  onFlushLine: () => void;
  onToggleRevealChemistry: () => void;
  onReset: () => void;
}

export const IvApparatus: React.FC<IvApparatusProps> = ({
  solutionAId,
  solutionAName,
  solutionBId,
  solutionBName,
  mode,
  effect,
  sim,
  soundEnabled,
  onToggleSound,
  onStartMix,
  onTogglePause,
  onStepForward,
  onFlushLine,
  onToggleRevealChemistry,
  onReset,
}) => {
  const isSameBag = mode === 'b';
  const waveLeft = 214 + Math.sin(sim.meniscusPhase) * sim.meniscusAmp;
  const waveCenter = 214 - Math.cos(sim.meniscusPhase * 1.15) * sim.meniscusAmp * 1.15;
  const waveRight = 214 + Math.sin(sim.meniscusPhase + 1.4) * sim.meniscusAmp;
  const waveCtrlY = 214 + (waveLeft - 214) * 0.45 - sim.meniscusAmp * 0.65;
  const meniscusSurfacePath = `M 102 ${waveLeft.toFixed(2)} Q 109 ${waveCtrlY.toFixed(2)} 115 ${waveCenter.toFixed(2)} T 128 ${waveRight.toFixed(2)}`;
  const meniscusBodyPath = `${meniscusSurfacePath} L 128 228 L 102 228 Z`;
  const subWaveLeft = 215.5 + Math.cos(sim.meniscusPhase * 0.85) * (sim.meniscusAmp * 0.65);
  const subWaveCenter = 215.5 + Math.sin(sim.meniscusPhase * 1.05) * (sim.meniscusAmp * 0.75);
  const subWaveRight = 215.5 + Math.cos(sim.meniscusPhase * 0.85 + 1.2) * (sim.meniscusAmp * 0.65);
  const subWavePath = `M 102 ${subWaveLeft.toFixed(2)} Q 109 ${(215.5 - sim.meniscusAmp * 0.4).toFixed(2)} 115 ${subWaveCenter.toFixed(2)} T 128 ${subWaveRight.toFixed(2)} L 128 228 L 102 228 Z`;

  const patencyState =
    sim.plug < 1
      ? { label: 'Patent', glyph: '●', className: 'text-emerald-700 dark:text-emerald-400' }
      : sim.plug < 14
        ? { label: 'Slowing', glyph: '▲', className: 'text-amber-700 dark:text-amber-400' }
        : { label: 'Occluded', glyph: '✖', className: 'text-rose-700 dark:text-rose-400' };

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      {/* Integrated High-Resolution Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_1.15fr_1.35fr] divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70">
        <div className="px-3.5 py-2.5">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Elapsed time
          </div>
          <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            {sim.t.toFixed(1)} <span className="text-xs font-normal text-slate-500">s</span>
          </div>
        </div>

        <div className="px-3.5 py-2.5">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Effective flow
          </div>
          <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            {Math.round(sim.flowRatePct)}
            <span className="text-xs font-normal text-slate-500 ml-0.5">%</span>
          </div>
        </div>

        <div className="px-3.5 py-2.5">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Line status
          </div>
          <div className={`font-mono text-sm font-semibold mt-0.5 ${patencyState.className}`}>
            {patencyState.glyph} {patencyState.label}
          </div>
        </div>

        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Route
            </div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">
              {mode === 'y' ? 'Y-site' : mode === 'b' ? 'Same bag' : 'Sequential'}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span className="hidden xl:inline">Sound</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden xl:inline">Muted</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Apparatus Canvas */}
      <div className="relative flex flex-col items-center justify-center px-4 py-6 bg-slate-50/40 dark:bg-slate-950/40">
        {/* Solution Pairing Header inside stage */}
        <div className="w-full flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-2 px-1">
          <span className="truncate max-w-[46%]" title={solutionAName}>
            Primary bag: <strong className="font-semibold text-slate-900 dark:text-slate-100">{solutionAName}</strong>
          </span>
          <span className="truncate max-w-[46%] text-right" title={solutionBName}>
            Secondary: <strong className="font-semibold text-slate-900 dark:text-slate-100">{solutionBName}</strong>
          </span>
        </div>

        <svg
          className="w-full max-w-[300px] h-auto select-none"
          viewBox="0 0 240 345"
          role="img"
          aria-label={`IV infusion diagram showing ${solutionAName} and ${solutionBName}`}
        >
          <defs>
            <clipPath id="iv-bag-liquid-clip">
              <rect x="55" y="45" width="120" height="120" rx="18" />
            </clipPath>
            <clipPath id="iv-drip-clip">
              <rect x="103" y="186" width="24" height="40" rx="6" />
            </clipPath>
            <filter id="iv-plume-blur">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <filter id="iv-front-blur">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <filter id="iv-droplet-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="1.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <radialGradient id="iv-droplet-grad" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="48%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </radialGradient>
          </defs>

          {/* Hanger loop */}
          <circle cx="115" cy="14" r="7" fill="none" stroke="#64748b" strokeWidth="3" />

          {/* IV Bag shell */}
          <rect
            x="50"
            y="25"
            width="130"
            height="145"
            rx="22"
            className="fill-slate-200/80 dark:fill-slate-800/90 stroke-slate-500 dark:stroke-slate-500"
            strokeWidth="3"
          />

          {/* Injection port */}
          <rect x="146" y="19" width="12" height="9" rx="2" fill="#94a3b8" />

          {/* Liquid body inside bag */}
          <rect
            x="55"
            y="45"
            width="120"
            height="120"
            rx="18"
            fill={sim.bagFill}
            opacity="0.9"
            style={{ transition: sim.running ? 'fill 1.8s ease' : 'none' }}
          />

          {/* Clipped mixing effects inside bag */}
          <g clipPath="url(#iv-bag-liquid-clip)">
            <circle
              cx="152"
              cy="45"
              r={sim.frontRadius}
              fill={sim.frontFill}
              opacity={sim.frontOpacity}
              filter="url(#iv-front-blur)"
            />
            <g filter="url(#iv-plume-blur)">
              {sim.blobs.map((blob) => {
                const op = Math.max(0, 0.9 - blob.l * 0.2);
                return (
                  <circle
                    key={blob.id}
                    cx={blob.x + Math.sin(blob.l * 3 + blob.x) * 3}
                    cy={blob.y}
                    r={blob.r}
                    fill={sim.cb}
                    opacity={op}
                  />
                );
              })}
            </g>
            <rect
              x="55"
              y="45"
              width="120"
              height={sim.emuHeight}
              fill="#fef08a"
              opacity="0.92"
            />
          </g>

          {/* Bag graduation ticks & labels */}
          <g className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5">
            <line x1="65" y1="70" x2="80" y2="70" />
            <line x1="65" y1="100" x2="86" y2="100" />
            <line x1="65" y1="130" x2="80" y2="130" />
          </g>
          <g fontSize="9" className="fill-slate-600 dark:fill-slate-400 font-mono">
            <text x="148" y="104">50mL</text>
            <text x="148" y="134">25mL</text>
          </g>
          <text x="62" y="62" fontSize="10" fontWeight="700" fill="#1e293b" className="font-mono">
            {solutionAId}
          </text>

          {/* Drip chamber */}
          <rect x="107" y="170" width="16" height="14" fill="#94a3b8" />
          <rect
            x="101"
            y="184"
            width="28"
            height="44"
            rx="8"
            className="fill-slate-50 dark:fill-slate-800 stroke-slate-500"
            strokeWidth="2"
          />
          {/* Drip nozzle tip */}
          <path d="M112 184 H118 L116 189 H114 Z" fill="#64748b" />
          {/* Oscillating fluid meniscus pool inside drip chamber */}
          <g clipPath="url(#iv-drip-clip)">
            <path d={subWavePath} fill={sim.ca} opacity="0.45" />
            <path d={meniscusBodyPath} fill={sim.ca} opacity="0.92" />
            <path
              d={meniscusSurfacePath}
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="1.25"
              strokeLinecap="round"
              opacity="0.88"
            />
          </g>

          {/* Main IV tubing */}
          <path
            d="M115 228 V328"
            stroke="#94a3b8"
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M115 228 V326" stroke={sim.lumStroke} strokeWidth="5" fill="none" />
          <path
            d="M115 262 V326"
            stroke={sim.lum2Stroke}
            strokeWidth="5"
            fill="none"
            opacity={sim.lum2Opacity}
          />
          <path
            d="M115 228 V326"
            stroke="#ffffff"
            strokeWidth="1.4"
            strokeDasharray="2 7"
            strokeDashoffset={sim.flowOffset}
            opacity="0.7"
            fill="none"
          />

          {/* Y-site branch */}
          {!isSameBag && (
            <g>
              <path
                d="M172 232 Q130 232 115 262"
                stroke="#94a3b8"
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M172 232 Q130 232 115 262"
                stroke={sim.cb}
                strokeWidth="3"
                fill="none"
                opacity={sim.branchOpacity}
              />
              <circle cx="115" cy="262" r="4" fill="#2563eb" />
              <text
                x="124"
                y="282"
                fontSize="10"
                fontWeight="700"
                className="fill-blue-700 dark:fill-blue-400"
              >
                Y-site
              </text>
            </g>
          )}

          {/* Syringe / Secondary source */}
          <g transform={isSameBag ? 'translate(-4, -212)' : undefined}>
            <rect
              x="172"
              y="222"
              width="38"
              height="20"
              rx="6"
              fill={sim.cb}
              stroke="#64748b"
              strokeWidth="2"
            />
            <rect
              x="210"
              y="228"
              width="8"
              height="8"
              rx="2"
              fill="#64748b"
              transform={`translate(${sim.plungerOffset}, 0)`}
            />
            <path d="M172 232 H160" stroke="#64748b" strokeWidth="2" />
            <text
              x="191"
              y="235"
              fontSize="8.5"
              fontWeight="700"
              fill="#1e293b"
              textAnchor="middle"
              className="font-mono"
            >
              {solutionBId}
            </text>
          </g>

          {/* Glowing droplet trail, falling droplet & meniscus ripple */}
          {sim.dropletTrail.length > 0 && (
            <g filter="url(#iv-droplet-glow)">
              <line
                x1="115"
                y1={sim.dropletTrail[sim.dropletTrail.length - 1].y}
                x2="115"
                y2={sim.dropCy}
                stroke="#7dd3fc"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.4"
              />
              {sim.dropletTrail.map((pt, idx) => (
                <circle
                  key={idx}
                  cx="115"
                  cy={pt.y}
                  r={pt.r}
                  fill="#38bdf8"
                  opacity={pt.opacity}
                />
              ))}
            </g>
          )}
          {sim.dropR > 0.1 && (
            <circle
              cx="115"
              cy={sim.dropCy}
              r={sim.dropR}
              fill="url(#iv-droplet-grad)"
              filter="url(#iv-droplet-glow)"
            />
          )}
          <ellipse
            cx="115"
            cy={waveCenter}
            rx={sim.rippleRx}
            ry={sim.rippleRy}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.15"
            opacity={sim.rippleOpacity}
          />

          {/* Distal Luer connector */}
          <rect x="109" y="326" width="12" height="9" rx="2" fill="#64748b" />

          {/* Active particles (precipitate crystals, plugs, hidden molecular rings) */}
          <g>
            {sim.particles.map((p) => {
              if (p.st === 'mol') {
                return (
                  <circle
                    key={p.id}
                    cx={p.x}
                    cy={p.y}
                    r={2.2}
                    fill="none"
                    stroke="#dc2626"
                    strokeWidth="1.25"
                  />
                );
              }
              const r =
                p.st === 'neck' || p.st === 'plug' || p.st === 'wash'
                  ? Math.min(p.r, 1.7)
                  : p.r;
              return (
                <circle
                  key={p.id}
                  cx={p.x}
                  cy={p.y}
                  r={r}
                  fill={p.st === 'plug' ? '#e2e8f0' : '#ffffff'}
                  stroke="#64748b"
                  strokeWidth="0.7"
                  opacity="0.95"
                />
              );
            })}
          </g>
        </svg>

        {/* Reaction Caption */}
        <p className="mt-2 min-h-[20px] text-center text-xs font-medium text-slate-600 dark:text-slate-300">
          {sim.caption || 'Select two solutions and run Mix to observe physical or chemical effects.'}
        </p>
      </div>

      {/* Stage Action Bar */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {!sim.running ? (
          <button
            type="button"
            onClick={onStartMix}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mix</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onTogglePause}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {sim.paused ? (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onStepForward}
          title="Advance simulation by 1 second"
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Step +1s</span>
        </button>

        <button
          type="button"
          onClick={onFlushLine}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Waves className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Flush line</span>
        </button>

        <button
          type="button"
          onClick={onToggleRevealChemistry}
          disabled={!sim.running}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-45 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {sim.molVisible ? (
            <>
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hide chemistry</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reveal chemistry</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="ml-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Hidden reaction visual callout indicator if applicable */}
      {sim.running && effect === 'hidden' && sim.molVisible && (
        <div className="px-4 py-2 border-t border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-xs text-rose-800 dark:text-rose-200">
          Red molecular rings highlight degraded or chelated drug (illustrative). Visually, the bag remains completely clear.
        </div>
      )}
    </div>
  );
};
