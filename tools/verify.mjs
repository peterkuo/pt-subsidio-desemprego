import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, SUPPORTED_LANGS, matchLanguage, detectLanguage } = require('../locales.js');
const {
  LAW_META,
  DEFAULT_EVALUATION_DATE,
  isLawReviewDue,
  fmtEur,
  fmtSignedEur,
  fmtEurCents,
  fmtSignedEurCents,
  fmtPctBps,
  formatCentsForInput,
  parseEurCentsStrict,
  parseBoundedIntStrict,
  normalizeStateRuntime,
  parseScenarioHash,
  encodeScenarioHash,
  evaluateRuntimeWithDrafts,
  computePtSubsidioDesemprego,
  DEFAULT_STATE
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'confirmed') t.diagnostic('R219 scope not yet confirmed.');
});

test('HTML structure, PT data-region, static traceRuleVal, update control & offline HTML', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="pt"[^>]*\bdata-region="PT"/);
  assert.match(page, /id="traceRuleVal">pt-subsidio-desemprego-2027<\/code>/);
  assert.doesNotMatch(page, /id="traceRuleVal">[^<]*202\d-\d{2}-\d{2}/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  if (existsSync('offline.html')) {
    assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  }
});

test('(A) class PT-National region UI: bilingual [pt, en] locales, complete keys, zero tracking-claim policy', () => {
  assert.deepEqual(Object.keys(messages), ['pt', 'en']);
  assert.deepEqual(SUPPORTED_LANGS, ['pt', 'en']);
  const ptKeys = Object.keys(messages.pt).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepEqual(ptKeys, enKeys);
  for (const lang of ['pt', 'en']) {
    for (const field of ptKeys) {
      assert.ok(messages[lang][field]?.trim(), `${lang}.${field}`);
      assert.doesNotMatch(messages[lang][field], /zero tracking|no tracking/i, `${lang}.${field} must not claim zero/no tracking`);
    }
  }
  for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.pt[field], `missing pt.${field}`);
    assert.ok(messages.en[field], `missing en.${field}`);
  }
  assert.equal(matchLanguage('pt-PT'), 'pt');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['fr-FR']), 'pt');
  assert.equal(detectLanguage(['en-US']), 'en');
});

test('Independent hand-calculated Oracles (exact 34 cases in tools/oracles/index.json)', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const descriptor = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  assert.equal(oracleDoc.cases.length, 34, 'Expected exactly 34 independent hand-calculated Oracles');
  assert.equal(descriptor.oracles.required.length, 34);
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', `${c.id} origin`);
    const res = computePtSubsidioDesemprego({
      total12mGrossEur: c.input.total12mGrossEur,
      irsRatePct: Number(c.input.irsRatePct),
      ageYears: Number(c.input.ageYears),
      ageMonths: Number(c.input.ageMonths ?? 0),
      daysWorked24m: Number(c.input.daysWorked24m),
      contribMonthsSinceLast: Number(c.input.contribMonthsSinceLast),
      contribYearsLast20: Number(c.input.contribYearsLast20),
      majoracao10: Boolean(c.input.majoracao10),
      involuntaryIefp: Boolean(c.input.involuntaryIefp),
      hasPensionQualifying15y: Boolean(c.input.hasPensionQualifying15y ?? false)
    }, c.evaluationDate ? { evaluationDate: c.evaluationDate } : {});
    assert.equal(res.ok, true, `${c.id} should succeed: ${res.reason}`);
    if (c.ruleVersion) {
      assert.equal(res.snapshot.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);
    }
    for (const [k, expectedVal] of Object.entries(c.expected)) {
      const actual = res[k];
      const normExpected = typeof expectedVal === 'boolean' ? expectedVal : Number(expectedVal);
      assert.equal(actual, normExpected, `${c.id}.${k}: expected ${normExpected}, got ${actual}`);
    }
  }
});

test('Hardened M06 API guardrails: *Eur vs *Cents, unknown keys/aliases, evaluationDate, zero silent clamping, 2027/DL166/Art18(3)', () => {
  assert.equal(DEFAULT_EVALUATION_DATE, '2027-01-01');
  assert.equal(LAW_META.region, 'PT');
  assert.equal(LAW_META.jurisdiction, 'PT-National');
  assert.equal(LAW_META.timeZone, 'Europe/Lisbon');
  assert.equal(isLawReviewDue(new Date('2027-12-31T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2028-01-01T12:00:00Z')), true);

  // 3-period statutory boundaries: 2026-12-30 (pre-DL166) vs 2026-12-31 (DL166) vs 2027-01-01 (2027 IAS €555.39)
  const r2026 = computePtSubsidioDesemprego({ total12mGrossEur: '35000.00', irsRatePct: 20, evaluationDate: '2026-12-30' });
  assert.equal(r2026.snapshot.ruleSetId, 'pt-subsidio-desemprego-2026');
  assert.equal(r2026.monthlyBenefitCents, 134283);
  assert.equal(r2026.dl166Active, false);

  const rDl166 = computePtSubsidioDesemprego({ total12mGrossEur: '35000.00', irsRatePct: 20, evaluationDate: '2026-12-31' });
  assert.equal(rDl166.snapshot.ruleSetId, 'pt-subsidio-desemprego-2026-dl166');
  assert.equal(rDl166.monthlyBenefitCents, 134283);
  assert.equal(rDl166.dl166Active, true);

  const r2027 = computePtSubsidioDesemprego({ total12mGrossEur: '35000.00', irsRatePct: 20, evaluationDate: '2027-01-01' });
  assert.equal(r2027.snapshot.ruleSetId, 'pt-subsidio-desemprego-2027');
  assert.equal(r2027.monthlyBenefitCents, 138848);
  assert.equal(r2027.dl166Active, true);

  // Art. 18(3) old-age pension exclusion: 67y with 20y excluded in both 2026 & 2027; 67y with 10y (no 15y) eligible
  assert.equal(computePtSubsidioDesemprego({ ageYears: 67, contribYearsLast20: 20, evaluationDate: '2026-01-15' }).eligible, false);
  assert.equal(computePtSubsidioDesemprego({ ageYears: 67, contribYearsLast20: 10, hasPensionQualifying15y: false, evaluationDate: '2027-01-15' }).eligible, true);
  assert.equal(computePtSubsidioDesemprego({ ageYears: 67, contribYearsLast20: 10, hasPensionQualifying15y: true, evaluationDate: '2027-01-15' }).eligible, false);

  // Strict *Eur vs *Cents separation
  assert.equal(computePtSubsidioDesemprego({ total12mGrossCents: 1820000 }).monthlyBenefitCents, 87588);
  assert.equal(computePtSubsidioDesemprego({ total12mGrossEur: '18200.00' }).monthlyBenefitCents, 87588);
  assert.equal(computePtSubsidioDesemprego({ total12mGrossEur: '18200.00', total12mGrossCents: 1820000 }).ok, false);
  assert.equal(computePtSubsidioDesemprego({ total12mGrossCents: '1820000' }).ok, false);
  assert.equal(computePtSubsidioDesemprego({ total12mGrossCents: 18200.5 }).ok, false);
  assert.equal(computePtSubsidioDesemprego({ total12mGrossCents: -1 }).ok, false);

  // Reject unknown keys & *Major/*Minor aliases
  assert.equal(computePtSubsidioDesemprego({ total12mGrossMajor: 18200 }).ok, false);
  assert.equal(computePtSubsidioDesemprego({ total12mGrossMinor: 1820000 }).ok, false);
  assert.equal(computePtSubsidioDesemprego({ unknownField: 123 }).ok, false);

  // Official Segurança Social 2026 Guide (p. 37) 4 floor-precedence examples (0% IRS, 2026 historical)
  assert.equal(computePtSubsidioDesemprego({ total12mGrossEur: '4200.00', irsRatePct: 0, evaluationDate: '2026-12-30' }).monthlyBenefitCents, 31150);
  assert.equal(computePtSubsidioDesemprego({ total12mGrossEur: '9600.00', irsRatePct: 0, evaluationDate: '2026-12-30' }).monthlyBenefitCents, 53713);
  assert.equal(computePtSubsidioDesemprego({ total12mGrossEur: '11040.00', irsRatePct: 0, evaluationDate: '2026-12-30' }).monthlyBenefitCents, 61770);
  assert.equal(computePtSubsidioDesemprego({ total12mGrossEur: '11060.00', irsRatePct: 0, evaluationDate: '2026-12-30' }).monthlyBenefitCents, 61770);

  // Strict evaluationDate in BOTH input & options — including explicit { evaluationDate: undefined } across all 3 paths!
  assert.equal(computePtSubsidioDesemprego({ evaluationDate: '2026-06-15' }).ok, true);
  assert.equal(computePtSubsidioDesemprego({ evaluationDate: '2027-06-15' }).ok, true);
  assert.equal(computePtSubsidioDesemprego({ evaluationDate: ' 2026-06-15' }).ok, false);
  assert.equal(computePtSubsidioDesemprego({ evaluationDate: '2026-02-30' }).ok, false);
  assert.equal(computePtSubsidioDesemprego({ evaluationDate: undefined }).ok, false);
  assert.equal(computePtSubsidioDesemprego({}, { evaluationDate: undefined }).ok, false);
  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, {}, { evaluationDate: undefined }).ok, false);
  assert.equal(computePtSubsidioDesemprego({}, { evaluationDate: '2028-01-01' }).status, 'notApplicable');
  assert.equal(computePtSubsidioDesemprego({}, { evaluationDate: 'bad-date' }).ok, false);

  // Reject explicit undefined on any own input key
  assert.equal(computePtSubsidioDesemprego({ total12mGrossCents: undefined }).ok, false);
  assert.equal(computePtSubsidioDesemprego({ ageYears: undefined }).ok, false);

  // Zero silent clamping & strict allowed-key enforcement in normalizeStateRuntime, evaluateRuntimeWithDrafts & encodeScenarioHash
  assert.throws(() => normalizeStateRuntime({ ageYears: 999 }), RangeError);
  assert.throws(() => normalizeStateRuntime({ total12mGrossEur: 1 }), TypeError);
  assert.equal(evaluateRuntimeWithDrafts({ ...DEFAULT_STATE, irsRatePct: 99 }).ok, false);
  assert.equal(evaluateRuntimeWithDrafts({ ...DEFAULT_STATE, ageYears: 10 }).ok, false);
  assert.equal(evaluateRuntimeWithDrafts({ ...DEFAULT_STATE, ageYears: null }).ok, false);
  assert.equal(evaluateRuntimeWithDrafts({ ...DEFAULT_STATE, total12mGrossEur: 1 }).ok, false);
  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { unknownDraft: '1' }).ok, false);
  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { ageYears: 35 }).ok, false);
  assert.equal(evaluateRuntimeWithDrafts({ ...DEFAULT_STATE, daysWorked24m: 999 }).ok, false);
  assert.throws(() => encodeScenarioHash({ ...DEFAULT_STATE, ageYears: 99 }), RangeError);
  assert.throws(() => encodeScenarioHash({ ...DEFAULT_STATE, total12mGrossCents: -5 }), RangeError);
  assert.throws(() => encodeScenarioHash({ ...DEFAULT_STATE, total12mGrossEur: 1 }), TypeError);
});

test('Strict URL scenario hash parser rejects #x=1, duplicate keys, unknown keys, and malformed tokens', () => {
  assert.equal(parseScenarioHash(''), null);
  assert.equal(parseScenarioHash('#'), null);

  const validHash = encodeScenarioHash(DEFAULT_STATE);
  const parsed = parseScenarioHash(validHash);
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.state, DEFAULT_STATE);

  // Pure unknown hash #x=1 MUST be rejected with invalidHash: true!
  const pureUnknown = parseScenarioHash('#x=1');
  assert.equal(pureUnknown.ok, false);
  assert.equal(pureUnknown.invalidHash, true);

  // Unknown key mixed with valid key
  const mixedUnknown = parseScenarioHash('#g=1820000&foo=1');
  assert.equal(mixedUnknown.ok, false);
  assert.equal(mixedUnknown.invalidHash, true);

  // Duplicate key
  const dupKey = parseScenarioHash('#g=1820000&g=1200000');
  assert.equal(dupKey.ok, false);
  assert.equal(dupKey.invalidHash, true);

  // Malformed segment & out-of-range
  assert.equal(parseScenarioHash('#justtext').invalidHash, true);
  assert.equal(parseScenarioHash('#age=99').invalidHash, true);
  assert.equal(parseScenarioHash('#maj=2').invalidHash, true);
});

test('Formatters & strict input parsers (reject NaN, non-string, non-safe-int)', () => {
  assert.equal(fmtEur(-0.004, 'en'), '€0.00');
  assert.equal(fmtSignedEur(24.5, 'en'), '+€24.50');
  assert.equal(fmtEurCents(61770, 'en'), '€617.70');
  assert.equal(fmtSignedEurCents(2450, 'en'), '+€24.50');
  assert.equal(fmtPctBps(7500, 'pt'), '75,00%');
  assert.equal(fmtPctBps(7500, 'en'), '75.00%');
  assert.equal(formatCentsForInput(61770), '617.70');
  assert.throws(() => fmtEur(NaN), TypeError);
  assert.throws(() => fmtEur('100'), TypeError);
  assert.throws(() => fmtSignedEur(Infinity), TypeError);
  assert.throws(() => fmtEurCents(12.5), TypeError);
  assert.throws(() => fmtSignedEurCents('100'), TypeError);
  assert.throws(() => fmtPctBps('7500'), TypeError);
  assert.throws(() => formatCentsForInput('x'), TypeError);
  assert.throws(() => formatCentsForInput(NaN), TypeError);
  assert.equal(parseEurCentsStrict('18200.00').value, 1820000);
  assert.equal(parseEurCentsStrict('18,200.00').ok, false);
  assert.equal(parseEurCentsStrict('18200.555').ok, false);
  assert.equal(parseBoundedIntStrict('360', { min: 0, max: 730 }).value, 360);
  assert.equal(parseBoundedIntStrict('360.5', { min: 0, max: 730 }).ok, false);
});

test('Directory names, offline HTML build & R266 DERIVED_OUTPUT_IDS check', () => {
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
  const appSrc = read('app.js');
  assert.match(appSrc, /DERIVED_OUTPUT_IDS[\s\S]*?'traceRuleVal'/);
  const built = offlineHTML();
  assert.match(built, /pt-subsidio-desemprego-2027/);
  assert.doesNotMatch(built, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});
