export type ItemKind = 'drug' | 'fluid';
export type CompatibilityStatus = 'ok' | 'caution' | 'bad';
export type PredictionKey = CompatibilityStatus | 'unv';
export type VisualEffect = 'precip' | 'cloud' | 'color' | 'emulsion' | 'hidden' | 'clear';
export type CombinationMode = 'y' | 'b' | 's';

export interface SolutionItem {
  id: string;
  name: string;
  tint: string;
  kind: ItemKind;
}

export interface CompatibilityRule {
  a: string;
  b: string;
  status: CompatibilityStatus;
  effect: VisualEffect;
  title: string;
  why: string;
  tip: string;
  sequentialNote?: string;
  color?: string;
}

export interface PresetPair {
  a: string;
  b: string;
  label: string;
  status: CompatibilityStatus;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const ITEMS: SolutionItem[] = [
  { id: 'CRO', name: 'Ceftriaxone', tint: '#f1e3a0', kind: 'drug' },
  { id: 'CaG', name: 'Calcium gluconate', tint: '#dbe9f5', kind: 'drug' },
  { id: 'PHT', name: 'Phenytoin', tint: '#e4eef0', kind: 'drug' },
  { id: 'AmB', name: 'Amphotericin B (conventional)', tint: '#f0b25a', kind: 'drug' },
  { id: 'LAmB', name: 'Amphotericin B (liposomal)', tint: '#f4d9a0', kind: 'drug' },
  { id: 'NaB', name: 'Sodium bicarbonate', tint: '#d9ecf0', kind: 'drug' },
  { id: 'KPh', name: 'Potassium phosphate', tint: '#e3ecd9', kind: 'drug' },
  { id: 'MIN', name: 'Minocycline', tint: '#f2dc8e', kind: 'drug' },
  { id: 'DZP', name: 'Diazepam', tint: '#e8e2f0', kind: 'drug' },
  { id: 'DBT', name: 'Dobutamine', tint: '#d6ecee', kind: 'drug' },
  { id: 'AMP', name: 'Ampicillin', tint: '#efe6c8', kind: 'drug' },
  { id: 'FUR', name: 'Furosemide', tint: '#e6f0dc', kind: 'drug' },
  { id: 'MDZ', name: 'Midazolam', tint: '#e2e4f3', kind: 'drug' },
  { id: 'PRO', name: 'Propofol (lipid emulsion)', tint: '#fbf6e6', kind: 'drug' },
  { id: 'HEP', name: 'Heparin', tint: '#e9e3f0', kind: 'drug' },
  { id: 'VAN', name: 'Vancomycin', tint: '#e7cfae', kind: 'drug' },
  { id: 'NS', name: '0.9% Sodium chloride', tint: '#d8e6f3', kind: 'fluid' },
  { id: 'D5W', name: '5% Dextrose (D5W)', tint: '#e9efd2', kind: 'fluid' },
  { id: 'LR', name: 'Lactated Ringer’s', tint: '#d5e9e6', kind: 'fluid' },
  { id: 'SWFI', name: 'Sterile water for injection', tint: '#e4eef6', kind: 'fluid' },
];

export const ITEMS_BY_ID: Record<string, SolutionItem> = Object.fromEntries(
  ITEMS.map((item) => [item.id, item])
);

export const RULES: CompatibilityRule[] = [
  {
    a: 'CRO',
    b: 'CaG',
    status: 'bad',
    effect: 'precip',
    title: 'Ceftriaxone + calcium: insoluble salt',
    why: 'Ceftriaxone binds calcium and forms an insoluble ceftriaxone-calcium precipitate. Fatal lung and kidney deposits have occurred in neonates.',
    tip: 'Never co-infuse in any age group. Not to be used together in neonates (28 days or younger).',
    sequentialNote:
      'Older than 28 days: sequential use may be allowed only after a full line flush with a compatible fluid. In neonates it stays prohibited.',
  },
  {
    a: 'CRO',
    b: 'LR',
    status: 'bad',
    effect: 'precip',
    title: 'Ceftriaxone + Lactated Ringer’s: calcium again',
    why: 'Lactated Ringer’s contains calcium, so the same insoluble ceftriaxone-calcium salt forms.',
    tip: 'Dilute ceftriaxone in NS or D5W.',
    sequentialNote:
      'Older than 28 days: flush the line fully with NS between them. In neonates, avoid entirely.',
  },
  {
    a: 'CRO',
    b: 'VAN',
    status: 'bad',
    effect: 'precip',
    title: 'Ceftriaxone + vancomycin: precipitate',
    why: 'A physical incompatibility documented at Y-site concentrations. The mixture turns cloudy or crystalline.',
    tip: 'Give separately and flush the line with NS between doses.',
  },
  {
    a: 'CRO',
    b: 'NS',
    status: 'ok',
    effect: 'clear',
    title: 'Ceftriaxone + saline: compatible',
    why: 'No calcium present, so no precipitation within usual concentrations.',
    tip: 'Still confirm no calcium-containing fluid or TPN shares the line.',
  },
  {
    a: 'CRO',
    b: 'D5W',
    status: 'ok',
    effect: 'clear',
    title: 'Ceftriaxone + D5W: compatible',
    why: 'Acceptable diluent within usual concentrations.',
    tip: 'Check the label for time limits.',
  },
  {
    a: 'PHT',
    b: 'D5W',
    status: 'bad',
    effect: 'precip',
    title: 'Phenytoin + D5W: crystallizes',
    why: 'Phenytoin is a weak acid, kept soluble at about pH 12 with propylene glycol. Diluting into a lower-pH dextrose solution drops it out as crystals.',
    tip: 'Use NS only and flush the line with NS before and after.',
  },
  {
    a: 'PHT',
    b: 'LR',
    status: 'bad',
    effect: 'precip',
    title: 'Phenytoin + Lactated Ringer’s: precipitate',
    why: 'The lower pH and electrolytes of LR reduce phenytoin solubility.',
    tip: 'NS is the only labeled diluent.',
  },
  {
    a: 'PHT',
    b: 'NS',
    status: 'caution',
    effect: 'cloud',
    title: 'Phenytoin + saline: works, with conditions',
    why: 'Stable only at low concentration and for a limited time. Haze can develop as it slowly leaves solution.',
    tip: 'Use an in-line 0.22 micron filter, infuse promptly, inspect for haze. Do not confuse with fosphenytoin.',
  },
  {
    a: 'PHT',
    b: 'MDZ',
    status: 'bad',
    effect: 'precip',
    title: 'Phenytoin + midazolam: instant precipitate',
    why: 'Strongly alkaline phenytoin (pH about 12) meets acidic midazolam (pH about 3.5). The pH drops and phenytoin crystallizes.',
    tip: 'Separate lines.',
  },
  {
    a: 'AmB',
    b: 'NS',
    status: 'bad',
    effect: 'precip',
    title: 'Amphotericin B + saline: aggregates',
    why: 'The conventional colloidal suspension is destabilized by electrolytes, so particles clump and settle.',
    tip: 'Reconstitute with sterile water, dilute in D5W only.',
  },
  {
    a: 'AmB',
    b: 'LR',
    status: 'bad',
    effect: 'precip',
    title: 'Amphotericin B + Lactated Ringer’s: aggregates',
    why: 'Electrolytes in LR destabilize the colloid just as saline does.',
    tip: 'D5W only. Flush shared lines with D5W.',
  },
  {
    a: 'AmB',
    b: 'D5W',
    status: 'ok',
    effect: 'clear',
    title: 'Amphotericin B + D5W: the labeled diluent',
    why: 'Conventional amphotericin B is diluted in D5W after reconstitution with sterile water.',
    tip: 'Check pH of the dextrose lot against the label.',
  },
  {
    a: 'LAmB',
    b: 'NS',
    status: 'bad',
    effect: 'cloud',
    title: 'Liposomal amphotericin B + saline: vesicles destabilize',
    why: 'Saline disturbs the lipid vesicles so they aggregate and the dispersion changes appearance.',
    tip: 'Reconstitute with sterile water and dilute in D5W. Do not swap with the conventional product.',
  },
  {
    a: 'LAmB',
    b: 'D5W',
    status: 'ok',
    effect: 'clear',
    title: 'Liposomal amphotericin B + D5W: labeled diluent',
    why: 'Dilution in D5W after reconstitution with sterile water is the labeled method.',
    tip: 'Do not mix with other drugs.',
  },
  {
    a: 'NaB',
    b: 'CaG',
    status: 'bad',
    effect: 'precip',
    title: 'Bicarbonate + calcium: chalky solid',
    why: 'Calcium and bicarbonate form insoluble calcium carbonate.',
    tip: 'Separate lines, flush well during resuscitation.',
  },
  {
    a: 'NaB',
    b: 'LR',
    status: 'caution',
    effect: 'cloud',
    title: 'Bicarbonate + Lactated Ringer’s: possible haze',
    why: 'LR contains calcium, so calcium carbonate may form at higher bicarbonate concentrations.',
    tip: 'Prefer a separate line.',
  },
  {
    a: 'NaB',
    b: 'DBT',
    status: 'bad',
    effect: 'color',
    title: 'Bicarbonate + dobutamine: oxidizes, turns pink',
    why: 'Catecholamines oxidize quickly at alkaline pH, so potency falls and the solution turns pink or brown.',
    tip: 'Separate lines. Discard any discolored solution.',
    color: '#e9a3b8',
  },
  {
    a: 'NaB',
    b: 'MDZ',
    status: 'bad',
    effect: 'precip',
    title: 'Bicarbonate + midazolam: free base crashes out',
    why: 'Midazolam is soluble when acidic. In an alkaline mix it converts to a poorly soluble form.',
    tip: 'Separate lines and flush.',
  },
  {
    a: 'NaB',
    b: 'VAN',
    status: 'bad',
    effect: 'precip',
    title: 'Bicarbonate + vancomycin: precipitate',
    why: 'Acidic vancomycin is destabilized by alkaline solutions.',
    tip: 'Separate lines and flush with NS.',
  },
  {
    a: 'CaG',
    b: 'KPh',
    status: 'bad',
    effect: 'precip',
    title: 'Calcium + phosphate: calcium phosphate',
    why: 'Insoluble calcium phosphate forms. It is a classic TPN hazard and can block pulmonary vessels.',
    tip: 'Never in one bag or line. TPN uses strict solubility protocols.',
  },
  {
    a: 'KPh',
    b: 'LR',
    status: 'caution',
    effect: 'cloud',
    title: 'Phosphate + Lactated Ringer’s: calcium risk',
    why: 'LR contains calcium, so calcium phosphate may form at higher concentrations or pH.',
    tip: 'Use NS or D5W as the carrier for phosphate.',
  },
  {
    a: 'CaG',
    b: 'MIN',
    status: 'bad',
    effect: 'hidden',
    title: 'Calcium + minocycline: invisible chelation',
    why: 'Calcium binds minocycline into an inactive complex. Nothing visible needs to happen.',
    tip: 'Don’t mix. A clear bag is not proof of compatibility.',
  },
  {
    a: 'DZP',
    b: 'NS',
    status: 'bad',
    effect: 'cloud',
    title: 'Diazepam + saline: milky haze',
    why: 'Diazepam is water-insoluble and formulated in organic cosolvents. Dilution in a watery fluid strips the solvent and the drug separates. It also sticks to PVC bags.',
    tip: 'Do not dilute in bags. Give slowly undiluted into the line near the patient.',
  },
  {
    a: 'DZP',
    b: 'D5W',
    status: 'bad',
    effect: 'cloud',
    title: 'Diazepam + D5W: milky haze',
    why: 'Same cosolvent problem as with saline, plus loss of dose to plastic.',
    tip: 'Do not dilute in bags.',
  },
  {
    a: 'AMP',
    b: 'D5W',
    status: 'caution',
    effect: 'hidden',
    title: 'Ampicillin + D5W: slow hidden breakdown',
    why: 'The bag can stay perfectly clear while the beta-lactam ring hydrolyzes faster in dextrose, so potency drops within hours.',
    tip: 'Prefer NS and follow the label’s time limits.',
  },
  {
    a: 'AMP',
    b: 'NS',
    status: 'ok',
    effect: 'clear',
    title: 'Ampicillin + saline: preferred diluent',
    why: 'More stable than in dextrose, within the time limits on the label.',
    tip: 'Use within the labeled window.',
  },
  {
    a: 'FUR',
    b: 'MDZ',
    status: 'bad',
    effect: 'precip',
    title: 'Furosemide + midazolam: pH clash',
    why: 'Furosemide is alkaline (pH 8 to 9) and midazolam acidic (pH 3 to 4). Where they meet the pH falls and furosemide precipitates as the free acid.',
    tip: 'Separate lines or flush fully with NS.',
  },
  {
    a: 'FUR',
    b: 'VAN',
    status: 'bad',
    effect: 'precip',
    title: 'Furosemide + vancomycin: precipitate',
    why: 'Alkaline furosemide and acidic vancomycin form a visible precipitate.',
    tip: 'Separate lines or flush between.',
  },
  {
    a: 'HEP',
    b: 'VAN',
    status: 'bad',
    effect: 'precip',
    title: 'Heparin + vancomycin: complex',
    why: 'Anionic heparin and cationic vancomycin can form an insoluble complex, especially at higher concentrations.',
    tip: 'Flush with NS between them.',
  },
  {
    a: 'PRO',
    b: 'MDZ',
    status: 'caution',
    effect: 'emulsion',
    title: 'Propofol + midazolam: emulsion at risk',
    why: 'Propofol is a lipid emulsion. Changes in pH or ionic balance can make droplets merge and separate (cracking).',
    tip: 'Only where a reference confirms the exact concentrations and products.',
  },
  {
    a: 'VAN',
    b: 'NS',
    status: 'ok',
    effect: 'clear',
    title: 'Vancomycin + saline: compatible',
    why: 'A standard diluent.',
    tip: 'Follow label concentration and rate limits.',
  },
  {
    a: 'VAN',
    b: 'D5W',
    status: 'ok',
    effect: 'clear',
    title: 'Vancomycin + D5W: compatible',
    why: 'A standard diluent.',
    tip: 'Follow label concentration and rate limits.',
  },
];

const RULES_MAP: Record<string, CompatibilityRule> = Object.fromEntries(
  RULES.map((rule) => [[rule.a, rule.b].sort().join('|'), rule])
);

export function getCompatibilityRule(idA: string, idB: string): CompatibilityRule | null {
  return RULES_MAP[[idA, idB].sort().join('|')] ?? null;
}

export const COMBINATION_MODES: { value: CombinationMode; label: string; context: string }[] = [
  {
    value: 'y',
    label: 'Y-site (meet in the line)',
    context:
      'Y-site: contact time is short, but precipitates can still form and block the line. Flush with a compatible fluid between agents.',
  },
  {
    value: 'b',
    label: 'Same bag (admixture)',
    context:
      'Same bag: long contact and higher concentration. This is the worst case for both physical and chemical reactions.',
  },
  {
    value: 's',
    label: 'Back-to-back through one line',
    context:
      'Back-to-back: usually safer if the line is fully flushed with a compatible fluid between doses.',
  },
];

export const EFFECT_CAPTIONS: Record<VisualEffect, string> = {
  precip: 'White solid settles out',
  cloud: 'Haze or milky turbidity',
  color: 'Color change',
  emulsion: 'Oil layer separates',
  hidden: 'Looks clear. The problem is invisible.',
  clear: 'Clear, blended mixture',
};

export const PREDICTION_LABELS: Record<PredictionKey, string> = {
  ok: 'Compatible',
  caution: 'Caution',
  bad: 'Incompatible',
  unv: 'Unverified',
};

export const POTENCY_TARGETS: Record<CompatibilityStatus, Partial<Record<VisualEffect, number>>> = {
  bad: { precip: 0.55, cloud: 0.6, color: 0.35, hidden: 0.12, emulsion: 0.7 },
  caution: { precip: 0.7, cloud: 0.75, hidden: 0.8, emulsion: 0.7 },
  ok: {},
};

export const PRESETS: PresetPair[] = [
  { a: 'PHT', b: 'D5W', label: 'Phenytoin + D5W', status: 'bad' },
  { a: 'PHT', b: 'NS', label: 'Phenytoin + NS', status: 'caution' },
  { a: 'CRO', b: 'LR', label: 'Ceftriaxone + LR', status: 'bad' },
  { a: 'DZP', b: 'NS', label: 'Diazepam + NS', status: 'bad' },
  { a: 'NaB', b: 'DBT', label: 'Bicarb + Dobutamine', status: 'bad' },
  { a: 'AMP', b: 'D5W', label: 'Ampicillin + D5W', status: 'caution' },
  { a: 'CaG', b: 'MIN', label: 'Calcium + Minocycline', status: 'bad' },
  { a: 'AMP', b: 'NS', label: 'Ampicillin + NS', status: 'ok' },
  { a: 'PRO', b: 'MDZ', label: 'Propofol + Midazolam', status: 'caution' },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    question: 'Who designed you?',
    options: ['Yousif', 'Mohammed', 'YahYa'],
    correctIndex: 0,
    explanation: "It's Yousif.",
  },
  {
    question: 'Which diluent does phenytoin injection call for?',
    options: ['D5W', '0.9% sodium chloride', 'Lactated Ringer’s'],
    correctIndex: 1,
    explanation:
      'Saline only. In dextrose the pH falls and phenytoin crystallizes out.',
  },
  {
    question: 'Ceftriaxone and a calcium-containing IV fluid in the same line (Y-site):',
    options: ['Fine in adults', 'Not to be co-infused at any age', 'Fine if the bag looks clear'],
    correctIndex: 1,
    explanation:
      'The ceftriaxone-calcium precipitate has caused fatal lung and kidney deposits, and neonates are most at risk.',
  },
  {
    question: 'A clear mixture proves the drugs are compatible.',
    options: ['True', 'False'],
    correctIndex: 1,
    explanation:
      'False. Hydrolysis (ampicillin in dextrose), chelation (calcium + minocycline) and subvisible particles can occur with no visible change.',
  },
  {
    question: 'Why does dobutamine turn pink with sodium bicarbonate?',
    options: [
      'Oxidation of the catecholamine at alkaline pH',
      'Bicarbonate crystals form',
      'The solvent evaporates',
    ],
    correctIndex: 0,
    explanation:
      'Catecholamines oxidize quickly in alkaline solutions, losing potency as they discolor.',
  },
  {
    question: 'Which fluid is used to dilute conventional amphotericin B?',
    options: ['0.9% sodium chloride', 'Lactated Ringer’s', '5% dextrose'],
    correctIndex: 2,
    explanation:
      'Saline electrolytes cause aggregation. Reconstitute with sterile water, then dilute in D5W.',
  },
  {
    question: 'Furosemide meets midazolam at a Y-site. What happens?',
    options: [
      'Furosemide precipitates because the pH drops',
      'Nothing, both are clear',
      'Midazolam oxidizes',
    ],
    correctIndex: 0,
    explanation:
      'Alkaline furosemide meets acidic midazolam and falls out as the free acid. Use separate lines or flush fully.',
  },
  {
    question: 'A pair isn’t listed in your reference. Safest default?',
    options: [
      'Assume compatible',
      'Treat as unverified: separate lines or flush',
      'Mix a little to test',
    ],
    correctIndex: 1,
    explanation:
      'No data means no assurance. Use separate lines until a reference confirms.',
  },
];

export const BASE_FLUID_COLOR = '#bae6fd';

function parseColorChannels(color: string): [number, number, number] {
  if (color.startsWith('#') && color.length >= 7) {
    return [
      parseInt(color.slice(1, 3), 16),
      parseInt(color.slice(3, 5), 16),
      parseInt(color.slice(5, 7), 16),
    ];
  }
  const match = color.match(/\d+/g);
  if (match && match.length >= 3) {
    return [Number(match[0]), Number(match[1]), Number(match[2])];
  }
  return [186, 230, 253];
}

export function blendColors(colorA: string, colorB: string): string {
  const [r1, g1, b1] = parseColorChannels(colorA);
  const [r2, g2, b2] = parseColorChannels(colorB);
  return `rgb(${Math.round((r1 + r2) / 2)}, ${Math.round((g1 + g2) / 2)}, ${Math.round((b1 + b2) / 2)})`;
}

export function getItemDisplayColor(item: SolutionItem): string {
  return item.kind === 'drug' ? blendColors(BASE_FLUID_COLOR, item.tint) : BASE_FLUID_COLOR;
}
