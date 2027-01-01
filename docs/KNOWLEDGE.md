# Knowledge Base — `pt-subsidio-desemprego`

## 🎯 Vision, Constitution & User Directives
- Strictly differentiate Portugal Segurança Social **Subsídio de Desemprego** (`pt-subsidio-desemprego`) from employer severance (`pt-rescisao-calc`).
- Bilingual `['pt', 'en']` (default `pt`), exact BigInt EUR-cent arithmetic, default-deny Share privacy, and full M06 hardened guardrails.

## 💡 Technical Truths & Statutory Decisions
- **Revocation of 10% cut after 180 days**: Verified via Portuguese statutory sources (Art. 122.º Lei n.º 114/2017, OE 2018) that the 2012 Troika-era 10% cut after 180 days was revoked effective `2018-01-01`. In 2026, monthly benefit stays constant for Days 1–180 and Days 181+.
- **Floor takes precedence over 75% net cap (Art. 29.º DL 220/2006 & Segurança Social 2026 Official Guide, p. 37)**: `max(min(base, min(2.5 IAS, 75% R_líquida)), min(iasFloor, 100% R_líquida))` — so `100% R_líquida` remains the absolute ceiling (`€4,200/yr → €311.50/mo`), while `1.0 IAS` (`€9,600/yr → €537.13/mo`) and `1.15 IAS` (`€11,040/yr & €11,060/yr → €617.70/mo`) are never crushed by the `75% R_líquida` cap.
- **Legal citations (P2)**: Art. 28.º-A (DL 119/2021) for +10% majoração (dependent children, IEFP registration of non-receiving unemployed spouse, formal application & proof), Art. 29.º n.º 4 for net reference wage deductions, and Art. 37.º n.º 3–5 for prior-20-year bonus carryover/reset rules.

## ⭐ Core Decisions & Pitfall Fixes
- Pure unknown URL hashes like `#x=1` must trigger R266 retraction (`invalidHash: true`) rather than silently falling back to defaults.
- `DERIVED_OUTPUT_IDS` includes `traceRuleVal`, and `index.html` renders static `pt-subsidio-desemprego-2026` without any hardcoded date.

## 📥 Recent Inbox
- `v001` initial implementation & 24 independent hand-calculated Oracles + 14 R230 probes completed on `2026-12-30`.
- `v004` (`2027-01-01`, MAINT-0101): Added 3-period ruleSets (`pt-subsidio-desemprego-2026`, `pt-subsidio-desemprego-2026-dl166` effective `2026-12-31`, `pt-subsidio-desemprego-2027` active default with IAS €555.39 / Portaria 620-E/2026/1, RMMG €970.00 / DL 236-B/2026, retirement age 66y11m / Portaria 476/2025/1); fixed Art. 18(3) DL 220/2006 old-age pension exclusion (`ageMonths` + 15-year qualifying period); promoted `docs/LAW-SPEC.md` to `R0-VERIFIED`; expanded Oracles to 34 cases and R230 probes to 15 checks. Local commit only, awaiting Codex independent re-verification.
