import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Calculator,
  ClipboardCheck,
  FlaskConical,
  Grid3x3,
  Moon,
  Play,
  Shuffle,
  Sun,
  X,
} from 'lucide-react';
import {
  COMBINATION_MODES,
  CombinationMode,
  CompatibilityRule,
  EFFECT_CAPTIONS,
  ITEMS,
  ITEMS_BY_ID,
  POTENCY_TARGETS,
  PREDICTION_LABELS,
  PRESETS,
  PredictionKey,
  RULES,
  VisualEffect,
  blendColors,
  getCompatibilityRule,
  getItemDisplayColor,
} from './data/ivData';
import {
  BlobState,
  IvApparatus,
  ParticleState,
  SimulationSnapshot,
} from './components/IvApparatus';
import { PotencyChart } from './components/PotencyChart';
import { SimulationResultCard } from './components/SimulationResultCard';
import { CompatibilityMatrix } from './components/CompatibilityMatrix';
import { AgentReference } from './components/AgentReference';
import { InfusionCalculator } from './components/InfusionCalculator';
import { PharmacologyQuiz } from './components/PharmacologyQuiz';
import { SolutionPicker } from './components/SolutionPicker';
import { soundEngine } from './utils/soundEngine';

type ActiveSection = 'simulator' | 'matrix' | 'calculator' | 'reference' | 'quiz';

interface InternalSimState {
  t: number;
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
  ef: VisualEffect;
  mode: CombinationMode;
  rule: CompatibilityRule | null;
  running: boolean;
  paused: boolean;
  shown: boolean;
  particles: ParticleState[];
  blobs: BlobState[];
  bins: number[];
  plug: number;
  acc: number;
  ba: number;
  top: number;
  dp: number;
  ds: number;
  dy: number;
  dv: number;
  rp: number;
  wavePhase: number;
  off: number;
  pot: number;
  potT: number;
  flow: number;
  mol: boolean;
  col: string;
  f1: boolean;
  f2: boolean;
  fm: string | null;
  caption: string;
  nextId: number;
  potencyHistory: { t: number; v: number }[];
  lastSampleT: number;
}

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function createInitialSimState(
  idA: string,
  idB: string,
  mode: CombinationMode
): InternalSimState {
  const itemA = ITEMS_BY_ID[idA] ?? ITEMS[0];
  const itemB = ITEMS_BY_ID[idB] ?? ITEMS[1];
  const ca = getItemDisplayColor(itemA);
  const cb = getItemDisplayColor(itemB);

  return {
    t: 0,
    ca,
    cb,
    bagFill: ca,
    lumStroke: ca,
    lum2Stroke: '#ffffff',
    lum2Opacity: 0,
    frontRadius: 0,
    frontFill: '#ffffff',
    frontOpacity: 0,
    emuHeight: 0,
    plungerOffset: 0,
    branchOpacity: 1,
    ef: 'clear',
    mode,
    rule: null,
    running: false,
    paused: false,
    shown: false,
    particles: [],
    blobs: [],
    bins: Array(10).fill(0),
    plug: 0,
    acc: 0,
    ba: 0,
    top: 0,
    dp: 0,
    ds: 0,
    dy: 189,
    dv: 0,
    rp: 1,
    wavePhase: 0,
    off: 0,
    pot: 1,
    potT: 1,
    flow: 1,
    mol: false,
    col: '#f472b6',
    f1: false,
    f2: false,
    fm: null,
    caption: '',
    nextId: 1,
    potencyHistory: [{ t: 0, v: 1 }],
    lastSampleT: 0,
  };
}

function toSnapshot(s: InternalSimState): SimulationSnapshot {
  return {
    t: s.t,
    running: s.running,
    paused: s.paused,
    shown: s.shown,
    ca: s.ca,
    cb: s.cb,
    bagFill: s.bagFill,
    lumStroke: s.lumStroke,
    lum2Stroke: s.lum2Stroke,
    lum2Opacity: s.lum2Opacity,
    frontRadius: s.frontRadius,
    frontFill: s.frontFill,
    frontOpacity: s.frontOpacity,
    emuHeight: s.emuHeight,
    plungerOffset: s.plungerOffset,
    branchOpacity: s.branchOpacity,
    dropCy: s.ds === 0 ? 189 : s.dy,
    dropR: s.ds === 0 ? Math.min(3.5, s.dp * 3.5) : s.dy >= 214 ? 0 : 3.2,
    dropletTrail:
      s.ds === 1 && s.dy > 190
        ? [1, 2, 3, 4, 5]
            .map((step) => {
              const ty = s.dy - step * 3.4;
              return {
                y: ty,
                r: Math.max(0.7, 3.0 - step * 0.48),
                opacity: ty >= 189 ? Math.max(0, 0.58 - step * 0.1) : 0,
              };
            })
            .filter((pt) => pt.opacity > 0)
        : [],
    meniscusPhase: s.wavePhase,
    meniscusAmp: (1 - s.rp) * 2.6 + 0.35 * s.flow,
    rippleRx: 2 + s.rp * 11,
    rippleRy: 1 + s.rp * 2.5,
    rippleOpacity: s.rp < 1 ? (1 - s.rp) * 0.9 : 0,
    flowOffset: s.off % 9,
    potency: s.pot,
    potencyHistory: [...s.potencyHistory],
    flowRatePct: s.flow * 100,
    plug: s.plug,
    molVisible: s.mol,
    particles: s.particles.map((p) => ({ ...p })),
    blobs: s.blobs.map((b) => ({ ...b })),
    caption: s.caption,
  };
}

const THEME_STORAGE_KEY = 'iv_lab_theme';
const STREAK_STORAGE_KEY = 'iv_lab_streak';
const SOUND_STORAGE_KEY = 'iv_lab_sound_enabled';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [activeSection, setActiveSection] = useState<ActiveSection>('simulator');
  const [showRestrictionsModal, setShowRestrictionsModal] = useState(false);
  const [solutionAId, setSolutionAId] = useState('CRO');
  const [solutionBId, setSolutionBId] = useState('LR');
  const [mode, setMode] = useState<CombinationMode>('y');
  const [timeScale, setTimeScale] = useState(1);
  const [flowRatePct, setFlowRatePct] = useState(100);
  const [predictFirst, setPredictFirst] = useState(false);
  const [awaitingPrediction, setAwaitingPrediction] = useState(false);

  const [streak, setStreak] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STREAK_STORAGE_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const [resultVisible, setResultVisible] = useState(false);
  const [sameItemError, setSameItemError] = useState(false);
  const [activeRule, setActiveRule] = useState<CompatibilityRule | null>(null);
  const [lastPredictionResult, setLastPredictionResult] = useState<{
    predicted: PredictionKey;
    correct: boolean;
    streak: number;
  } | null>(null);

  const pendingPredictionRef = useRef<PredictionKey | null>(null);
  const simRef = useRef<InternalSimState>(createInitialSimState('CRO', 'LR', 'y'));
  const [simSnapshot, setSimSnapshot] = useState<SimulationSnapshot>(() =>
    toSnapshot(simRef.current)
  );

  const timeScaleRef = useRef(timeScale);
  const flowRateRef = useRef(flowRatePct);
  const predictFirstRef = useRef(predictFirst);

  useEffect(() => {
    timeScaleRef.current = timeScale;
  }, [timeScale]);

  useEffect(() => {
    flowRateRef.current = flowRatePct;
  }, [flowRatePct]);

  useEffect(() => {
    if (!showRestrictionsModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowRestrictionsModal(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showRestrictionsModal]);

  useEffect(() => {
    predictFirstRef.current = predictFirst;
  }, [predictFirst]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [soundEnabled]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) soundEngine.unlock();
      return next;
    });
  }, []);

  const advanceSimulation = useCallback(
    (rawDt: number, idA: string, idB: string) => {
      const s = simRef.current;
      const fr = flowRateRef.current / 100;
      const d = rawDt * timeScaleRef.current;
      const f = Math.max(0, 1 - s.plug / 16) * fr;
      s.flow = f;

      // Drip chamber droplet animation (swells at top nozzle y=189, falls down to meniscus y=214)
      if (s.ds === 0) {
        s.dy = 189;
        s.dp += d * f * 1.1;
        if (s.dp >= 1) {
          s.ds = 1;
          s.dy = 189;
          s.dv = 35;
        }
      } else {
        s.dv += 420 * d;
        s.dy += s.dv * d;
        if (s.dy >= 214) {
          s.ds = 0;
          s.dp = 0;
          s.dy = 189;
          s.dv = 0;
          s.rp = 0;
          if (s.running && !s.paused) {
            soundEngine.playDrip(f);
          }
        }
      }
      s.rp = Math.min(1, s.rp + d * 1.8);
      s.wavePhase += d * (5.5 + (1 - s.rp) * 10);
      s.off -= d * 40 * f;

      if (!s.running || s.paused) return;

      s.t += d;
      const t = s.t;
      const ef = s.ef;
      const bg = s.mode === 'b';

      s.plungerOffset = -9 * ease(t / 2.6);
      s.branchOpacity = t < 3 ? 1 : 0.3;

      if (bg) {
        if (t < 2.6) {
          s.ba += d * 14;
          while (s.ba >= 1) {
            s.ba -= 1;
            s.blobs.push({
              id: s.nextId++,
              x: 152 + rand(-3, 3),
              y: 44,
              vy: rand(30, 46),
              r: 3,
              l: 0,
            });
          }
        }
        s.blobs = s.blobs.filter((o) => {
          o.l += d;
          o.y += o.vy * d;
          o.vy *= Math.pow(0.5, d);
          o.r += d * 7;
          const op = Math.max(0, 0.9 - o.l * 0.2);
          return op > 0;
        });

        const frontOpacityTarget =
          ef === 'cloud' ? 0.8 : ef === 'color' ? 0.88 : ef === 'precip' ? 0.3 : 0;
        s.frontRadius = ease((t - 0.4) / 7) * 175;
        s.frontFill = ef === 'color' ? s.col : '#ffffff';
        s.frontOpacity = frontOpacityTarget * ease((t - 0.4) / 2);

        if (t > 0.8 && !s.f1) {
          s.f1 = true;
          const mixed = ef === 'color' ? s.col : blendColors(s.ca, s.cb);
          s.bagFill = mixed;
          s.fm = mixed;
        }
        if (t > 6 && !s.f2 && s.fm) {
          s.f2 = true;
          s.lumStroke = s.fm;
        }
      } else {
        const lumMap: Partial<Record<VisualEffect, [string, number]>> = {
          precip: ['#f1f5f9', 0.55],
          cloud: ['#ffffff', 0.85],
          color: [s.col, 0.9],
          emulsion: ['#fef08a', 0.8],
        };
        const [strokeCol, opTarget] = lumMap[ef] ?? [blendColors(s.ca, s.cb), 0.9];
        s.lum2Stroke = strokeCol;
        s.lum2Opacity = opTarget * ease((t - 0.3) / 2.2);
      }

      if (ef === 'precip') {
        const windowRange = bg ? [0.8, 4.6] : [0.5, 5];
        const rate = bg ? 14 : s.mode === 's' ? 7 : 13;
        if (t > windowRange[0] && t < windowRange[1]) {
          s.acc += d * rate;
          while (s.acc >= 1) {
            s.acc -= 1;
            const rf = bg ? rand(1.1, 3) : rand(0.9, 1.7);
            s.particles.push(
              bg
                ? {
                    id: s.nextId++,
                    x: rand(138, 166),
                    y: rand(52, 95),
                    rf,
                    r: 0,
                    st: 'fall',
                    t: 0,
                    vt: 3 + rf * 6,
                    ph: rand(0, 6),
                    vx: rand(-8, 8),
                    sl: Math.random() < 0.35,
                    jx: rand(-1.5, 1.5),
                  }
                : {
                    id: s.nextId++,
                    x: 115 + rand(-1.5, 1.5),
                    y: 262,
                    rf,
                    r: 0,
                    st: 'neck',
                    t: 0,
                    vt: 0,
                    ph: 0,
                    vx: 0,
                    sl: false,
                    jx: rand(-1.5, 1.5),
                  }
            );
          }
        }
      }

      if (ef === 'emulsion' && bg && t > 1 && t < 5) {
        s.acc += d * 10;
        while (s.acc >= 1) {
          s.acc -= 1;
          const r = rand(1, 1.9);
          s.particles.push({
            id: s.nextId++,
            x: rand(62, 168),
            y: rand(60, 160),
            rf: r,
            r,
            st: 'oil',
            t: 0,
            vt: 5 + r * 7,
            ph: rand(0, 6),
            vx: 0,
            sl: false,
            jx: 0,
          });
        }
      }

      s.particles = s.particles.filter((p) => {
        p.t += d;
        if (p.st === 'oil') {
          p.y -= p.vt * d;
          p.x += Math.sin(p.t * 3 + p.ph) * 0.1;
          if (p.y <= 47 + s.top) {
            s.top = Math.min(30, s.top + 0.5);
            s.emuHeight = s.top;
            return false;
          }
        } else if (p.st === 'mol') {
          p.x = Math.max(62, Math.min(168, p.x + rand(-0.6, 0.6)));
          p.y = Math.max(52, Math.min(160, p.y + rand(-0.6, 0.6)));
        } else {
          if (p.r < p.rf) p.r = Math.min(p.rf, p.r + d * p.rf * 1.1);
          if (p.st === 'fall') {
            p.vx *= Math.pow(0.4, d);
            p.x = Math.max(
              62,
              Math.min(168, p.x + p.vx * d + Math.sin(p.t * 2.3 + p.ph) * 0.12)
            );
            p.y += p.vt * ease((p.t - 0.5) / 1.5) * d;
            const k = Math.max(0, Math.min(9, Math.floor((p.x - 60) / 11)));
            const fy = 163 - s.bins[k];
            if (p.y >= fy) {
              p.y = fy;
              s.bins[k] += p.rf * 0.45;
              p.st = p.sl ? 'slide' : 'rest';
            }
          } else if (p.st === 'slide') {
            const dx = 115 - p.x;
            p.x += Math.sign(dx) * Math.min(Math.abs(dx), 14 * d);
            p.y = 162;
            if (Math.abs(dx) < 1.5) {
              p.st = 'neck';
              p.x = 115;
            }
          } else if (p.st === 'neck') {
            p.x += (115 + p.jx - p.x) * Math.min(1, d * 3);
            p.y += 30 * s.flow * d;
            const lim = 324 - s.plug * 0.9;
            if (p.y >= lim) {
              p.y = lim;
              p.st = 'plug';
              s.plug += 0.5;
            }
          } else if (p.st === 'wash') {
            p.y += 130 * d;
            if (p.y > 340) return false;
          }
        }
        return true;
      });

      if (s.rule) {
        s.pot = 1 - (1 - s.potT) * ease((t - 1) / (ef === 'hidden' ? 10 : 5));
      }

      if (t - s.lastSampleT >= 0.25) {
        s.lastSampleT = t;
        s.potencyHistory.push({ t, v: s.pot });
        if (s.potencyHistory.length > 90) {
          s.potencyHistory.shift();
        }
      }

      if (!s.shown && t >= (ef === 'precip' ? 7 : 4)) {
        s.shown = true;
        s.caption = s.rule ? EFFECT_CAPTIONS[ef] : 'Clear mixture (unverified)';
        setActiveRule(s.rule);
        setSameItemError(false);
        setResultVisible(true);

        const actualKey: PredictionKey = s.rule ? s.rule.status : 'unv';
        soundEngine.playMixAlert(actualKey);
        const pendingPred = pendingPredictionRef.current;
        if (pendingPred) {
          const isCorrect = pendingPred === actualKey;
          setStreak((prevStreak) => {
            const nextStreak = isCorrect ? prevStreak + 1 : 0;
            try {
              localStorage.setItem(STREAK_STORAGE_KEY, String(nextStreak));
            } catch {
              // Ignore storage errors
            }
            setLastPredictionResult({
              predicted: pendingPred,
              correct: isCorrect,
              streak: nextStreak,
            });
            return nextStreak;
          });
          pendingPredictionRef.current = null;
        } else {
          setLastPredictionResult(null);
        }
      }
      void idA;
      void idB;
    },
    []
  );

  // Main requestAnimationFrame loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      advanceSimulation(dt, solutionAId, solutionBId);
      setSimSnapshot(toSnapshot(simRef.current));
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [advanceSimulation, solutionAId, solutionBId]);

  const resetSimulation = useCallback(
    (nextA = solutionAId, nextB = solutionBId, nextMode = mode) => {
      simRef.current = createInitialSimState(nextA, nextB, nextMode);
      setSimSnapshot(toSnapshot(simRef.current));
      setResultVisible(false);
      setSameItemError(false);
      setActiveRule(null);
      setLastPredictionResult(null);
      setAwaitingPrediction(false);
    },
    [solutionAId, solutionBId, mode]
  );

  const executeRun = useCallback(
    (nextA = solutionAId, nextB = solutionBId, nextMode = mode) => {
      if (!predictFirstRef.current) {
        pendingPredictionRef.current = null;
      }
      const fresh = createInitialSimState(nextA, nextB, nextMode);
      simRef.current = fresh;
      setAwaitingPrediction(false);

      if (nextA === nextB) {
        setSameItemError(true);
        setResultVisible(true);
        setActiveRule(null);
        setLastPredictionResult(null);
        setSimSnapshot(toSnapshot(fresh));
        return;
      }

      const rule = getCompatibilityRule(nextA, nextB);
      fresh.rule = rule;
      fresh.ef = rule ? rule.effect : 'clear';
      fresh.running = true;
      fresh.paused = false;
      fresh.col = rule?.color || '#f472b6';
      fresh.potT = rule ? POTENCY_TARGETS[rule.status][rule.effect] ?? 1 : 1;
      fresh.caption = 'Contact time starts…';

      setSameItemError(false);
      setResultVisible(false);
      setActiveRule(rule);
      setSimSnapshot(toSnapshot(fresh));
    },
    [solutionAId, solutionBId, mode]
  );

  const handleMixClick = useCallback(() => {
    soundEngine.unlock();
    if (predictFirst && solutionAId !== solutionBId) {
      setAwaitingPrediction(true);
      setResultVisible(false);
      return;
    }
    pendingPredictionRef.current = null;
    executeRun(solutionAId, solutionBId, mode);
  }, [predictFirst, solutionAId, solutionBId, mode, executeRun]);

  const handlePredictionChoice = (key: PredictionKey) => {
    soundEngine.unlock();
    pendingPredictionRef.current = key;
    executeRun(solutionAId, solutionBId, mode);
  };

  const handleRandomPair = () => {
    soundEngine.unlock();
    let x: string;
    let y: string;
    if (Math.random() < 0.8) {
      const rule = RULES[Math.floor(Math.random() * RULES.length)];
      const swap = Math.random() < 0.5;
      x = swap ? rule.b : rule.a;
      y = swap ? rule.a : rule.b;
    } else {
      x = ITEMS[Math.floor(Math.random() * ITEMS.length)].id;
      do {
        y = ITEMS[Math.floor(Math.random() * ITEMS.length)].id;
      } while (y === x);
    }
    setSolutionAId(x);
    setSolutionBId(y);
    if (predictFirst) {
      resetSimulation(x, y, mode);
      setAwaitingPrediction(true);
    } else {
      pendingPredictionRef.current = null;
      executeRun(x, y, mode);
    }
  };

  const handleSelectPair = (a: string, b: string) => {
    soundEngine.unlock();
    setActiveSection('simulator');
    setSolutionAId(a);
    setSolutionBId(b);
    if (predictFirst) {
      resetSimulation(a, b, mode);
      setAwaitingPrediction(true);
    } else {
      pendingPredictionRef.current = null;
      executeRun(a, b, mode);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwapSolutions = () => {
    const nextA = solutionBId;
    const nextB = solutionAId;
    setSolutionAId(nextA);
    setSolutionBId(nextB);
    resetSimulation(nextA, nextB, mode);
  };

  const handleTogglePause = () => {
    const s = simRef.current;
    if (!s.running) return;
    s.paused = !s.paused;
    setSimSnapshot(toSnapshot(s));
  };

  const handleStepForward = () => {
    soundEngine.unlock();
    const s = simRef.current;
    if (!s.running) {
      executeRun(solutionAId, solutionBId, mode);
      simRef.current.paused = true;
    }
    const wasPaused = simRef.current.paused;
    simRef.current.paused = false;
    for (let i = 0; i < 20; i++) {
      advanceSimulation(0.05, solutionAId, solutionBId);
    }
    simRef.current.paused = wasPaused;
    setSimSnapshot(toSnapshot(simRef.current));
  };

  const handleFlushLine = () => {
    soundEngine.unlock();
    soundEngine.playFlush();
    const s = simRef.current;
    s.particles.forEach((p) => {
      if (p.st === 'neck' || p.st === 'plug') {
        p.st = 'wash';
      }
    });
    s.plug = 0;
    if (s.running) {
      s.caption = 'Line flushed. Anything still in the bag will keep coming.';
    }
    setSimSnapshot(toSnapshot(s));
  };

  const handleToggleRevealChemistry = () => {
    const s = simRef.current;
    if (!s.running) return;
    if (s.ef !== 'hidden') {
      s.caption = 'Nothing is hidden here: what you see is the problem.';
      setSimSnapshot(toSnapshot(s));
      return;
    }
    s.mol = !s.mol;
    s.particles = s.particles.filter((p) => p.st !== 'mol');
    if (s.mol) {
      for (let i = 0; i < 26; i++) {
        s.particles.push({
          id: s.nextId++,
          x: rand(64, 166),
          y: rand(55, 158),
          rf: 2,
          r: 2,
          st: 'mol',
          t: 0,
          vt: 0,
          ph: 0,
          vx: 0,
          sl: false,
          jx: 0,
        });
      }
      s.caption =
        'Red rings: degraded or bound drug (illustrative). The bag still looks clear.';
    } else {
      s.caption = EFFECT_CAPTIONS.hidden;
    }
    setSimSnapshot(toSnapshot(s));
  };

  const itemA = ITEMS_BY_ID[solutionAId] ?? ITEMS[0];
  const itemB = ITEMS_BY_ID[solutionBId] ?? ITEMS[1];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Minimal Top Bar */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('simulator');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            IV Compatibility Lab
          </a>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24 space-y-6">
        {/* Compact Teaching Disclaimer Strip + Hero Intro */}
        <div
          id="safety"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300/90 dark:border-amber-800/80 bg-amber-50/80 dark:bg-amber-950/30 px-3.5 py-2 text-xs text-amber-950 dark:text-amber-200"
        >
          <span className="font-medium">
            ▲ <strong>Teaching tool only</strong> — not for clinical infusion decisions.
          </span>
          <button
            type="button"
            onClick={() => setShowRestrictionsModal(true)}
            className="font-semibold text-amber-900 dark:text-amber-300 underline underline-offset-4 hover:text-amber-700 dark:hover:text-amber-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Alert and Restrictions Details
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              Intravenous Drug & Fluid Compatibility Sandbox
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Simulate physical precipitation, emulsion cracking, or hidden degradation, and check
              infusion drip rates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 shrink-0">
            <span>20 agents</span>
            <span aria-hidden="true">·</span>
            <span>32 rules</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Streak: {streak}</span>
          </div>
        </div>

        {activeSection === 'simulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* First / Beginning: Solution & Mixing Method Controls (5 columns) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                  {/* Solution A & B Selectors */}
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 items-end">
                      <SolutionPicker
                        id="solution-a"
                        label="Solution A (Primary bag)"
                        value={solutionAId}
                        onChange={(nextA) => {
                          setSolutionAId(nextA);
                          resetSimulation(nextA, solutionBId, mode);
                        }}
                      />

                      <button
                        type="button"
                        onClick={handleSwapSolutions}
                        title="Swap Solution A and Solution B"
                        aria-label="Swap Solution A and Solution B"
                        className="h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      >
                        <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <SolutionPicker
                        id="solution-b"
                        label="Solution B (Secondary)"
                        value={solutionBId}
                        onChange={(nextB) => {
                          setSolutionBId(nextB);
                          resetSimulation(solutionAId, nextB, mode);
                        }}
                      />
                    </div>

                    {/* Combination Mode */}
                    <div>
                      <label
                        htmlFor="combination-mode"
                        className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                      >
                        How are they combined?
                      </label>
                      <select
                        id="combination-mode"
                        value={mode}
                        onChange={(e) => {
                          const nextMode = e.target.value as CombinationMode;
                          setMode(nextMode);
                          resetSimulation(solutionAId, solutionBId, nextMode);
                        }}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-2 focus:outline-blue-600"
                      >
                        {COMBINATION_MODES.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Time Scale & Flow Rate Controls */}
                    <div className="grid grid-cols-2 gap-4 items-center">
                      <div>
                        <label
                          htmlFor="time-scale"
                          className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                        >
                          Time scale
                        </label>
                        <select
                          id="time-scale"
                          value={timeScale}
                          onChange={(e) => setTimeScale(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-mono focus:outline-2 focus:outline-blue-600"
                        >
                          <option value={0.5}>0.5x</option>
                          <option value={1}>1x</option>
                          <option value={2}>2x</option>
                          <option value={4}>4x</option>
                        </select>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label
                            htmlFor="flow-rate"
                            className="font-medium text-slate-600 dark:text-slate-300"
                          >
                            Flow rate
                          </label>
                          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                            {flowRatePct}%
                          </span>
                        </div>
                        <input
                          id="flow-rate"
                          type="range"
                          min={30}
                          max={200}
                          value={flowRatePct}
                          onChange={(e) => setFlowRatePct(Number(e.target.value))}
                          className="w-full accent-blue-600 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Challenge Mode Toggle */}
                    <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer select-none">
                      <span className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
                        <input
                          type="checkbox"
                          checked={predictFirst}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setPredictFirst(checked);
                            if (!checked) setAwaitingPrediction(false);
                          }}
                          className="rounded border-slate-300 dark:border-slate-600 accent-blue-600 w-4 h-4"
                        />
                        <span>Predict first (challenge mode)</span>
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        Streak: {streak}
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={handleMixClick}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>Mix solutions</span>
                    </button>
                  </div>

                  {/* Prediction Choice Prompt */}
                  {awaitingPrediction && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                        What will happen when {itemA.id} meets {itemB.id}? Choose your prediction:
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {(['ok', 'caution', 'bad', 'unv'] as PredictionKey[]).map((key) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handlePredictionChoice(key)}
                            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:border-blue-500 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {PREDICTION_LABELS[key]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Preset Quick Cases */}
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Classic teaching cases
                      </span>
                      <button
                        type="button"
                        onClick={handleRandomPair}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Random pair</span>
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESETS.map((preset) => {
                        const isSelected =
                          (solutionAId === preset.a && solutionBId === preset.b) ||
                          (solutionAId === preset.b && solutionBId === preset.a);
                        const statusTextTone =
                          preset.status === 'bad'
                            ? 'text-rose-700 dark:text-rose-400'
                            : preset.status === 'caution'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400';
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => handleSelectPair(preset.a, preset.b)}
                            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isSelected
                                ? 'border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100'
                                : `border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 ${statusTextTone}`
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Live Finding & Mechanism Card */}
                <SimulationResultCard
                  visible={resultVisible}
                  sameItemSelected={sameItemError}
                  solutionA={itemA}
                  solutionB={itemB}
                  rule={activeRule}
                  mode={mode}
                  lastPrediction={lastPredictionResult}
                />
              </div>

              {/* Second / Interactive Infusion Stage (7 columns) */}
              <div className="lg:col-span-7 space-y-4">
                <IvApparatus
                  solutionAId={itemA.id}
                  solutionAName={itemA.name}
                  solutionBId={itemB.id}
                  solutionBName={itemB.name}
                  mode={mode}
                  effect={simRef.current.ef}
                  sim={simSnapshot}
                  soundEnabled={soundEnabled}
                  onToggleSound={handleToggleSound}
                  onStartMix={handleMixClick}
                  onTogglePause={handleTogglePause}
                  onStepForward={handleStepForward}
                  onFlushLine={handleFlushLine}
                  onToggleRevealChemistry={handleToggleRevealChemistry}
                  onReset={() => resetSimulation()}
                />

                {resultVisible && !sameItemError && (
                  <PotencyChart
                    potency={simSnapshot.potency}
                    history={simSnapshot.potencyHistory}
                  />
                )}
              </div>
          </div>
        )}

        {activeSection === 'matrix' && (
          <CompatibilityMatrix
            selectedA={solutionAId}
            selectedB={solutionBId}
            onSelectPair={handleSelectPair}
          />
        )}

        {activeSection === 'calculator' && <InfusionCalculator />}

        {activeSection === 'reference' && (
          <AgentReference onSimulatePair={handleSelectPair} />
        )}

        {activeSection === 'quiz' && (
          <PharmacologyQuiz
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
          />
        )}

        {/* Scope & Dataset Footer */}
        <footer className="pt-4 pb-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p>
            Simplified dataset of 20 items. A pair shown as “not in dataset” is unverified, not safe.
            Concentration, pH, temperature, brand, and contact time all change real-world results.
          </p>
          <span className="font-mono whitespace-nowrap shrink-0">IV Compatibility Lab</span>
        </footer>
      </main>

      {/* Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Primary sections"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md pb-[env(safe-area-inset-bottom,0px)]"
      >
        <div className="max-w-3xl mx-auto px-2 py-1.5 grid grid-cols-5 gap-1">
          {(
            [
              { key: 'simulator', label: 'Simulator', Icon: FlaskConical },
              { key: 'matrix', label: 'Matrix', Icon: Grid3x3 },
              { key: 'calculator', label: 'Calculator', Icon: Calculator },
              { key: 'reference', label: 'Reference', Icon: BookOpen },
              { key: 'quiz', label: 'Quiz', Icon: ClipboardCheck },
            ] as const
          ).map(({ key, label, Icon }) => {
            const isActive = activeSection === key;
            return (
              <button
                key={key}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  setActiveSection(key);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg min-h-[48px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'bg-blue-50/90 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 font-medium'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-0 left-1/2 -translate-x-1/2 h-0.5 rounded-full transition-all duration-150 ${
                    isActive
                      ? 'w-8 bg-blue-600 dark:bg-blue-400 opacity-100'
                      : 'w-0 bg-transparent opacity-0'
                  }`}
                />
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-[11px] sm:text-xs leading-tight whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Alert and Restrictions Details Modal */}
      {showRestrictionsModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="restrictions-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
          onClick={() => setShowRestrictionsModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  ▲ Clinical Safety & Technical Restrictions
                </span>
                <h2
                  id="restrictions-modal-title"
                  className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5"
                >
                  Alert and Restrictions Details
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowRestrictionsModal(false)}
                aria-label="Close alert and restrictions details"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <p>
                <strong>Educational use only:</strong> Never use this simulator or its infusion rate
                calculator as a standalone reference to prepare, mix, or co-infuse real patient
                medications.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs">
                <li>
                  <strong>Limited dataset:</strong> Only 20 agents and 32 rules are modeled. A pair
                  marked “not in dataset” is <em>unverified</em>, never assume it is compatible.
                </li>
                <li>
                  <strong>Formulation & environmental variables:</strong> Drug concentration, diluent
                  pH, brand excipients/cosolvents, tubing material (PVC vs. non-PVC), temperature,
                  and contact duration alter real-world stability.
                </li>
                <li>
                  <strong>High-risk contraindications:</strong> Ceftriaxone and calcium-containing
                  solutions remain strictly contraindicated in neonates (≤ 28 days), even sequentially.
                </li>
                <li>
                  <strong>Illustrative models:</strong> Potency decay curves and particle visuals
                  are conceptual teaching trends, not validated stability assays.
                </li>
              </ul>
              <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                Always verify against current institutional protocols, Trissel’s Handbook on
                Injectable Drugs, Lexicomp, manufacturer product labeling, or a clinical pharmacist.
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowRestrictionsModal(false)}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
