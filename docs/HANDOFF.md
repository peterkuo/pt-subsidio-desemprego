# Handoff ??`pt-subsidio-desemprego` (`v001`)

- **App**: `pt-subsidio-desemprego` (Portugal Seguran癟a Social Subs穩dio de Desemprego 2026, M06 `calculator-kit`)
- **Version**: `v001` (local build, awaiting review & GH publish)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`confirmed`)
- **Oracles**: [tools/oracles/index.json](../tools/oracles/index.json) (24 `"independent-hand-calculation"` cases + 14 R230 probes)

## Verified 2026 Statutory Parameters
- **2026 IAS**: `??37.13` (Portaria n.繙 480-A/2025/1) ??`1.0 IAS = ??37.13`, `1.15 IAS = ??17.70`, `2.5 IAS = ??,342.83`.
- **2026 RMMG (Mainland)**: `??20.00/month` ? 14 (Decreto-Lei n.繙 139/2025).
- **10% Reduction After 180 Days**: Verified **revoked since `2018-01-01`** by Art. 122.繙 da Lei n.繙 114/2017 (OE 2018); modeled accurately as `0%` reduction with explicit UI disclosure.
- **Duration Table (Art. 37.繙 DL 220/2006 / DL 64/2012)**: `<30` (150/210/330 +30d/5y), `30??9` (180/330/420 +30d/5y), `40??9` (210/360/540 +45d/5y), `??0` (270/480/540 +60d/5y).

## Status
- `upgrade-fleet.mjs --apps pt-subsidio-desemprego --rebuild-offline --verify --smoke`: **PASS** (`upgraded: true`, `offlineRebuilt: true`, `verified: true`, 26/26 Oracles + 14/14 R230 probes)
- `test-profile.mjs . --require-confirmed`: **PASS** (`confirmed`, 9/9 primary environments)
- `stability-lint.mjs --strict`: **PASS** (`0 error(s), 0 warn(s)`)
- `stability-smoke.mjs`: **PASS** (`8/8 gates`)
- `node --test tools/verify.mjs`: **PASS** (`8/8`, 100%)
- 4 Chrome CDP screenshots captured and visually verified (`desktop` 1280?800 zero overflow, `mobile` 390?844 44px header zero overflow, `print` A4 clean, `offline` standalone HTML).
- Lock (`37cd714b-e650-4694-ba51-893b94e55410`) held OPEN per caller instruction (no `git commit`, `git push`, `gh repo create`, or `lock.mjs release`).

- **Codex 獨立複審（R2）**：**PASS（96/100，0 P0 / 0 P1）**，session `01a2c65b-c2fb-7c31-8cb5-e89a2e30ba89`，26/26 Oracles、14/14 R230 probes、葡萄牙 Seguranca Social 2026 官方實務指南 5 組算例全數精準吻合（IAS €537.13、RMMG €920、Art. 29 最低保障優先、180日後0%減額），待 GH 發布員單線建倉上架。
