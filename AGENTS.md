# `pt-subsidio-desemprego` Agent Guide

- **Scope**: Portugal Segurança Social Subsídio de Desemprego (2027 active & 2026 historical, Decreto-Lei n.º 220/2006 & Decreto-Lei n.º 166/2026). Strictly separate from `pt-rescisao-calc` (employer severance compensation).
- **Region & Locale**: `PT` / `PT-National`, `Europe/Lisbon`, ISO 4217 `EUR` (exact BigInt cents), bilingual `['pt', 'en']` (default `pt`).
- **Engine**: Single-source-of-truth `tools/calculator-kit/descriptor.json` → `calc-descriptor.js` → `calc.js` (`PtSubsidioDesempregoCalc`) → `app.js`.
- **Mandatory Guardrails**:
  - Strict `*Eur` vs `*Cents` separation (`Number.isSafeInteger` ONLY on `*Cents`), reject unknown keys/aliases (`*Major`/`*Minor`), strict `evaluationDate` validation (`2027-01-01` default; 3 periods: `2026-01-01..2026-12-30`, `2026-12-31` DL 166/2026, `2027-01-01..2027-12-31`), zero silent clamping in public API, `evaluateRuntimeWithDrafts`, and `encodeScenarioHash`.
  - Strict URL hash validation rejecting `#x=1`, duplicate keys, and unknown keys; full R266 retraction of all `DERIVED_OUTPUT_IDS` (including `traceRuleVal`) on initial load and `hashchange`.
  - Default-deny Share (`privacy.share: "none"` + `#shareIncludeScenarioBtn`).
- **Checks**: Run `verify.mjs`, `test-profile.mjs --require-confirmed`, `stability-lint.mjs --strict`, and `stability-smoke.mjs`.
