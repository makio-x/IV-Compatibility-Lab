import React, { useState } from 'react';

interface PotencyChartProps {
  potency: number;
  history: { t: number; v: number }[];
}

export const PotencyChart: React.FC<PotencyChartProps> = ({ potency, history }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const pct = Math.round(potency * 100);
  const statusTone =
    potency > 0.8
      ? { bar: 'bg-emerald-600 dark:bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400', stroke: '#059669' }
      : potency > 0.45
        ? { bar: 'bg-amber-500 dark:bg-amber-400', text: 'text-amber-700 dark:text-amber-400', stroke: '#d97706' }
        : { bar: 'bg-rose-600 dark:bg-rose-500', text: 'text-rose-700 dark:text-rose-400', stroke: '#dc2626' };

  const W = 320;
  const H = 88;
  const padL = 30;
  const padR = 10;
  const padT = 10;
  const padB = 20;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const maxT = Math.max(12, history.length > 0 ? history[history.length - 1].t : 12);
  const points = history.length > 0 ? history : [{ t: 0, v: 1 }];

  const mapX = (t: number) => padL + (t / maxT) * innerW;
  const mapY = (v: number) => padT + (1 - Math.max(0, Math.min(1, v))) * innerH;

  const pathD = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.t).toFixed(1)} ${mapY(pt.v).toFixed(1)}`)
    .join(' ');

  const hovered = hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : null;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
      <div className="flex items-baseline justify-between gap-4 mb-2">
        <div>
          <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Active drug potency trend
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Illustrative trend over contact time (not a laboratory assay)
          </p>
        </div>
        <div className={`font-mono tabular-nums text-lg font-semibold ${statusTone.text}`}>
          {pct}%
        </div>
      </div>

      {/* Linear Potency Gauge */}
      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-3">
        <div
          className={`h-full transition-colors duration-300 ${statusTone.bar}`}
          style={{ width: `${Math.max(2, pct)}%` }}
        />
      </div>

      {/* SVG Time-Series Chart */}
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto cursor-crosshair select-none"
          aria-label="Illustrative active drug potency curve over contact time"
          onMouseMove={(e) => {
            if (points.length === 0) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * W;
            const targetT = Math.max(0, Math.min(maxT, ((relX - padL) / innerW) * maxT));
            let nearest = 0;
            let bestDist = Infinity;
            for (let i = 0; i < points.length; i++) {
              const dist = Math.abs(points[i].t - targetT);
              if (dist < bestDist) {
                bestDist = dist;
                nearest = i;
              }
            }
            setHoverIdx(nearest);
          }}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Horizontal reference grid */}
          {[1, 0.5, 0].map((val) => {
            const y = mapY(val);
            return (
              <g key={val}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={padL - 5}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="8.5"
                  className="fill-slate-400 dark:fill-slate-500 font-mono"
                >
                  {Math.round(val * 100)}
                </text>
              </g>
            );
          })}

          {/* Baseline 100% dashed reference */}
          <line
            x1={padL}
            y1={mapY(1)}
            x2={W - padR}
            y2={mapY(1)}
            className="stroke-slate-300 dark:stroke-slate-600"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Simulated curve */}
          <path d={pathD} fill="none" stroke={statusTone.stroke} strokeWidth="2" strokeLinecap="round" />

          {/* Current head marker */}
          {points.length > 0 && (
            <circle
              cx={mapX(points[points.length - 1].t)}
              cy={mapY(points[points.length - 1].v)}
              r="3"
              fill={statusTone.stroke}
            />
          )}

          {/* Hover crosshair */}
          {hovered && (
            <g>
              <line
                x1={mapX(hovered.t)}
                y1={padT}
                x2={mapX(hovered.t)}
                y2={H - padB}
                className="stroke-slate-400 dark:stroke-slate-500"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <circle
                cx={mapX(hovered.t)}
                cy={mapY(hovered.v)}
                r="3.5"
                className="fill-white dark:fill-slate-900"
                stroke={statusTone.stroke}
                strokeWidth="1.75"
              />
            </g>
          )}

          {/* X-axis ticks */}
          <text x={padL} y={H - 5} fontSize="8.5" className="fill-slate-400 dark:fill-slate-500 font-mono">
            0s
          </text>
          <text
            x={padL + innerW / 2}
            y={H - 5}
            textAnchor="middle"
            fontSize="8.5"
            className="fill-slate-400 dark:fill-slate-500 font-mono"
          >
            {(maxT / 2).toFixed(0)}s
          </text>
          <text
            x={W - padR}
            y={H - 5}
            textAnchor="end"
            fontSize="8.5"
            className="fill-slate-400 dark:fill-slate-500 font-mono"
          >
            {maxT.toFixed(0)}s
          </text>
        </svg>

        {hovered && (
          <div className="absolute top-1 right-2 px-2 py-0.5 rounded bg-slate-900/90 dark:bg-slate-100/95 text-white dark:text-slate-900 font-mono tabular-nums text-[11px] pointer-events-none">
            t={hovered.t.toFixed(1)}s · {Math.round(hovered.v * 100)}%
          </div>
        )}
      </div>
    </div>
  );
};
