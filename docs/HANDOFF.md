# Handoff ??`pt-subsidio-desemprego` (`v001`)

- **App**: `pt-subsidio-desemprego` (Portugal SeguranÃ§a Social SubsÃ­dio de Desemprego 2026, M06 `calculator-kit`)
- **Version**: `v001` (local build, awaiting review & GH publish)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`confirmed`)
- **Oracles**: [tools/oracles/index.json](../tools/oracles/index.json) (24 `"independent-hand-calculation"` cases + 14 R230 probes)

## Verified 2026 Statutory Parameters
- **2026 IAS**: `??37.13` (Portaria n.Âº 480-A/2025/1) ??`1.0 IAS = ??37.13`, `1.15 IAS = ??17.70`, `2.5 IAS = ??,342.83`.
- **2026 RMMG (Mainland)**: `??20.00/month` ? 14 (Decreto-Lei n.Âº 139/2025).
- **10% Reduction After 180 Days**: Verified **revoked since `2018-01-01`** by Art. 122.Âº da Lei n.Âº 114/2017 (OE 2018); modeled accurately as `0%` reduction with explicit UI disclosure.
- **Duration Table (Art. 37.Âº DL 220/2006 / DL 64/2012)**: `<30` (150/210/330 +30d/5y), `30??9` (180/330/420 +30d/5y), `40??9` (210/360/540 +45d/5y), `??0` (270/480/540 +60d/5y).

## Status
- `upgrade-fleet.mjs --apps pt-subsidio-desemprego --rebuild-offline --verify --smoke`: **PASS** (`upgraded: true`, `offlineRebuilt: true`, `verified: true`, 26/26 Oracles + 14/14 R230 probes)
- `test-profile.mjs . --require-confirmed`: **PASS** (`confirmed`, 9/9 primary environments)
- `stability-lint.mjs --strict`: **PASS** (`0 error(s), 0 warn(s)`)
- `stability-smoke.mjs`: **PASS** (`8/8 gates`)
- `node --test tools/verify.mjs`: **PASS** (`8/8`, 100%)
- 4 Chrome CDP screenshots captured and visually verified (`desktop` 1280?800 zero overflow, `mobile` 390?844 44px header zero overflow, `print` A4 clean, `offline` standalone HTML).
- Lock (`37cd714b-e650-4694-ba51-893b94e55410`) held OPEN per caller instruction (no `git commit`, `git push`, `gh repo create`, or `lock.mjs release`).

- **Codex ¿W¥ß½Æ¼f¡]R2¡^**¡G**PASS¡]96/100¡A0 P0 / 0 P1¡^**¡Asession `01a2c65b-c2fb-7c31-8cb5-e89a2e30ba89`¡A26/26 Oracles¡B14/14 R230 probes¡B¸²µå¤ú Seguranca Social 2026 ©x¤è¹ê°È«ü«n 5 ²Õºâ¨Ò¥þ¼Æºë·Ç§k¦X¡]IAS £á537.13¡BRMMG £á920¡BArt. 29 ³Ì§C«O»ÙÀu¥ý¡B180¤é«á0%´îÃB¡^¡A«Ý GH µo¥¬­û³æ½u«Ø­Ü¤W¬[¡C


---

## Handoff â€” v004 (MAINT-0101 Cross-Year 2027 Statutory Remediation, 2027-01-01)

- **Version**: v003 -> v004 (LOCAL REMEDIATION ONLY â€” NO git push, NO publish, NO directory-queue)
- **Inbox ID**: #647 (T4 / P4 Cross-Year High-Risk)
- **Active Law Window**: 2026-01-01 to 2027-12-31 (reviewDue: 2028-01-01), with 3 non-overlapping ruleSets:
  - pt-subsidio-desemprego-2026 (2026-01-01 to 2026-12-30, historical): IAS EUR 537.13, RMMG EUR 920.00, retirement age 66y 9m (801m), pre-DL 166/2026.
  - pt-subsidio-desemprego-2026-dl166 (2026-12-31, transition): IAS EUR 537.13, RMMG EUR 920.00, retirement age 66y 9m (801m), DL n.o 166/2026 (Arts. 49 & 63) active (Prestacao Social Unica / PSU replaces non-contributory subsidio social de desemprego).
  - pt-subsidio-desemprego-2027 (2027-01-01 to 2027-12-31, active default): 2027 IAS EUR 555.39 (Portaria n.o 620-E/2026/1; 1.0 IAS EUR 555.39, 1.15 IAS EUR 638.70, 2.5 IAS EUR 1,388.48), 2027 RMMG EUR 970.00/mo (DL n.o 236-B/2026; 14x = EUR 13,580.00), 2027 normal retirement age 66y 11m (803m, Portaria n.o 476/2025/1), DL n.o 166/2026 in force.
- **Bug Fixes & Statutory Hardening**:
  - Fixed Art. 18(3) DL 220/2006 old-age pension exclusion (66y 9m in 2026 / 66y 11m in 2027 + 15-year qualifying period under DL 187/2007 Arts. 12 & 19) via ageMonths (0-11) and hasPensionQualifying15y (auto-satisfied when contribYearsLast20 >= 15).
  - Verified Art. 28-A +10% family majoracao applies before Art. 29 caps (min(2.5 IAS, 75% R_liquida)) and documented Art. 28 algebraic R/12 monthly reference convention.
  - Promoted docs/LAW-SPEC.md from DRAFT to R0-VERIFIED (12 official Diario da Republica / Seguranca Social sources, check-law-spec.mjs --require-r0-verified PASS).
- **Local Verification Gates**:
  - verify-calc-app.mjs pt-subsidio-desemprego --require-law-spec: PASS (34/34 independent hand-calculated Oracles, 15/15 R230 probes, 0 error(s), 0 warn(s)).
  - node --test tools/verify.mjs: PASS (8/8).
  - stability-lint.mjs --strict: PASS (0 error(s), 0 warn(s)).
  - stability-smoke.mjs: PASS (8/8 gates).
  - test-profile.mjs --require-confirmed: PASS (v004).
  - offline.html rebuilt cleanly (upgrade-fleet.mjs --rebuild-offline --verify).
- **Next Step**: Ready for Codex ThinkTank-2 / Maintenance Control / Independent Verification Center re-verification (NOT self-signed).
