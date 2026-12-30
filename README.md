# Subsídio de Desemprego PT (Segurança Social 2026)

Local-first Portugal Segurança Social **Subsídio de Desemprego** calculator built on `calculator-kit` (M06) using exact BigInt Euro-cent arithmetic (`HALF_UP`), bilingual **Português (`pt`, default)** and **English (`en`)** UI, UTF-8 CSV export, and clean A4 print layout.

## Statutory Basis (2026)
- **IAS 2026**: `€537.13` (**Portaria n.º 480-A/2025/1**, effective `2026-01-01`).
- **RMMG 2026 (Portugal Continental)**: `€920.00/month` paid 14×/year (**Decreto-Lei n.º 139/2025**, effective `2026-01-01`).
- **Regime Jurídico**: **Decreto-Lei n.º 220/2006** (current consolidated wording):
  - **Qualifying Period (Art. 22.º)**: `≥ 360` salaried days with Social Security contributions in the last `24` months, involuntary unemployment, and IEFP registration.
  - **Amount (Art. 28.º & 29.º, Segurança Social 2026 Guide p. 37)**: `65%` of Reference Remuneration (`R = gross earnings in first 12 of last 14 months ÷ 12`), capped at `min(2.5 × IAS = €1,342.83/mo, 75% × R_líquida)` (Art. 29.º n.º 4: after `11%` TSU + prior IRS withholding), with floor `min(1.0 or 1.15 × IAS, 100% × R_líquida)` taking precedence over the `75%` net cap (`max(min(base, effectiveCap), effectiveFloor)`).
  - **+10% Majoração (Art. 28.º-A, DL 119/2021)**: Requires formal application and proof for single-parent households with dependent children or couples with dependent children where both spouses/partners are unemployed (receiving benefit or non-receiving spouse registered at IEFP), within statutory caps.
  - **After 180 Days**: **0% reduction** — the former 10% cut after 180 days was revoked by **Art. 122.º da Lei n.º 114/2017** (effective `2018-01-01`).
  - **Duration (Art. 37.º, DL 64/2012)**: `150`–`540` base days by age (`<30`, `30–39`, `40–49`, `≥50`) × contribution months (`<15`, `15–23`, `≥24`), plus `+30`/`+45`/`+60` bonus days per complete 5-year block in the last 20 years (subject to Art. 37.º n.º 3–5 carryover/reset rules).
  - **Taxation**: Exempt from IRS and Social Security contributions (TSU).

## Verification
```powershell
node --test tools/verify.mjs
node ../webapp-kit/tools/test-profile.mjs . --require-confirmed
node ../webapp-kit/tools/stability-lint.mjs . --strict
node ../webapp-kit/tools/stability-smoke.mjs .
```

## License
MIT License — Copyright (c) 2026 TaiOne.
