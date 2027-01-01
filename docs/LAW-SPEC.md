# LAW-SPEC — `pt-subsidio-desemprego` (`Portugal` `2026–2027`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `pt-subsidio-desemprego`
- **Primary Model / Region**: `M06` · `PT` (`timeZone`: `Europe/Lisbon`)
- **Active Law Window**: `2026-01-01` to `2027-12-31` (`2026-01-01`–`2026-12-30` pre-DL 166/2026; `2026-12-31` DL 166/2026 transition; `2027-01-01`–`2027-12-31` active 2027 schedule · `reviewDue`: `2028-01-01`)
- **R0 Status**: `R0-VERIFIED`（Primary Diário da República & Segurança Social sources verified and independently cross-checked · Checked At: `2027-01-01`）
- **Rule Pins**:
  - `pt-subsidio-desemprego-2026` (`2026-01-01` to `2026-12-30`): IAS €537.13, RMMG €920.00, 1.0 IAS €537.13, 1.15 IAS €617.70, 2.5 IAS €1,342.83, normal retirement age 66y9m (801 months), pre-DL 166/2026.
  - `pt-subsidio-desemprego-2026-dl166` (`2026-12-31`): IAS €537.13, RMMG €920.00, normal retirement age 66y9m (801 months), DL 166/2026 Arts. 49 & 63 effective (`Prestação Social Única` replaces non-contributory *subsídio social de desemprego*; Art. 28-A(5) & Art. 37 wording updated, ordinary duration table unchanged).
  - `pt-subsidio-desemprego-2027` (`2027-01-01` to `2027-12-31`, active default): IAS €555.39, RMMG €970.00, 1.0 IAS €555.39, 1.15 IAS €638.70, 2.5 IAS €1,388.48, normal retirement age 66y11m (803 months), DL 166/2026 in force.
- **Scope**: Mainland Portugal, contributory unemployment benefit (*Subsídio de Desemprego*) for salaried employees. Excludes employer severance (`pt-rescisao-calc`), partial unemployment benefit, Prestação Social Única / former non-contributory social unemployment benefit, autonomous-region RMMG supplements (Azores/Madeira), self-employed cessation benefit, and pre-April 2012 transitional awards.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Diário da República, Decreto-Lei n.º 220/2006 (consolidated), Arts. 18.º, 22.º, 28.º, 28.º-A, 29.º, 37.º and 72.º | `2026-01-01` – `2027-12-31` | `in-force` | `https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2006-34533075` |
| S2 | Decreto-Lei n.º 64/2012 Art. 3.º, amendment to Art. 37.º duration table | `2026-01-01` – `2027-12-31` | `in-force` | `https://diariodarepublica.pt/dr/detalhe/decreto-lei/64-2012-553468` |
| S3 | Decreto-Lei n.º 119/2021, insertion of Art. 28.º-A (+10% family majoração) | `2026-01-01` – `2027-12-31` | `in-force` | `https://diariodarepublica.pt/dr/detalhe/decreto-lei/119-2021-175983734` |
| S4 | Portaria n.º 480-A/2025/1, 2026 IAS (€537.13) | `2026-01-01` – `2026-12-31` | `historical` | `https://diariodarepublica.pt/dr/detalhe/portaria/480-a-2025-993056222` |
| S5 | Decreto-Lei n.º 139/2025, 2026 Mainland RMMG (€920.00/month) | `2026-01-01` – `2026-12-31` | `historical` | `https://files.diariodarepublica.pt/1s/2025/12/24900/0001400016.pdf` |
| S6 | Portaria n.º 358/2024/1, 2026 normal retirement age (66 years and 9 months) | `2026-01-01` – `2026-12-31` | `historical` | `https://files.diariodarepublica.pt/1s/2024/12/25200/0011600117.pdf` |
| S7 | Instituto da Segurança Social, Guia Prático 6001 (*Subsídio de Desemprego*), amount, caps, floors, duration & worked examples pp. 37–39 | `2026-01-01` – `2027-12-31` | `in-force` | `https://www.seg-social.pt/storage1/files/6001-SubsidioDesemprego-v-4-79-UcEnACuN-5ZRc2A3iw7Vag.pdf` |
| S8 | Decreto-Lei n.º 166/2026 (13 Aug 2026), Arts. 49.º & 63.º — Prestação Social Única (PSU) & DL 220/2006 amendments | `2026-12-31` – | `in-force` | `https://diariodarepublica.pt/dr/detalhe/decreto-lei/166-2026-1156670556` |
| S9 | Decreto-Lei n.º 187/2007, Arts. 12.º & 19.º — 15-year old-age pension qualifying period (*prazo de garantia*) | `2026-01-01` – `2027-12-31` | `in-force` | `https://diariodarepublica.pt/dr/detalhe/decreto-lei/187-2007-520669` |
| S10 | Portaria n.º 620-E/2026/1 (31 Dec 2026), 2027 IAS (€555.39, +3.4%) | `2027-01-01` – `2027-12-31` | `in-force` | `https://diariodarepublica.pt/dr/detalhe/portaria/620-e-2026-261541819` |
| S11 | Decreto-Lei n.º 236-B/2026 (31 Dec 2026), 2027 Mainland RMMG (€970.00/month, 14×/year = €13,580.00) | `2027-01-01` – `2027-12-31` | `in-force` | `https://diariodarepublica.pt/dr/detalhe/decreto-lei/236-b-2026-888432651` |
| S12 | Portaria n.º 476/2025/1 (29 Dec 2025), 2027 normal retirement age (66 years and 11 months) | `2027-01-01` – `2027-12-31` | `in-force` | `https://diariodarepublica.pt/dr/detalhe/portaria/476-2025-273617300` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

| Parameter | 2026 (`2026-01-01` – `2026-12-30`) | 2026-12-31 Transition (`2026-12-31`) | 2027 (`2027-01-01` – `2027-12-31`) | Primary Source |
|---|---:|---:|---:|---|
| IAS | €537.13 | €537.13 | €555.39 | S4 (2026), S10 (2027) |
| Mainland RMMG (monthly, 14×/yr) | €920.00 (€12,880/yr) | €920.00 (€12,880/yr) | €970.00 (€13,580/yr) | S5 (2026), S11 (2027) |
| Ordinary Floor (`1.0 × IAS`) | €537.13 | €537.13 | €555.39 | S1 Art. 29, S4, S10 |
| Enhanced Floor (`1.15 × IAS`, RR ≥ RMMG) | €617.70 | €617.70 | €638.70 | S1 Art. 29, S4, S10 |
| Upper Ceiling (`2.5 × IAS`) | €1,342.83 | €1,342.83 | €1,388.48 | S1 Art. 29, S4, S10 |
| Normal Retirement Age (Art. 18(3)) | 66y 9m (801m) | 66y 9m (801m) | 66y 11m (803m) | S6 (2026), S12 (2027) |
| DL 166/2026 (PSU transition) | Not yet in force | **In force** | **In force** | S8 Arts. 49 & 63 |

- **Qualifying period (S1 Art. 22.º)**: `≥ 360` salaried days with Social Security contributions in the 24 months immediately preceding unemployment.
- **After 180 days**: `0%` reduction — the former 10% cut after 180 days was revoked by Art. 122.º of Lei n.º 114/2017 effective `2018-01-01`.
- **Duration Table (S1 Art. 37.º, S2, unchanged by S8)**: Age at unemployment × months with registered earnings since last award, in days:

| Age | <15 months | ≥15 and <24 months | ≥24 months | Additional days per full 5-year block in last 20 years |
|---|---:|---:|---:|---:|
| under 30 | 150 | 210 | 330 | 30 |
| 30–39 | 180 | 330 | 420 | 30 |
| 40–49 | 210 | 360 | 540 | 45 |
| 50+ | 270 | 480 | 540 | 60 |

### 3.2 Formula, Calculation Order & Statutory Rounding

1. **Reference Remuneration (S1 Art. 28.º, S7)**:
   - Sum recorded gross earnings `R` for the first 12 of the last 14 calendar months preceding unemployment (including holiday and Christmas bonuses due for that period).
   - Art. 28.º defines daily reference as `R / 360` on a 30-day month basis, which is algebraically identical to monthly reference `RR_monthly = R / 12`. Consistent with S7 p. 37 worked examples (e.g., €4,200/12 = €350.00; €11,060/12 = €921.67), the engine computes exact monthly reference `RR_monthly = round_HALF_UP(R_cents / 12)` in BigInt cents, and daily reference `RR_daily = round_HALF_UP(R_cents / 360)`. (Note: S7's separate €14,000 illustrative text rounds `R/360` to €38.89 before `× 30 × 65%`, producing a €0.02 illustrative difference; using unrounded algebraic `R / 12` matches the statutory text and S7's p. 37 floor/cap examples.)
2. **Net Reference & Statutory Limits (S1 Art. 29.º, S4–S7, S10–S11)**:
   - `RR_net = round_HALF_UP(RR_monthly × (100 - 11 - irsRatePct) / 100)` (Art. 29.º n.º 4: 11% employee TSU + prior IRS withholding).
   - `cap75Net = round_HALF_UP(RR_net × 75 / 100)`.
   - `effectiveCap = min(2.5 × IAS, cap75Net)`.
   - `statutoryFloor = (RR_monthly >= RMMG) ? 1.15 × IAS : 1.0 × IAS`.
   - `effectiveFloor = min(statutoryFloor, RR_net)` (benefit never exceeds 100% of `RR_net`).
3. **Base Benefit, +10% Family Majoração & Cap/Floor Precedence (S1 Arts. 28.º, 28.º-A & 29.º, S3, S7)**:
   - `base65 = round_HALF_UP(RR_monthly × 65 / 100)`.
   - When Art. 28.º-A family majoração (+10%) applies (requires formal application and proof: single parent with dependent children, or couple with dependent children where both are unemployed — both receiving benefit, or non-receiving partner registered at IEFP, updated by S8 Art. 49 for PSU transition from `2026-12-31`), `rawSelected = round_HALF_UP(base65 × 110 / 100)`; otherwise `rawSelected = base65`.
   - **Cap & Floor Order (Art. 28.º-A & Art. 29.º, S7 p. 37)**: The +10% majoração is **subject to the Art. 29.º statutory caps** (`min(2.5 × IAS, 75% × RR_net)`), and the statutory floor takes precedence over the 75% net cap:
     `monthlyBenefit = max(min(rawSelected, effectiveCap), effectiveFloor)` (when eligible; `0` when ineligible).
   - Daily benefit = `round_HALF_UP(monthlyBenefit / 30)`. Total estimated payout = `round_HALF_UP(monthlyBenefit × totalDurationDays / 30)`.
   - **Taxation**: Completely exempt from IRS and Social Security contributions (TSU).

### 3.3 Eligibility, Exceptions & Exclusions

- **Mandatory Eligibility Gates**:
  1. `daysWorked24m >= 360` (S1 Art. 22.º).
  2. Involuntary unemployment and active IEFP registration (S1 Arts. 9.º & 18.º).
  3. **Old-Age Pension Exclusion (S1 Art. 18.º n.º 3, S6, S9, S12)**: Claimants who have reached the legal normal retirement age (`66y 9m` = 801 months in 2026; `66y 11m` = 803 months in 2027) **AND** fulfil the 15-year pension qualifying period (*prazo de garantia* of 15 calendar years with registered earnings under DL 187/2007 Arts. 12.º & 19.º, satisfied either when `contribYearsLast20 >= 15` or via explicit lifetime confirmation `hasPensionQualifying15y = true`) are **excluded** from Subsídio de Desemprego (`eligible = false`, €0.00 benefit, 0 days). Claimants at or above normal retirement age who do **not** meet the 15-year pension qualifying period remain eligible.
- **DL 166/2026 Boundary (`2026-12-30` vs `2026-12-31`)**: Effective `2026-12-31` (S8 Art. 63.º), the non-contributory *subsídio social de desemprego* is extinguished and integrated into the *Prestação Social Única (PSU)*; contributory *Subsídio de Desemprego* continues under DL 220/2006 with updated Art. 28.º-A(5) and Art. 37 wording (ordinary duration table unchanged). Ineligible claimants with <360 days on or after `2026-12-31` are directed to evaluate the PSU rather than the extinguished *subsídio social de desemprego*.

---

## 4. Independent Ground-Truth Spot Checks（獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text:

1. **Case 1 (2027 Upper Cap 2.5 IAS & Career Bonus — `2027-01-15`)**: age 50y0m, 120 registered months, 10 qualifying years, R = €36,000, IRS 20% → RR €3,000, net RR €2,070, 75% net €1,552.50, 65% gross €1,950. Cap at 2027 2.5 IAS (`2.5 × €555.39 = €1,388.475 → €1,388.48`). Duration 540 + 2×60 = 660 days → **€1,388.48/month** (€46.28/day), total **€30,546.56**.
2. **Case 2 (2027 Enhanced Floor 1.15 IAS at RMMG €970 — `2027-01-15`)**: age 40y0m, 24 months, 0 prior blocks, R = €11,640 (`€970 × 12`), IRS 0% → RR €970.00 (≥ 2027 RMMG €970 → floor 1.15 IAS = `€638.70`), net RR €863.30, 65% = €630.50, 75% net = €647.48 → raised to floor **€638.70/month** (€21.29/day), 540 days, total **€11,496.60**.
3. **Case 3 (2027 SMN €970 × 14 — `2027-01-15`)**: age 27y0m, 450 days/24m, 18 months, 5y/20y, R = €13,580, IRS 0% → RR €1,131.67, net RR €1,007.19, 75% net €755.39, 65% = €735.59 (unconstrained between €638.70 and €755.39). Duration 210 + 30 = 240 days → **€735.59/month** (€24.52/day), total **€5,884.72**.
4. **Case 4 (Old-Age Pension Exclusion — Art. 18(3) 66y9m in 2026 vs 66y11m in 2027)**:
   - `2026-01-15`, age 67y0m (804m ≥ 801m), 20 qualifying years, 720d/24m, R = €18,000, IRS 10% → **EXCLUDED (€0.00/month, 0 days, €0.00 total)**.
   - `2026-01-15`, age 66y8m (800m < 801m), 20 qualifying years → **ELIGIBLE (€888.75/month, 780 days, €23,107.50)**.
   - `2027-01-15`, age 66y10m (802m < 803m), 20 qualifying years → **ELIGIBLE**; age 66y11m (803m ≥ 803m), 20 qualifying years → **EXCLUDED (€0.00)**.
   - `2027-01-15`, age 67y0m, 10 qualifying years (`hasPensionQualifying15y = false`) → **ELIGIBLE** (15-year pension qualifying period not met).
5. **Case 5 (2026 Historical Preservation & DL 166/2026 Transition Boundary)**:
   - `2026-12-30` (`pt-subsidio-desemprego-2026`), R = €35,000, IRS 20%, age 42y0m, 48m, 15y → 2026 2.5 IAS cap **€1,342.83/month**, 675 days, `dl166Active = false`.
   - `2026-12-31` (`pt-subsidio-desemprego-2026-dl166`), same inputs → **€1,342.83/month**, 675 days, `dl166Active = true`.
   - `2027-01-01` (`pt-subsidio-desemprego-2027`), same inputs → 2027 2.5 IAS cap **€1,388.48/month**, 675 days, `dl166Active = true`.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | 2026 benefit schedules | `verified-enacted-in-force` | S1–S7 | Recorded official 2026 rates for independent review. |
| `2026-12-30` | Pension-qualified 67-year-old treated as eligible | `implementation-bug` | S1 Art. 18(3), S6, S9 | Logged false €23,107.50 projection for remediation. |
| `2027-01-01` | 2027 IAS (€555.39), RMMG (€970.00), normal retirement age (66y11m) & DL 166/2026 (`2026-12-31`) in force | `verified-enacted-in-force` | S8, S10, S11, S12 | Added 3-period ruleSets (`2026`, `2026-12-31` DL 166/2026, `2027`), promoted `pt-subsidio-desemprego-2027` as active default, preserved 2026 historical periods. |
| `2027-01-01` | Fix Art. 18(3) old-age pension exclusion (`66y9m` 2026 / `66y11m` 2027 + 15y qualifying period) & document Art. 28/28-A/29 rounding/cap order | `implementation-bug` | S1 Arts. 18(3), 28, 28-A, 29; S6; S7; S9; S12 | Implemented `ageMonths` + `hasPensionQualifying15y` (auto-satisfied when `contribYearsLast20 >= 15`) exclusion gate; promoted `LAW-SPEC.md` to `R0-VERIFIED`. |
