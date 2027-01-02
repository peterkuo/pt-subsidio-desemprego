'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const ptCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof PtSubsidioDesempregoCalc !== 'undefined' ? PtSubsidioDesempregoCalc : null);

if (!ptCalcMod) {
  throw new Error('PtSubsidioDesempregoCalc (calc.js) must be loaded before app.js');
}

const {
  isLawReviewDue,
  DEFAULT_EVALUATION_DATE,
  MAX_TOTAL_12M_GROSS_CENTS,
  MAX_IRS_RATE_PCT,
  MIN_INPUT_AGE,
  MAX_INPUT_AGE,
  MAX_INPUT_AGE_MONTHS,
  MAX_DAYS_WORKED_24M,
  MAX_CONTRIB_MONTHS,
  MAX_CONTRIB_YEARS_LAST20,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtEurCents,
  fmtPctBps,
  formatCentsForInput,
  parseEurCentsStrict,
  parseBoundedIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = ptCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266 guardrail: complete list of every derived output node (including traceRuleVal)
  // that MUST retract to '—' whenever any draft or scenario hash is invalid.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroBenefitOut', 'heroSubOut',
    'barBase65Val', 'barCap75Val', 'barCapIasVal', 'barFinalVal',
    'dailyOut', 'dailySub',
    'durationOut', 'durationSub',
    'totalOut', 'totalSub',
    'traceRuleVal'
  ]);

  function safeHydrateStorageState(raw) {
    try {
      return normalizeStateRuntime(raw);
    } catch {
      return { ...DEFAULT_STATE };
    }
  }

  const stateSchema = CalculatorKit.createStrictStateSchema({
    total12mGrossCents: {
      type: 'int',
      min: 0,
      max: MAX_TOTAL_12M_GROSS_CENTS,
      default: DEFAULT_STATE.total12mGrossCents,
      v2String: true
    },
    irsRatePct: {
      type: 'int',
      min: 0,
      max: MAX_IRS_RATE_PCT,
      default: DEFAULT_STATE.irsRatePct
    },
    ageYears: {
      type: 'int',
      min: MIN_INPUT_AGE,
      max: MAX_INPUT_AGE,
      default: DEFAULT_STATE.ageYears
    },
    ageMonths: {
      type: 'int',
      min: 0,
      max: MAX_INPUT_AGE_MONTHS,
      default: DEFAULT_STATE.ageMonths
    },
    daysWorked24m: {
      type: 'int',
      min: 0,
      max: MAX_DAYS_WORKED_24M,
      default: DEFAULT_STATE.daysWorked24m
    },
    contribMonthsSinceLast: {
      type: 'int',
      min: 0,
      max: MAX_CONTRIB_MONTHS,
      default: DEFAULT_STATE.contribMonthsSinceLast
    },
    contribYearsLast20: {
      type: 'int',
      min: 0,
      max: MAX_CONTRIB_YEARS_LAST20,
      default: DEFAULT_STATE.contribYearsLast20
    },
    majoracao10: {
      type: 'boolean',
      default: DEFAULT_STATE.majoracao10
    },
    involuntaryIefp: {
      type: 'boolean',
      default: DEFAULT_STATE.involuntaryIefp
    },
    hasPensionQualifying15y: {
      type: 'boolean',
      default: DEFAULT_STATE.hasPensionQualifying15y
    }
  }, {
    normalizeState: safeHydrateStorageState
  });

  const PERIOD_BTN_MAP = [
    ['2027-01-01', 'period2027Btn'],
    ['2026-12-31', 'period2026Dl166Btn'],
    ['2026-12-30', 'period2026Btn']
  ];
  let activePeriodDate = DEFAULT_EVALUATION_DATE;

  const PRESET_BTN_MAP = [
    ['salMedio', 'presetSalMedioBtn'],
    ['tetoIas', 'presetTetoIasBtn'],
    ['smnMin', 'presetSmnMinBtn'],
    ['majoracao', 'presetMajoracaoBtn']
  ];

  function statesMatch(a, b) {
    return a.total12mGrossCents === b.total12mGrossCents &&
      a.irsRatePct === b.irsRatePct &&
      a.ageYears === b.ageYears &&
      a.ageMonths === b.ageMonths &&
      a.daysWorked24m === b.daysWorked24m &&
      a.contribMonthsSinceLast === b.contribMonthsSinceLast &&
      a.contribYearsLast20 === b.contribYearsLast20 &&
      Boolean(a.majoracao10) === Boolean(b.majoracao10) &&
      Boolean(a.involuntaryIefp) === Boolean(b.involuntaryIefp) &&
      Boolean(a.hasPensionQualifying15y) === Boolean(b.hasPensionQualifying15y);
  }

  let invalidScenarioHashReason = null;

  function readScenarioHash() {
    const parsed = parseScenarioHash(location.hash);
    if (parsed === null) {
      invalidScenarioHashReason = null;
      return null;
    }
    if (!parsed.ok) {
      invalidScenarioHashReason = parsed.reason || 'invalid-hash';
      return null;
    }
    invalidScenarioHashReason = null;
    return parsed.state;
  }

  function fmtMonthsFromDays(days, lang) {
    const m = days / 30;
    const str = Number.isInteger(m) ? String(m) : m.toFixed(1);
    return lang === 'pt' ? str.replace('.', ',') : str;
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'pt-subsidio-desemprego',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: safeHydrateStorageState,
    parseHashState: readScenarioHash,
    isLawReviewDue,
    inputs: [
      {
        id: 'gross12mInput',
        field: 'total12mGrossCents',
        parse: raw => parseEurCentsStrict(raw, { minCents: 0, maxCents: MAX_TOTAL_12M_GROSS_CENTS }),
        formatDisplay: val => formatCentsForInput(val),
        formatFocus: val => formatCentsForInput(val),
        stepDownId: 'gross12mDown',
        stepUpId: 'gross12mUp',
        stepDelta: 50000,
        stepMin: 0,
        stepMax: MAX_TOTAL_12M_GROSS_CENTS
      },
      {
        id: 'irsRateInput',
        field: 'irsRatePct',
        parse: raw => parseBoundedIntStrict(raw, { min: 0, max: MAX_IRS_RATE_PCT }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'irsRateDown',
        stepUpId: 'irsRateUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_IRS_RATE_PCT
      },
      {
        id: 'ageInput',
        field: 'ageYears',
        parse: raw => parseBoundedIntStrict(raw, { min: MIN_INPUT_AGE, max: MAX_INPUT_AGE }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'ageDown',
        stepUpId: 'ageUp',
        stepDelta: 1,
        stepMin: MIN_INPUT_AGE,
        stepMax: MAX_INPUT_AGE
      },
      {
        id: 'ageMonthsInput',
        field: 'ageMonths',
        parse: raw => parseBoundedIntStrict(raw, { min: 0, max: MAX_INPUT_AGE_MONTHS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'ageMonthsDown',
        stepUpId: 'ageMonthsUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_INPUT_AGE_MONTHS
      },
      {
        id: 'daysWorkedInput',
        field: 'daysWorked24m',
        parse: raw => parseBoundedIntStrict(raw, { min: 0, max: MAX_DAYS_WORKED_24M }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'daysWorkedDown',
        stepUpId: 'daysWorkedUp',
        stepDelta: 30,
        stepMin: 0,
        stepMax: MAX_DAYS_WORKED_24M
      },
      {
        id: 'contribMonthsInput',
        field: 'contribMonthsSinceLast',
        parse: raw => parseBoundedIntStrict(raw, { min: 0, max: MAX_CONTRIB_MONTHS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'contribMonthsDown',
        stepUpId: 'contribMonthsUp',
        stepDelta: 3,
        stepMin: 0,
        stepMax: MAX_CONTRIB_MONTHS
      },
      {
        id: 'contribYearsInput',
        field: 'contribYearsLast20',
        parse: raw => parseBoundedIntStrict(raw, { min: 0, max: MAX_CONTRIB_YEARS_LAST20 }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'contribYearsDown',
        stepUpId: 'contribYearsUp',
        stepDelta: 5,
        stepMin: 0,
        stepMax: MAX_CONTRIB_YEARS_LAST20
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const draftKeys = Object.keys(drafts);
      for (const [presetKey, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) {
          const active = !invalidScenarioHashReason && draftKeys.length === 0 && statesMatch(state, SCENARIO_PRESETS[presetKey]);
          btn.setAttribute('aria-pressed', String(active));
        }
      }

      for (const [periodDate, btnId] of PERIOD_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(activePeriodDate === periodDate));
      }

      const majBtn = el('majoracaoBtn');
      if (majBtn) majBtn.setAttribute('aria-pressed', String(Boolean(state.majoracao10)));
      const invBtn = el('involuntaryBtn');
      if (invBtn) invBtn.setAttribute('aria-pressed', String(Boolean(state.involuntaryIefp)));
      const penBtn = el('pension15yBtn');
      if (penBtn) penBtn.setAttribute('aria-pressed', String(Boolean(state.hasPensionQualifying15y)));

      const activeRmmg14 = activePeriodDate.startsWith('2026') ? 1288000 : 1358000;
      const smnBtn = el('setSmnBtn');
      if (smnBtn) {
        const hasUnrelatedDraft = draftKeys.some(k => k !== 'total12mGrossCents');
        const alreadySmn = !invalidScenarioHashReason && !Object.hasOwn(drafts, 'total12mGrossCents') &&
          state.total12mGrossCents === activeRmmg14;
        smnBtn.disabled = hasUnrelatedDraft || alreadySmn;
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('heroBenefitOut');
      const b65Fill = el('barBase65Fill');
      const b75Fill = el('barCap75Fill');
      const bIasFill = el('barCapIasFill');
      const bFinFill = el('barFinalFill');
      const bFinVal = el('barFinalVal');
      const dailyOut = el('dailyOut');
      const totalOut = el('totalOut');

      const retractAllOutputs = errMsg => {
        heroOut.classList.remove('muted-hero');
        b65Fill.classList.remove('is-winner');
        b75Fill.classList.remove('is-winner');
        bIasFill.classList.remove('is-winner');
        bFinFill.classList.remove('is-winner');
        bFinVal.classList.remove('accent-text');
        dailyOut.classList.remove('accent-text');
        totalOut.classList.remove('accent-text');
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        b65Fill.style.width = '0%';
        b75Fill.style.width = '0%';
        bIasFill.style.width = '0%';
        bFinFill.style.width = '0%';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      };

      if (invalidScenarioHashReason) {
        if (existingErr) existingErr.remove();
        return retractAllOutputs(t.invalidHashHint);
      }

      const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: activePeriodDate });

      if (!res.ok || (hasDraftError && draftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0.00';
        const maxAttr = badInput?.dataset.max || '';
        let errMsg = t.invalidEurFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);
        if (res.status === 'notApplicable') errMsg = t.dateNotApplicableHint;
        else if (res.errorKind === 'irs') errMsg = t.invalidIrsFmt;
        else if (res.errorKind === 'age') errMsg = t.invalidAgeFmt;
        else if (res.errorKind === 'ageMonths') errMsg = t.invalidAgeMonthsFmt;
        else if (res.errorKind === 'days') errMsg = t.invalidDaysFmt;
        else if (res.errorKind === 'months') errMsg = t.invalidMonthsFmt;
        else if (res.errorKind === 'years20') errMsg = t.invalidYears20Fmt;

        if (badInput) {
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', 'fieldError');
          const fieldContainer = badInput.closest('.field');
          if (fieldContainer) {
            let errNode = existingErr;
            if (!errNode) {
              errNode = document.createElement('span');
              errNode.id = 'fieldError';
              errNode.className = 'field-error';
              errNode.setAttribute('role', 'alert');
            }
            errNode.textContent = errMsg;
            if (errNode.parentNode !== fieldContainer) fieldContainer.appendChild(errNode);
          }
        } else if (existingErr) {
          existingErr.remove();
        }
        return retractAllOutputs(errMsg);
      }

      if (existingErr) existingErr.remove();

      const L = lang === 'en' ? 'en' : 'pt';
      const fmtM = c => fmtEurCents(c, L);
      const monthsStr = fmtMonthsFromDays(res.totalDurationDays, L);

      el('traceRuleVal').textContent = res.snapshot.ruleSetId;

      const cap250 = res.cap250IasCents;
      const maxBar = Math.max(1, res.base65MonthlyCents, res.cap75NetCents, cap250, res.monthlyBenefitCents);
      const pctW = v => `${Math.min(100, Math.max(0, Math.round((v / maxBar) * 1000) / 10))}%`;

      el('barBase65Val').textContent = fmtM(res.base65MonthlyCents);
      el('barCap75Val').textContent = fmtM(res.cap75NetCents);
      el('barCapIasVal').textContent = fmtM(cap250);
      bFinVal.textContent = fmtM(res.monthlyBenefitCents);

      b65Fill.style.width = pctW(res.base65MonthlyCents);
      b75Fill.style.width = pctW(res.cap75NetCents);
      bIasFill.style.width = pctW(cap250);
      bFinFill.style.width = pctW(res.monthlyBenefitCents);

      b65Fill.classList.remove('is-winner');
      b75Fill.classList.remove('is-winner');
      bIasFill.classList.remove('is-winner');
      bFinFill.classList.toggle('is-winner', res.eligible);
      bFinVal.classList.toggle('accent-text', res.eligible);
      dailyOut.classList.toggle('accent-text', res.eligible);
      totalOut.classList.toggle('accent-text', res.eligible);
      heroOut.classList.toggle('muted-hero', !res.eligible);

      heroOut.textContent = t.heroPerMonthFmt.replaceAll('{val}', fmtM(res.monthlyBenefitCents));
      el('heroSubOut').textContent = t.heroSubFmt
        .replaceAll('{refM}', fmtM(res.refMonthlyGrossCents))
        .replaceAll('{refNet}', fmtM(res.refMonthlyNetCents))
        .replaceAll('{daily}', fmtM(res.dailyBenefitCents))
        .replaceAll('{days}', String(res.totalDurationDays))
        .replaceAll('{months}', monthsStr);

      dailyOut.textContent = fmtM(res.dailyBenefitCents);
      el('dailySub').textContent = t.dailySubFmt.replaceAll('{m}', fmtM(res.monthlyBenefitCents));

      el('durationOut').textContent = `${res.totalDurationDays} ${L === 'pt' ? 'dias' : 'days'}`;
      el('durationSub').textContent = t.durationSubFmt
        .replaceAll('{base}', String(res.baseDurationDays))
        .replaceAll('{bonus}', String(res.bonusDurationDays))
        .replaceAll('{blocks}', String(res.fiveYearBlocks))
        .replaceAll('{per5}', String(res.bonusPer5YDays));

      totalOut.textContent = fmtM(res.totalBenefitCents);
      el('totalSub').textContent = t.totalSubFmt
        .replaceAll('{days}', String(res.totalDurationDays))
        .replaceAll('{months}', monthsStr)
        .replaceAll('{gPct}', fmtPctBps(res.grossReplacementBps, L))
        .replaceAll('{nPct}', fmtPctBps(res.netReplacementBps, L));

      if (!res.eligible) {
        pill.dataset.status = 'warn';
        banner.dataset.tone = 'warn';
        if (res.oldAgePensionExcluded) {
          const retY = Math.floor(res.retirementAgeMonths / 12);
          const retM = res.retirementAgeMonths % 12;
          const retAgeStr = L === 'pt' ? `${retY}a ${retM}m` : `${retY}y ${retM}m`;
          pill.textContent = t.statusOldAgeExcluded;
          banner.textContent = t.insightOldAgeExcludedFmt.replaceAll('{retAge}', retAgeStr);
        } else if (!res.daysEligible) {
          pill.textContent = t.statusIneligible;
          const tpl = res.dl166Active ? t.insightIneligibleDaysPsuFmt : t.insightIneligibleDaysFmt;
          banner.textContent = tpl.replaceAll('{days}', String(res.daysWorked24m));
        } else {
          pill.textContent = t.statusIneligible;
          banner.textContent = t.insightIneligibleVoluntary;
        }
      } else {
        pill.dataset.status = 'ok';
        let capNote = t.insightStandardNote;
        if (res.atCap250Ias) {
          pill.textContent = t.statusCap250Fmt;
          capNote = t.insightCap250Note.replaceAll('{cap250}', fmtM(res.cap250IasCents));
        } else if (res.atCap75Net) {
          pill.textContent = t.statusCap75Fmt;
          capNote = t.insightCap75Note.replaceAll('{cap75}', fmtM(res.cap75NetCents));
        } else if (res.atFloor) {
          pill.textContent = res.qualifiesFloor115 ? t.statusFloor115Fmt : t.statusFloor100Fmt;
          capNote = res.qualifiesFloor115
            ? t.insightFloor115Note
              .replaceAll('{floor115}', fmtM(res.floor115IasCents))
              .replaceAll('{rmmg}', fmtM(res.rmmgCents))
            : t.insightFloor100Note.replaceAll('{floor}', fmtM(res.effectiveFloorCents));
        } else {
          pill.textContent = t.statusEligibleFmt.replaceAll('{days}', String(res.totalDurationDays));
        }
        if (res.majoracao10 && res.majoracaoGainMonthlyCents > 0) {
          capNote = `${capNote} ${t.insightMajNote.replaceAll('{gain}', fmtM(res.majoracaoGainMonthlyCents))}`;
        }
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightEligibleFmt
          .replaceAll('{days}', String(res.totalDurationDays))
          .replaceAll('{base}', String(res.baseDurationDays))
          .replaceAll('{bonus}', String(res.bonusDurationDays))
          .replaceAll('{monthly}', fmtM(res.monthlyBenefitCents))
          .replaceAll('{daily}', fmtM(res.dailyBenefitCents))
          .replaceAll('{total}', fmtM(res.totalBenefitCents))
          .replaceAll('{capNote}', capNote);
      }

      return { actionsAllowed: true, snapshot: res.snapshot, evalResult: res };
    },
    buildSharePayload({ state, evalResult: res, lang, t, isShareAction, includePrivateScenario }) {
      const isHttp = location.protocol === 'http:' || location.protocol === 'https:';
      const baseUrl = isHttp ? location.href.split('#')[0] : '';

      // Default-deny Share privacy: zero personal earnings/history or #-hash unless explicitly opted in!
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const L = lang === 'en' ? 'en' : 'pt';
      const fmtM = c => fmtEurCents(c, L);
      const statusTxt = !res.eligible
        ? t.statusIneligible
        : t.statusEligibleFmt.replaceAll('{days}', String(res.totalDurationDays));
      const summary = t.summaryTemplate
        .replaceAll('{gross12m}', fmtM(res.total12mGrossCents))
        .replaceAll('{refM}', fmtM(res.refMonthlyGrossCents))
        .replaceAll('{irs}', String(res.irsRatePct))
        .replaceAll('{age}', String(res.ageYears))
        .replaceAll('{d24}', String(res.daysWorked24m))
        .replaceAll('{status}', statusTxt)
        .replaceAll('{monthly}', fmtM(res.monthlyBenefitCents))
        .replaceAll('{daily}', fmtM(res.dailyBenefitCents))
        .replaceAll('{days}', String(res.totalDurationDays))
        .replaceAll('{base}', String(res.baseDurationDays))
        .replaceAll('{bonus}', String(res.bonusDurationDays))
        .replaceAll('{total}', fmtM(res.totalBenefitCents));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, t }) {
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: 'Gross Earnings (First 12 of Last 14 Months)' }, { kind: 'validated-number', minor: BigInt(res.total12mGrossCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
        [{ kind: 'text', value: 'Monthly Reference Remuneration (R / 12)' }, { kind: 'validated-number', minor: BigInt(res.refMonthlyGrossCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: 'Net Reference Remuneration (after 11% TSU + IRS)' }, { kind: 'validated-number', minor: BigInt(res.refMonthlyNetCents), digits: 2 }, { kind: 'text', value: `EUR/month (IRS ${res.irsRatePct}%)` }],
        [{ kind: 'text', value: 'Eligible (≥360 days/24m & involuntary/IEFP)' }, { kind: 'text', value: res.eligible ? 'true' : 'false' }, { kind: 'text', value: `${res.daysWorked24m} days` }],
        [{ kind: 'text', value: 'Base 65% Reference Remuneration' }, { kind: 'validated-number', minor: BigInt(res.base65MonthlyCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: '75% Net Reference Cap' }, { kind: 'validated-number', minor: BigInt(res.cap75NetCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: '2.5 IAS Statutory Cap' }, { kind: 'validated-number', minor: BigInt(res.cap250IasCents), digits: 2 }, { kind: 'text', value: `EUR/month (IAS €${formatCentsForInput(res.iasCents)}, rule ${res.snapshot.ruleSetId})` }],
        [{ kind: 'text', value: 'Effective Statutory Floor' }, { kind: 'validated-number', minor: BigInt(res.effectiveFloorCents), digits: 2 }, { kind: 'text', value: res.qualifiesFloor115 ? `1.15 IAS (€${formatCentsForInput(res.floor115IasCents)}, R >= €${formatCentsForInput(res.rmmgCents)})` : `1.0 IAS (€${formatCentsForInput(res.iasCents)})` }],
        [{ kind: 'text', value: 'Old-Age Pension Exclusion (Art. 18(3))' }, { kind: 'text', value: res.oldAgePensionExcluded ? 'excluded' : 'not-excluded' }, { kind: 'text', value: `Age ${res.ageYears}y ${res.ageMonths}m vs ${Math.floor(res.retirementAgeMonths / 12)}y ${res.retirementAgeMonths % 12}m` }],
        [{ kind: 'text', value: '+10% Majoração Applied' }, { kind: 'text', value: res.majoracao10 ? 'true' : 'false' }, { kind: 'text', value: `Gain +${formatCentsForInput(res.majoracaoGainMonthlyCents)} EUR/month` }],
        [{ kind: 'text', value: 'Monthly Benefit (Days 1–180 & Days 181+)' }, { kind: 'validated-number', minor: BigInt(res.monthlyBenefitCents), digits: 2 }, { kind: 'text', value: 'EUR/month (IRS & SS exempt, 0% cut)' }],
        [{ kind: 'text', value: 'Daily Benefit (÷30)' }, { kind: 'validated-number', minor: BigInt(res.dailyBenefitCents), digits: 2 }, { kind: 'text', value: 'EUR/day' }],
        [{ kind: 'text', value: 'Base Duration (Art. 37)' }, { kind: 'validated-number', minor: BigInt(res.baseDurationDays), digits: 0 }, { kind: 'text', value: `days (age ${res.ageYears}, ${res.contribMonthsSinceLast}m)` }],
        [{ kind: 'text', value: 'Bonus Duration (per 5y in last 20y)' }, { kind: 'validated-number', minor: BigInt(res.bonusDurationDays), digits: 0 }, { kind: 'text', value: `days (${res.fiveYearBlocks}×5y × ${res.bonusPer5YDays}d)` }],
        [{ kind: 'text', value: 'Total Duration' }, { kind: 'validated-number', minor: BigInt(res.totalDurationDays), digits: 0 }, { kind: 'text', value: 'days' }],
        [{ kind: 'text', value: 'Estimated Total Payout' }, { kind: 'validated-number', minor: BigInt(res.totalBenefitCents), digits: 2 }, { kind: 'text', value: 'EUR (net cash)' }]
      ];
    }
  });

  // Trigger R266 retraction immediately on hashchange when present-but-invalid hash arrives,
  // and recover cleanly when hash is cleared or corrected.
  window.addEventListener('hashchange', () => {
    const parsed = parseScenarioHash(location.hash);
    if (parsed === null) {
      if (invalidScenarioHashReason) {
        invalidScenarioHashReason = null;
        workbench.render();
      }
      return;
    }
    if (!parsed.ok) {
      invalidScenarioHashReason = parsed.reason || 'invalid-hash';
      workbench.render();
    } else {
      invalidScenarioHashReason = null;
    }
  });

  // Clear invalid-hash state ONLY when user edits an input, clicks a stepper, preset, toggle, or Reset
  // (NEVER on random .controls-card background click!).
  const clearInvalidHashOnInteraction = () => {
    if (!invalidScenarioHashReason) return;
    invalidScenarioHashReason = null;
    workbench.render();
  };
  for (const inputId of ['gross12mInput', 'irsRateInput', 'ageInput', 'ageMonthsInput', 'daysWorkedInput', 'contribMonthsInput', 'contribYearsInput']) {
    const inp = el(inputId);
    if (inp) inp.addEventListener('input', clearInvalidHashOnInteraction);
  }
  for (const btnId of ['gross12mDown', 'gross12mUp', 'irsRateDown', 'irsRateUp', 'ageDown', 'ageUp', 'ageMonthsDown', 'ageMonthsUp', 'daysWorkedDown', 'daysWorkedUp', 'contribMonthsDown', 'contribMonthsUp', 'contribYearsDown', 'contribYearsUp', 'resetBtn']) {
    const b = el(btnId);
    if (b) b.addEventListener('click', clearInvalidHashOnInteraction, true);
  }

  for (const [periodDate, btnId] of PERIOD_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      activePeriodDate = periodDate;
      workbench.render();
    };
  }

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      invalidScenarioHashReason = null;
      workbench.applyExternalState(SCENARIO_PRESETS[presetKey], {
        persist: true,
        pushToHistory: true,
        historyLabel: `preset-${presetKey}`
      });
    };
  }

  const majBtn = el('majoracaoBtn');
  if (majBtn) {
    majBtn.onclick = () => {
      invalidScenarioHashReason = null;
      const cur = workbench.getState();
      workbench.applyMutation({
        patch: { majoracao10: !cur.majoracao10 },
        mergeKey: 'toggle-majoracao'
      });
    };
  }

  const invBtn = el('involuntaryBtn');
  if (invBtn) {
    invBtn.onclick = () => {
      invalidScenarioHashReason = null;
      const cur = workbench.getState();
      workbench.applyMutation({
        patch: { involuntaryIefp: !cur.involuntaryIefp },
        mergeKey: 'toggle-involuntary'
      });
    };
  }

  const penBtn = el('pension15yBtn');
  if (penBtn) {
    penBtn.onclick = () => {
      invalidScenarioHashReason = null;
      const cur = workbench.getState();
      workbench.applyMutation({
        patch: { hasPensionQualifying15y: !cur.hasPensionQualifying15y },
        mergeKey: 'toggle-pension15y'
      });
    };
  }

  const smnBtn = el('setSmnBtn');
  if (smnBtn) {
    smnBtn.onclick = () => {
      if (smnBtn.disabled) return;
      const drafts = workbench.getDrafts();
      if (Object.keys(drafts).some(k => k !== 'total12mGrossCents')) return;
      invalidScenarioHashReason = null;
      if (document.activeElement && document.activeElement.id === 'gross12mInput') {
        document.activeElement.blur();
      }
      const smn14Cents = activePeriodDate.startsWith('2026') ? 1288000 : 1358000;
      workbench.applyMutation({
        patch: { total12mGrossCents: smn14Cents },
        clearFieldDrafts: ['total12mGrossCents'],
        mergeKey: 'set-smn-14m'
      });
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = ptCalcMod;
}
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
