'use strict';

// Single-source-of-truth adapter delegating all Portugal Segurança Social 2026–2027
// Subsídio de Desemprego (Decreto-Lei n.º 220/2006, DL n.º 166/2026,
// Portaria n.º 620-E/2026/1 IAS 2027 €555.39, DL n.º 236-B/2026 RMMG 2027 €970.00,
// Portaria n.º 476/2025/1 66y11m; 2026 historical: IAS €537.13, RMMG €920.00, 66y9m)
// exact EUR-cent BigInt calculations to calculator-kit.
const PtSubsidioDesempregoCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const PT_PARAMS = DESCRIPTOR.params.pt2027;

const DEFAULT_EVALUATION_DATE = '2027-01-01';

const LAW_META = Object.freeze({
  region: 'PT',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('pt-PT', {
      timeZone: LAW_META.timeZone || 'Europe/Lisbon',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MAX_TOTAL_12M_GROSS_CENTS = Number(PT_PARAMS.maxTotal12mGrossCents);
const MAX_IRS_RATE_PCT = Number(PT_PARAMS.maxIrsRatePct);
const MIN_INPUT_AGE = Number(PT_PARAMS.minInputAge);
const MAX_INPUT_AGE = Number(PT_PARAMS.maxInputAge);
const MAX_INPUT_AGE_MONTHS = Number(PT_PARAMS.maxInputAgeMonths);
const MAX_DAYS_WORKED_24M = Number(PT_PARAMS.maxDaysWorked24m);
const MAX_CONTRIB_MONTHS = Number(PT_PARAMS.maxContribMonths);
const MAX_CONTRIB_YEARS_LAST20 = Number(PT_PARAMS.maxContribYearsLast20);
const MIN_QUALIFYING_DAYS_24M = Number(PT_PARAMS.minQualifyingDays24m);
const IAS_CENTS = Number(PT_PARAMS.iasCents);
const RMMG_CENTS = Number(PT_PARAMS.rmmgCents);
const FLOOR_100_IAS_CENTS = Number(PT_PARAMS.floor100IasCents);
const FLOOR_115_IAS_CENTS = Number(PT_PARAMS.floor115IasCents);
const CAP_250_IAS_CENTS = Number(PT_PARAMS.cap250IasCents);

const DEFAULT_STATE = Object.freeze({
  total12mGrossCents: 1820000,
  irsRatePct: 12,
  ageYears: 35,
  ageMonths: 0,
  daysWorked24m: 720,
  contribMonthsSinceLast: 36,
  contribYearsLast20: 10,
  majoracao10: false,
  involuntaryIefp: true,
  hasPensionQualifying15y: false
});

const SCENARIO_PRESETS = Object.freeze({
  salMedio: DEFAULT_STATE,
  tetoIas: Object.freeze({
    total12mGrossCents: 3500000,
    irsRatePct: 20,
    ageYears: 42,
    ageMonths: 0,
    daysWorked24m: 720,
    contribMonthsSinceLast: 48,
    contribYearsLast20: 15,
    majoracao10: false,
    involuntaryIefp: true,
    hasPensionQualifying15y: false
  }),
  smnMin: Object.freeze({
    total12mGrossCents: 1358000,
    irsRatePct: 0,
    ageYears: 27,
    ageMonths: 0,
    daysWorked24m: 450,
    contribMonthsSinceLast: 18,
    contribYearsLast20: 5,
    majoracao10: false,
    involuntaryIefp: true,
    hasPensionQualifying15y: false
  }),
  majoracao: Object.freeze({
    total12mGrossCents: 1680000,
    irsRatePct: 0,
    ageYears: 52,
    ageMonths: 0,
    daysWorked24m: 720,
    contribMonthsSinceLast: 60,
    contribYearsLast20: 20,
    majoracao10: true,
    involuntaryIefp: true,
    hasPensionQualifying15y: false
  })
});

function assertFiniteNumber(n, name) {
  if (typeof n !== 'number' || !Number.isFinite(n)) {
    throw new TypeError(`${name} must be a finite number`);
  }
}

function assertSafeInteger(n, name) {
  if (typeof n !== 'number' || !Number.isSafeInteger(n)) {
    throw new TypeError(`${name} must be a safe integer`);
  }
}

// Sign-after-rounding EUR formatter: PT uses "1 342,83 €", EN uses "€1,342.83".
function fmtEur(n, lang = 'pt') {
  assertFiniteNumber(n, 'fmtEur');
  const roundedMag = Math.round(Math.abs(n) * 100);
  const neg = n < 0 && roundedMag > 0 ? '−' : '';
  const absEur = roundedMag / 100;
  const locale = lang === 'pt' ? 'pt-PT' : 'en-IE';
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(absEur);
  return lang === 'pt' ? `${neg}${formatted}\u00A0€` : `${neg}€${formatted}`;
}

function fmtSignedEur(n, lang = 'pt') {
  assertFiniteNumber(n, 'fmtSignedEur');
  const roundedMag = Math.round(Math.abs(n) * 100);
  const sign = roundedMag === 0 ? '' : (n > 0 ? '+' : '−');
  const absEur = roundedMag / 100;
  const locale = lang === 'pt' ? 'pt-PT' : 'en-IE';
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(absEur);
  return lang === 'pt' ? `${sign}${formatted}\u00A0€` : `${sign}€${formatted}`;
}

function fmtEurCents(cents, lang = 'pt') {
  assertSafeInteger(cents, 'fmtEurCents');
  return fmtEur(cents / 100, lang);
}

function fmtSignedEurCents(cents, lang = 'pt') {
  assertSafeInteger(cents, 'fmtSignedEurCents');
  return fmtSignedEur(cents / 100, lang);
}

function fmtPctBps(bps, lang = 'pt') {
  assertSafeInteger(bps, 'fmtPctBps');
  const absBps = Math.abs(bps);
  const sign = bps < 0 && absBps > 0 ? '−' : '';
  const whole = Math.floor(absBps / 100);
  const frac = String(absBps % 100).padStart(2, '0');
  const sep = lang === 'pt' ? ',' : '.';
  return `${sign}${whole}${sep}${frac}%`;
}

function formatCentsForInput(cents) {
  assertSafeInteger(cents, 'formatCentsForInput');
  return CK.formatMinorToDecimalString(BigInt(cents), 2, '.');
}

// Strict EUR parser: accepts plain decimal dot ("18200.00" or "18200"),
// rejects commas/grouping ("18,200.00"), >2 decimals ("18200.555"), spaces, negatives, and out-of-range.
function parseEurCentsStrict(raw, { minCents = 0, maxCents = MAX_TOTAL_12M_GROSS_CENTS } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',')) {
    return { ok: false, status: 'invalid', reason: 'comma-not-allowed', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minCents),
    max: BigInt(maxCents)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

// Strict non-negative integer parser.
function parseBoundedIntStrict(raw, { min = 0, max = MAX_CONTRIB_MONTHS } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (!/^\d+$/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'not-integer', value: null };
  }
  const n = Number(trimmed);
  if (!Number.isSafeInteger(n) || n < min || n > max) {
    return { ok: false, status: 'outOfRange', reason: 'int-out-of-range', value: null };
  }
  return { ok: true, status: 'ok', reason: null, value: n };
}

const INT_FIELD_SPECS = Object.freeze([
  { key: 'irsRatePct', domId: 'irsRateInput', kind: 'irs', min: 0, max: MAX_IRS_RATE_PCT },
  { key: 'ageYears', domId: 'ageInput', kind: 'age', min: MIN_INPUT_AGE, max: MAX_INPUT_AGE },
  { key: 'ageMonths', domId: 'ageMonthsInput', kind: 'ageMonths', min: 0, max: MAX_INPUT_AGE_MONTHS },
  { key: 'daysWorked24m', domId: 'daysWorkedInput', kind: 'days', min: 0, max: MAX_DAYS_WORKED_24M },
  { key: 'contribMonthsSinceLast', domId: 'contribMonthsInput', kind: 'months', min: 0, max: MAX_CONTRIB_MONTHS },
  { key: 'contribYearsLast20', domId: 'contribYearsInput', kind: 'years20', min: 0, max: MAX_CONTRIB_YEARS_LAST20 }
]);

const RUNTIME_STATE_ALLOWED_KEYS = new Set([
  'total12mGrossCents',
  'irsRatePct',
  'ageYears',
  'ageMonths',
  'daysWorked24m',
  'contribMonthsSinceLast',
  'contribYearsLast20',
  'majoracao10',
  'involuntaryIefp',
  'hasPensionQualifying15y'
]);

const RUNTIME_DRAFT_ALLOWED_KEYS = new Set([
  'total12mGrossCents',
  'irsRatePct',
  'ageYears',
  'ageMonths',
  'daysWorked24m',
  'contribMonthsSinceLast',
  'contribYearsLast20'
]);

function validateRuntimeStateStrict(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    return { ok: false, status: 'invalid', errorField: 'state', errorDomId: null, errorKind: 'invalid', reason: 'not-object' };
  }
  for (const k of Object.keys(state)) {
    if (!RUNTIME_STATE_ALLOWED_KEYS.has(k)) {
      return { ok: false, status: 'invalid', errorField: k, errorDomId: null, errorKind: 'invalid', reason: `unknown-state-key-${k}` };
    }
  }
  const g = state.total12mGrossCents;
  if (typeof g !== 'number' || !Number.isSafeInteger(g)) {
    return { ok: false, status: 'invalid', errorField: 'total12mGrossCents', errorDomId: 'gross12mInput', errorKind: 'eur', reason: 'invalid-total12mGrossCents' };
  }
  if (g < 0 || g > MAX_TOTAL_12M_GROSS_CENTS) {
    return { ok: false, status: 'outOfRange', errorField: 'total12mGrossCents', errorDomId: 'gross12mInput', errorKind: 'eur', reason: 'range-total12mGrossCents' };
  }
  for (const spec of INT_FIELD_SPECS) {
    const v = state[spec.key];
    if (typeof v !== 'number' || !Number.isSafeInteger(v)) {
      return { ok: false, status: 'invalid', errorField: spec.key, errorDomId: spec.domId, errorKind: spec.kind, reason: `invalid-${spec.key}` };
    }
    if (v < spec.min || v > spec.max) {
      return { ok: false, status: 'outOfRange', errorField: spec.key, errorDomId: spec.domId, errorKind: spec.kind, reason: `range-${spec.key}` };
    }
  }
  if (typeof state.majoracao10 !== 'boolean') {
    return { ok: false, status: 'invalid', errorField: 'majoracao10', errorDomId: null, errorKind: 'bool', reason: 'invalid-majoracao10' };
  }
  if (typeof state.involuntaryIefp !== 'boolean') {
    return { ok: false, status: 'invalid', errorField: 'involuntaryIefp', errorDomId: null, errorKind: 'bool', reason: 'invalid-involuntaryIefp' };
  }
  if (typeof state.hasPensionQualifying15y !== 'boolean') {
    return { ok: false, status: 'invalid', errorField: 'hasPensionQualifying15y', errorDomId: null, errorKind: 'bool', reason: 'invalid-hasPensionQualifying15y' };
  }
  return { ok: true };
}

// Strict runtime state normalizer with ZERO silent clamping:
// omits missing keys (fills from DEFAULT_STATE), throws TypeError/RangeError on unknown keys,
// explicit undefined/null, wrong types, or out-of-range values!
function normalizeStateRuntime(raw) {
  if (raw === undefined) return { ...DEFAULT_STATE };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new TypeError('normalizeStateRuntime requires an object');
  }
  for (const k of Object.keys(raw)) {
    if (!RUNTIME_STATE_ALLOWED_KEYS.has(k)) {
      throw new TypeError(`Unknown state key: ${k}`);
    }
  }
  const merged = {
    total12mGrossCents: Object.hasOwn(raw, 'total12mGrossCents') ? raw.total12mGrossCents : DEFAULT_STATE.total12mGrossCents,
    irsRatePct: Object.hasOwn(raw, 'irsRatePct') ? raw.irsRatePct : DEFAULT_STATE.irsRatePct,
    ageYears: Object.hasOwn(raw, 'ageYears') ? raw.ageYears : DEFAULT_STATE.ageYears,
    ageMonths: Object.hasOwn(raw, 'ageMonths') ? raw.ageMonths : DEFAULT_STATE.ageMonths,
    daysWorked24m: Object.hasOwn(raw, 'daysWorked24m') ? raw.daysWorked24m : DEFAULT_STATE.daysWorked24m,
    contribMonthsSinceLast: Object.hasOwn(raw, 'contribMonthsSinceLast') ? raw.contribMonthsSinceLast : DEFAULT_STATE.contribMonthsSinceLast,
    contribYearsLast20: Object.hasOwn(raw, 'contribYearsLast20') ? raw.contribYearsLast20 : DEFAULT_STATE.contribYearsLast20,
    majoracao10: Object.hasOwn(raw, 'majoracao10') ? raw.majoracao10 : DEFAULT_STATE.majoracao10,
    involuntaryIefp: Object.hasOwn(raw, 'involuntaryIefp') ? raw.involuntaryIefp : DEFAULT_STATE.involuntaryIefp,
    hasPensionQualifying15y: Object.hasOwn(raw, 'hasPensionQualifying15y') ? raw.hasPensionQualifying15y : DEFAULT_STATE.hasPensionQualifying15y
  };
  const check = validateRuntimeStateStrict(merged);
  if (!check.ok) {
    if (check.status === 'outOfRange') {
      throw new RangeError(`Out-of-range state value: ${check.reason}`);
    }
    throw new TypeError(`Invalid state value: ${check.reason}`);
  }
  return merged;
}

// Strict encoder with ZERO silent clamping and strict allowed-key validation.
function encodeScenarioHash(cleanState) {
  const check = validateRuntimeStateStrict(cleanState);
  if (!check.ok) {
    if (check.status === 'outOfRange') {
      throw new RangeError(`Cannot encode out-of-range scenario state: ${check.reason}`);
    }
    throw new TypeError(`Cannot encode invalid scenario state: ${check.reason}`);
  }
  const p = new URLSearchParams({
    g: String(cleanState.total12mGrossCents),
    irs: String(cleanState.irsRatePct),
    age: String(cleanState.ageYears),
    am: String(cleanState.ageMonths),
    d24: String(cleanState.daysWorked24m),
    cm: String(cleanState.contribMonthsSinceLast),
    y20: String(cleanState.contribYearsLast20),
    maj: cleanState.majoracao10 ? '1' : '0',
    inv: cleanState.involuntaryIefp ? '1' : '0',
    p15: cleanState.hasPensionQualifying15y ? '1' : '0'
  });
  return '#' + p.toString();
}

const SCENARIO_HASH_KEYS = Object.freeze(['g', 'irs', 'age', 'am', 'd24', 'cm', 'y20', 'maj', 'inv', 'p15']);

// Distinguishes:
// - null: no hash present ("" or "#")
// - { ok: true, invalidHash: false, state }: valid scenario hash
// - { ok: false, invalidHash: true, reason }: ANY non-empty hash with unknown keys (incl. #x=1),
//   duplicate keys, malformed tokens, or out-of-range values (triggers R266 retraction!)
function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length === 0) return null;
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw.trim()) return null;

  const rawSegments = raw.split('&');
  for (const seg of rawSegments) {
    if (!seg || !seg.includes('=')) {
      return { ok: false, invalidHash: true, reason: 'malformed-hash-segment' };
    }
  }

  let p;
  try {
    p = new URLSearchParams(raw);
  } catch {
    return { ok: false, invalidHash: true, reason: 'malformed-hash' };
  }

  const seenKeys = new Set();
  for (const k of p.keys()) {
    if (!SCENARIO_HASH_KEYS.includes(k)) {
      return { ok: false, invalidHash: true, reason: `unknown-hash-key-${k}` };
    }
    if (seenKeys.has(k)) {
      return { ok: false, invalidHash: true, reason: `duplicate-hash-key-${k}` };
    }
    seenKeys.add(k);
  }

  if (seenKeys.size === 0) {
    return { ok: false, invalidHash: true, reason: 'empty-hash-params' };
  }

  const parseParam = (key, min, max, fallback) => {
    if (!p.has(key)) return { ok: true, value: fallback };
    const v = p.get(key);
    if (v === null || !/^\d+$/.test(v)) return { ok: false, reason: `invalid-hash-${key}` };
    const n = Number(v);
    if (!Number.isSafeInteger(n) || n < min || n > max) return { ok: false, reason: `range-hash-${key}` };
    return { ok: true, value: n };
  };

  const g = parseParam('g', 0, MAX_TOTAL_12M_GROSS_CENTS, DEFAULT_STATE.total12mGrossCents);
  const irs = parseParam('irs', 0, MAX_IRS_RATE_PCT, DEFAULT_STATE.irsRatePct);
  const age = parseParam('age', MIN_INPUT_AGE, MAX_INPUT_AGE, DEFAULT_STATE.ageYears);
  const am = parseParam('am', 0, MAX_INPUT_AGE_MONTHS, DEFAULT_STATE.ageMonths);
  const d24 = parseParam('d24', 0, MAX_DAYS_WORKED_24M, DEFAULT_STATE.daysWorked24m);
  const cm = parseParam('cm', 0, MAX_CONTRIB_MONTHS, DEFAULT_STATE.contribMonthsSinceLast);
  const y20 = parseParam('y20', 0, MAX_CONTRIB_YEARS_LAST20, DEFAULT_STATE.contribYearsLast20);

  for (const res of [g, irs, age, am, d24, cm, y20]) {
    if (!res.ok) return { ok: false, invalidHash: true, reason: res.reason };
  }

  let majVal = DEFAULT_STATE.majoracao10;
  if (p.has('maj')) {
    const rawMaj = p.get('maj');
    if (rawMaj !== '0' && rawMaj !== '1') {
      return { ok: false, invalidHash: true, reason: 'invalid-hash-maj' };
    }
    majVal = rawMaj === '1';
  }

  let invVal = DEFAULT_STATE.involuntaryIefp;
  if (p.has('inv')) {
    const rawInv = p.get('inv');
    if (rawInv !== '0' && rawInv !== '1') {
      return { ok: false, invalidHash: true, reason: 'invalid-hash-inv' };
    }
    invVal = rawInv === '1';
  }

  let p15Val = DEFAULT_STATE.hasPensionQualifying15y;
  if (p.has('p15')) {
    const rawP15 = p.get('p15');
    if (rawP15 !== '0' && rawP15 !== '1') {
      return { ok: false, invalidHash: true, reason: 'invalid-hash-p15' };
    }
    p15Val = rawP15 === '1';
  }

  return {
    ok: true,
    invalidHash: false,
    state: {
      total12mGrossCents: g.value,
      irsRatePct: irs.value,
      ageYears: age.value,
      ageMonths: am.value,
      daysWorked24m: d24.value,
      contribMonthsSinceLast: cm.value,
      contribYearsLast20: y20.value,
      majoracao10: majVal,
      involuntaryIefp: invVal,
      hasPensionQualifying15y: p15Val
    }
  };
}

function validateExplicitEvaluationDate(val) {
  if (typeof val !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val);
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    total12mGrossCents: intOut('checkedTotal12mGrossCents'),
    irsRatePct: intOut('checkedIrsRatePct'),
    ageYears: intOut('checkedAgeYears'),
    ageMonths: intOut('checkedAgeMonths'),
    daysWorked24m: intOut('checkedDaysWorked24m'),
    contribMonthsSinceLast: intOut('checkedContribMonths'),
    contribYearsLast20: intOut('checkedContribYearsLast20'),
    majoracao10: Boolean(cleanState.majoracao10),
    involuntaryIefp: Boolean(cleanState.involuntaryIefp),
    hasPensionQualifying15y: Boolean(cleanState.hasPensionQualifying15y),
    reachedRetirementAge: Boolean(out.reachedRetirementAge),
    meetsPensionQualifying15y: Boolean(out.meetsPensionQualifying15y),
    oldAgePensionExcluded: Boolean(out.oldAgePensionExcluded),
    iasCents: intOut('iasCents'),
    rmmgCents: intOut('rmmgCents'),
    cap250IasCents: intOut('cap250IasCents'),
    floor115IasCents: intOut('floor115IasCents'),
    retirementAgeMonths: intOut('retirementAgeMonths'),
    dl166Active: Boolean(out.dl166Active),
    daysEligible: Boolean(out.daysEligible),
    eligible: Boolean(out.eligible),
    refMonthlyGrossCents: intOut('refMonthlyGrossCents'),
    refDailyGrossCents: intOut('refDailyGrossCents'),
    refMonthlyNetCents: intOut('refMonthlyNetCents'),
    qualifiesFloor115: Boolean(out.qualifiesFloor115),
    statutoryFloorCents: intOut('statutoryFloorCents'),
    effectiveFloorCents: intOut('effectiveFloorCents'),
    cap75NetCents: intOut('cap75NetCents'),
    effectiveCapCents: intOut('effectiveCapCents'),
    base65MonthlyCents: intOut('base65MonthlyCents'),
    noMajoracaoMonthlyCents: intOut('noMajoracaoMonthlyCents'),
    monthlyBenefitCents: intOut('monthlyBenefitCents'),
    dailyBenefitCents: intOut('dailyBenefitCents'),
    days1To180MonthlyCents: intOut('days1To180MonthlyCents'),
    days181PlusMonthlyCents: intOut('days181PlusMonthlyCents'),
    majoracaoGainMonthlyCents: intOut('majoracaoGainMonthlyCents'),
    atCap250Ias: Boolean(out.atCap250Ias),
    atCap75Net: Boolean(out.atCap75Net),
    atFloor: Boolean(out.atFloor),
    fiveYearBlocks: intOut('fiveYearBlocks'),
    bonusPer5YDays: intOut('bonusPer5YDays'),
    baseDurationDays: intOut('baseDurationDays'),
    bonusDurationDays: intOut('bonusDurationDays'),
    totalDurationDays: intOut('totalDurationDays'),
    totalBenefitCents: intOut('totalBenefitCents'),
    grossReplacementBps: intOut('grossReplacementBps'),
    netReplacementBps: intOut('netReplacementBps')
  };
}

// Evaluates UI runtime state + live drafts with ZERO silent clamping and strict key validation.
function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    return {
      ok: false,
      status: 'invalid',
      errorDomId: null,
      errorKind: 'invalid',
      errorField: 'state',
      reason: 'state-not-object',
      actionsAllowed: false,
      snapshot: null,
      dateCtx: null
    };
  }
  if (!drafts || typeof drafts !== 'object' || Array.isArray(drafts)) {
    return {
      ok: false,
      status: 'invalid',
      errorDomId: null,
      errorKind: 'invalid',
      errorField: 'drafts',
      reason: 'drafts-not-object',
      actionsAllowed: false,
      snapshot: null,
      dateCtx: null
    };
  }
  if (!options || typeof options !== 'object' || Array.isArray(options)) {
    return {
      ok: false,
      status: 'invalid',
      errorDomId: null,
      errorKind: 'invalid',
      errorField: 'options',
      reason: 'options-not-object',
      actionsAllowed: false,
      snapshot: null,
      dateCtx: null
    };
  }

  // P1-02: Strictly reject explicit { evaluationDate: undefined } too!
  if (Object.hasOwn(options, 'evaluationDate')) {
    if (!validateExplicitEvaluationDate(options.evaluationDate)) {
      return {
        ok: false,
        status: 'invalid',
        errorDomId: null,
        errorKind: 'date',
        errorField: 'evaluationDate',
        reason: 'invalid-evaluation-date',
        actionsAllowed: false,
        snapshot: null,
        dateCtx: null
      };
    }
  }

  // P1-03: Enforce strict allowed keys on BOTH state and drafts!
  for (const k of Object.keys(state)) {
    if (!RUNTIME_STATE_ALLOWED_KEYS.has(k)) {
      return {
        ok: false,
        status: 'invalid',
        errorDomId: null,
        errorKind: 'invalid',
        errorField: k,
        reason: `unknown-state-key-${k}`,
        actionsAllowed: false,
        snapshot: null,
        dateCtx: null
      };
    }
  }
  for (const k of Object.keys(drafts)) {
    if (!RUNTIME_DRAFT_ALLOWED_KEYS.has(k)) {
      return {
        ok: false,
        status: 'invalid',
        errorDomId: null,
        errorKind: 'invalid',
        errorField: k,
        reason: `unknown-draft-key-${k}`,
        actionsAllowed: false,
        snapshot: null,
        dateCtx: null
      };
    }
    if (typeof drafts[k] !== 'string') {
      return {
        ok: false,
        status: 'invalid',
        errorDomId: null,
        errorKind: 'invalid',
        errorField: k,
        reason: `draft-not-string-${k}`,
        actionsAllowed: false,
        snapshot: null,
        dateCtx: null
      };
    }
  }

  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      errorField: null,
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  // Preserve explicit null/undefined own keys so they fail strict validation (zero silent fallback!)
  const cleanRuntime = {
    total12mGrossCents: Object.hasOwn(state, 'total12mGrossCents') ? state.total12mGrossCents : DEFAULT_STATE.total12mGrossCents,
    irsRatePct: Object.hasOwn(state, 'irsRatePct') ? state.irsRatePct : DEFAULT_STATE.irsRatePct,
    ageYears: Object.hasOwn(state, 'ageYears') ? state.ageYears : DEFAULT_STATE.ageYears,
    ageMonths: Object.hasOwn(state, 'ageMonths') ? state.ageMonths : DEFAULT_STATE.ageMonths,
    daysWorked24m: Object.hasOwn(state, 'daysWorked24m') ? state.daysWorked24m : DEFAULT_STATE.daysWorked24m,
    contribMonthsSinceLast: Object.hasOwn(state, 'contribMonthsSinceLast') ? state.contribMonthsSinceLast : DEFAULT_STATE.contribMonthsSinceLast,
    contribYearsLast20: Object.hasOwn(state, 'contribYearsLast20') ? state.contribYearsLast20 : DEFAULT_STATE.contribYearsLast20,
    majoracao10: Object.hasOwn(state, 'majoracao10') ? state.majoracao10 : DEFAULT_STATE.majoracao10,
    involuntaryIefp: Object.hasOwn(state, 'involuntaryIefp') ? state.involuntaryIefp : DEFAULT_STATE.involuntaryIefp,
    hasPensionQualifying15y: Object.hasOwn(state, 'hasPensionQualifying15y') ? state.hasPensionQualifying15y : DEFAULT_STATE.hasPensionQualifying15y
  };

  if (Object.hasOwn(drafts, 'total12mGrossCents')) {
    const rawDraft = drafts.total12mGrossCents === '__BAD_INPUT__' ? '' : drafts.total12mGrossCents;
    const parsed = parseEurCentsStrict(rawDraft, { minCents: 0, maxCents: MAX_TOTAL_12M_GROSS_CENTS });
    if (!parsed.ok) {
      return {
        ok: false,
        status: parsed.status,
        errorDomId: 'gross12mInput',
        errorKind: 'eur',
        errorField: 'total12mGrossEur',
        reason: parsed.reason,
        actionsAllowed: false,
        snapshot: null,
        dateCtx
      };
    }
    cleanRuntime.total12mGrossCents = parsed.value;
  }

  for (const spec of INT_FIELD_SPECS) {
    if (Object.hasOwn(drafts, spec.key)) {
      const rawDraft = drafts[spec.key] === '__BAD_INPUT__' ? '' : drafts[spec.key];
      const parsed = parseBoundedIntStrict(rawDraft, { min: spec.min, max: spec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: spec.domId,
          errorKind: spec.kind,
          errorField: spec.key,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[spec.key] = parsed.value;
    }
  }

  const strictCheck = validateRuntimeStateStrict(cleanRuntime);
  if (!strictCheck.ok) {
    return {
      ok: false,
      status: strictCheck.status,
      errorDomId: strictCheck.errorDomId || null,
      errorKind: strictCheck.errorKind || 'invalid',
      errorField: strictCheck.errorField,
      reason: strictCheck.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const engineInputs = {
    total12mGrossEur: CK.formatMinorToDecimalString(BigInt(cleanRuntime.total12mGrossCents), 2, '.'),
    irsRatePct: String(cleanRuntime.irsRatePct),
    ageYears: String(cleanRuntime.ageYears),
    ageMonths: String(cleanRuntime.ageMonths),
    daysWorked24m: String(cleanRuntime.daysWorked24m),
    contribMonthsSinceLast: String(cleanRuntime.contribMonthsSinceLast),
    contribYearsLast20: String(cleanRuntime.contribYearsLast20),
    majoracao10: Boolean(cleanRuntime.majoracao10),
    involuntaryIefp: Boolean(cleanRuntime.involuntaryIefp),
    hasPensionQualifying15y: Boolean(cleanRuntime.hasPensionQualifying15y)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      errorField: evalRes.errorField || null,
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

const ALLOWED_PUBLIC_INPUT_KEYS = new Set([
  'total12mGrossEur',
  'total12mGrossCents',
  'irsRatePct',
  'ageYears',
  'ageMonths',
  'daysWorked24m',
  'contribMonthsSinceLast',
  'contribYearsLast20',
  'majoracao10',
  'involuntaryIefp',
  'hasPensionQualifying15y',
  'evaluationDate'
]);

// Strict public API:
// - Rejects unknown keys & aliases (*Major/*Minor)
// - Rejects explicit undefined on ANY own key (including evaluationDate)
// - Strict *Eur vs *Cents separation (safe integer ONLY on *Cents)
// - Strict evaluationDate validation in BOTH input and options (default 2026-12-30)
// - ZERO silent clamping or fallback on invalid explicit inputs!
function computePtSubsidioDesemprego(input = {}, options = {}) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, status: 'invalid', errorField: 'input', reason: 'not-object', actionsAllowed: false, snapshot: null };
  }
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    return { ok: false, status: 'invalid', errorField: 'options', reason: 'not-object', actionsAllowed: false, snapshot: null };
  }
  const src = input;

  for (const k of Object.keys(src)) {
    if (!ALLOWED_PUBLIC_INPUT_KEYS.has(k)) {
      return { ok: false, status: 'invalid', errorField: k, reason: `unknown-input-key-${k}`, actionsAllowed: false, snapshot: null };
    }
    if (src[k] === undefined) {
      return { ok: false, status: 'invalid', errorField: k, reason: `explicit-undefined-${k}`, actionsAllowed: false, snapshot: null };
    }
  }

  // P1-02: Strictly reject explicit { evaluationDate: undefined } in BOTH input and options!
  const hasInputDate = Object.hasOwn(src, 'evaluationDate');
  const hasOptDate = Object.hasOwn(options, 'evaluationDate');
  if (hasInputDate && !validateExplicitEvaluationDate(src.evaluationDate)) {
    return { ok: false, status: 'invalid', errorField: 'evaluationDate', reason: 'invalid-evaluation-date', actionsAllowed: false, snapshot: null };
  }
  if (hasOptDate && !validateExplicitEvaluationDate(options.evaluationDate)) {
    return { ok: false, status: 'invalid', errorField: 'evaluationDate', reason: 'invalid-evaluation-date', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = {
    total12mGrossCents: DEFAULT_STATE.total12mGrossCents,
    irsRatePct: DEFAULT_STATE.irsRatePct,
    ageYears: DEFAULT_STATE.ageYears,
    ageMonths: DEFAULT_STATE.ageMonths,
    daysWorked24m: DEFAULT_STATE.daysWorked24m,
    contribMonthsSinceLast: DEFAULT_STATE.contribMonthsSinceLast,
    contribYearsLast20: DEFAULT_STATE.contribYearsLast20,
    majoracao10: DEFAULT_STATE.majoracao10,
    involuntaryIefp: DEFAULT_STATE.involuntaryIefp,
    hasPensionQualifying15y: DEFAULT_STATE.hasPensionQualifying15y
  };

  for (const boolKey of ['majoracao10', 'involuntaryIefp', 'hasPensionQualifying15y']) {
    if (Object.hasOwn(src, boolKey)) {
      if (typeof src[boolKey] !== 'boolean') {
        return { ok: false, status: 'invalid', errorField: boolKey, reason: 'must-be-boolean', actionsAllowed: false, snapshot: null };
      }
      runtimePatch[boolKey] = src[boolKey];
    }
  }

  const hasEur = Object.hasOwn(src, 'total12mGrossEur');
  const hasCents = Object.hasOwn(src, 'total12mGrossCents');
  if (hasEur && hasCents) {
    return { ok: false, status: 'invalid', errorField: 'total12mGrossEur', reason: 'duplicate-field-representation', actionsAllowed: false, snapshot: null };
  }
  if (hasCents) {
    const rawCents = src.total12mGrossCents;
    if (typeof rawCents !== 'number' || !Number.isSafeInteger(rawCents)) {
      return { ok: false, status: 'invalid', errorField: 'total12mGrossCents', reason: 'cents-must-be-safe-integer', actionsAllowed: false, snapshot: null };
    }
    if (rawCents < 0 || rawCents > MAX_TOTAL_12M_GROSS_CENTS) {
      return { ok: false, status: 'outOfRange', errorField: 'total12mGrossCents', reason: 'out-of-range-cents', actionsAllowed: false, snapshot: null };
    }
    runtimePatch.total12mGrossCents = rawCents;
  } else if (hasEur) {
    const rawVal = src.total12mGrossEur;
    if (typeof rawVal === 'string') {
      const parsed = parseEurCentsStrict(rawVal, { minCents: 0, maxCents: MAX_TOTAL_12M_GROSS_CENTS });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: 'total12mGrossEur', reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch.total12mGrossCents = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isFinite(rawVal)) {
        return { ok: false, status: 'invalid', errorField: 'total12mGrossEur', reason: 'non-finite-number', actionsAllowed: false, snapshot: null };
      }
      const parsed = parseEurCentsStrict(String(rawVal), { minCents: 0, maxCents: MAX_TOTAL_12M_GROSS_CENTS });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: 'total12mGrossEur', reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch.total12mGrossCents = parsed.value;
    } else {
      return { ok: false, status: 'invalid', errorField: 'total12mGrossEur', reason: 'invalid-type', actionsAllowed: false, snapshot: null };
    }
  }

  for (const spec of INT_FIELD_SPECS) {
    if (!Object.hasOwn(src, spec.key)) continue;
    const raw = src[spec.key];
    if (typeof raw === 'number') {
      if (!Number.isSafeInteger(raw)) {
        return { ok: false, status: 'invalid', errorField: spec.key, reason: 'must-be-safe-integer', actionsAllowed: false, snapshot: null };
      }
      if (raw < spec.min || raw > spec.max) {
        return { ok: false, status: 'outOfRange', errorField: spec.key, reason: 'int-out-of-range', actionsAllowed: false, snapshot: null };
      }
      runtimePatch[spec.key] = raw;
    } else if (typeof raw === 'string') {
      const parsed = parseBoundedIntStrict(raw, { min: spec.min, max: spec.max });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: spec.key, reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[spec.key] = parsed.value;
    } else {
      return { ok: false, status: 'invalid', errorField: spec.key, reason: 'invalid-type', actionsAllowed: false, snapshot: null };
    }
  }

  const hasExplicitDateOrClock = hasInputDate || hasOptDate || Object.hasOwn(options, 'now');
  const evalOpts = {};
  if (hasInputDate) evalOpts.evaluationDate = src.evaluationDate;
  else if (hasOptDate) evalOpts.evaluationDate = options.evaluationDate;
  else if (!hasExplicitDateOrClock) evalOpts.evaluationDate = DEFAULT_EVALUATION_DATE;
  if (Object.hasOwn(options, 'now')) evalOpts.now = options.now;

  return evaluateRuntimeWithDrafts(runtimePatch, {}, evalOpts);
}

return Object.freeze({
  LAW_META,
  DEFAULT_EVALUATION_DATE,
  isLawReviewDue,
  MAX_TOTAL_12M_GROSS_CENTS,
  MAX_IRS_RATE_PCT,
  MIN_INPUT_AGE,
  MAX_INPUT_AGE,
  MAX_INPUT_AGE_MONTHS,
  MAX_DAYS_WORKED_24M,
  MAX_CONTRIB_MONTHS,
  MAX_CONTRIB_YEARS_LAST20,
  MIN_QUALIFYING_DAYS_24M,
  IAS_CENTS,
  RMMG_CENTS,
  FLOOR_100_IAS_CENTS,
  FLOOR_115_IAS_CENTS,
  CAP_250_IAS_CENTS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtEur,
  fmtSignedEur,
  fmtEurCents,
  fmtSignedEurCents,
  fmtPctBps,
  formatCentsForInput,
  parseEurCentsStrict,
  parseBoundedIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computePtSubsidioDesemprego
});
})();

if (typeof module !== 'undefined') {
  module.exports = PtSubsidioDesempregoCalc;
}
