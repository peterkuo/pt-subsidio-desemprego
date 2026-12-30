# LAW-SPEC — `pt-subsidio-desemprego` (`Portugal` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `pt-subsidio-desemprego`
- **Primary Model / Region**: `M06` · `PT` (`timeZone`: `Europe/Lisbon`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
- **R0 Status**: `DRAFT`（獨立雙核通過後改為 `R0-VERIFIED` · Checked At: `2026-12-30`）
- **Rule pin**: PT.SD.2026.v1 / entitlement (§3.1), payment (§3.2), exclusions (§3.3). Require matching LAW_META, service, dates and primary evidence before use. Offline parameter snapshot SHA-256 (UTF-8, no newline) `6bb8db63b845ecc84af3ae9c6dd2aad7d97ee3d097b8b211ac0c3d36997e889d` over `PT.SD.2026.v1|IAS=537.13|RMMG=920|days=360/24|RR=12/14|rate=65|net=75|floor=537.13,617.70|max=1342.83|family=10|age=30,40,50|months=15,24|term=150,210,330/180,330,420/210,360,540/270,480,540|extra=30,30,45,60`.
- **Review**: Mainland Portugal, contributory unemployment benefit for employees. Exclude severance, partial and social unemployment benefits, autonomous-region minimum wages, independent work and legacy awards. 2026 claim parameters only. Future amendment isolated below.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Diário da República, DL 220/2006 consolidated, arts. 18, 22, 28, 28-A, 29, 37 and 72 | `2026-01-01` – `2026-12-31` | `in-force` | `https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2006-34533075` |
| S2 | DL 64/2012 art. 3, amendment to art. 37, duration table | `2026-01-01` – `2026-12-31` | `in-force` | `https://diariodarepublica.pt/dr/detalhe/decreto-lei/64-2012-553468` |
| S3 | DL 119/2021, insertion of art. 28-A, family enhancement | `2026-01-01` – `2026-12-31` | `in-force` | `https://diariodarepublica.pt/dr/detalhe/decreto-lei/119-2021-175983734` |
| S4 | Portaria 480-A/2025/1, 2026 social support index | `2026-01-01` – `2026-12-31` | `in-force` | `https://diariodarepublica.pt/dr/detalhe/portaria/480-a-2025-993056222` |
| S5 | DL 139/2025, national guaranteed monthly minimum | `2026-01-01` – `2026-12-31` | `in-force` | `https://files.diariodarepublica.pt/1s/2025/12/24900/0001400016.pdf` |
| S6 | Portaria 358/2024/1, normal retirement age in 2026 | `2026-01-01` – `2026-12-31` | `in-force` | `https://files.diariodarepublica.pt/1s/2024/12/25200/0011600117.pdf` |
| S7 | Instituto da Segurança Social, Guia Prático 6001, sections on amount, duration, application and examples pp. 37–39 | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.seg-social.pt/storage1/files/6001-SubsidioDesemprego-v-4-79-UcEnACuN-5ZRc2A3iw7Vag.pdf` |
| S8 | DL 166/2026 arts. 49 and 63, enacted transition only | `2026-12-31` – | `enacted-future` | `https://diariodarepublica.pt/dr/detalhe/decreto-lei/166-2026-1156670556` |
| S9 | DL 187/2007 arts. 12 and 19, pension qualifying period | `2026-01-01` – `2026-12-31` | `in-force` | `https://diariodarepublica.pt/dr/detalhe/decreto-lei/187-2007-520669` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

S1–S7. At least 360 recorded employee workdays within the 24 months immediately preceding unemployment. Standard filing deadline 90 consecutive days. The 2026 IAS is €537.13. Mainland minimum monthly remuneration (RMMG) €920.00. Monthly ordinary floor 1 IAS, enhanced floor 1.15 IAS = €617.70 when the remuneration test is met, ceiling 2.5 IAS = €1,342.83.

Duration (S1 art. 37, S2). Age at unemployment, months with registered earnings, result in days.

| Age | <15 months | ≥15 and <24 months | ≥24 months | Additional days per full five qualifying years in the preceding 20 |
|---|---:|---:|---:|---:|
| under 30 | 150 | 210 | 330 | 30 |
| 30–39 | 180 | 330 | 420 | 30 |
| 40–49 | 210 | 360 | 540 | 45 |
| 50+ | 270 | 480 | 540 | 60 |

Count qualifying periods since the last award ended, subject to art. 37(4)–(5) for returning to work in the first six months and unused increments. At most four complete five-year blocks fit in 20 years. Do not equate months in the duration test or career history with the distinct 360-day test.

### 3.2 Formula, Calculation Order & Statutory Rounding

1. **Reference remuneration** (S1 art. 28, S7). For unemployment in month M, sum recorded gross earnings R for M−14 through M−3, including holiday and Christmas payments due for that period. January 2026 selects November 2024 to October 2025. Daily reference R/360, monthly RR = 30 × daily reference. Standard gross award 65% of daily reference for 30 days/month. For a stable salary with exactly two equal qualifying extras, R = salary × 14. Use the actual record otherwise.
2. **Net reference and limits** (S1 art. 29, S4–S7). Net RR = gross RR less the claimant's applicable contribution (ordinarily 11%) and applicable IRS withholding. In the ordinary case cap at 75% of net RR and 2.5 IAS. Protect the IAS minimum and never exceed net RR. When net RR < IAS the amount is net RR. Where the qualifying remuneration reaches RMMG, apply the 1.15 IAS floor. S7 example 4 uses monthly RR for that comparison and gives the enhanced floor precedence over the 75% result. The limits concern reference wages, not deductions taken again from the final benefit.
3. **Enhancement and duration** (S1 arts. 28-A and 37, S2–S3). A documented qualifying family can request a 10% increase to the daily benefit. Require dependent children and single-parent status or a qualifying unemployed spouse/partner in the same household. Both partners may qualify if both hold the designated unemployment/cessation benefits. A registered unemployed partner without benefit may qualify the other claimant. Do not assume automatic entitlement. Add the applicable duration increments, then account for any legally chargeable filing delay.
4. **Precision**. S7 gives amounts to cents, including 2.5 × €537.13 = €1,342.825 → €1,342.83. Art. 28 fixes a daily basis but does not specify every intermediate rounding in the cited text. Use exact arithmetic until a documented rounding step. Checks below use exact daily references and avoid disputed enhancement ordering.
- **Statutory Rules vs Local Conventions / Product Assumptions**: Decimal half-up for displayed cent estimates is an example-based convention. The chosen IRS rates below are stipulated input scenarios. S7 examples explicitly use older tax assumptions and cannot establish an individual's 2026 tax rate.

### 3.3 Eligibility, Exceptions & Exclusions

- Residence in Portugal, authority to work where required, involuntary unemployment, ability and availability for work, and employment-centre registration before filing are required. Verify any mutually agreed termination under the statutory exceptions. Under art. 18(3) eligibility is excluded at legal retirement age if the pension qualifying period is fulfilled. Ordinary 2026 age is 66 years and 9 months (S6). S9 requires 15 qualifying calendar years, consecutive or otherwise, with the contribution-density rules of art. 12.
- S1 art. 72 and S7: file within 90 consecutive days from unemployment. A later claim during the legal award period loses the days of delay, subject to statutory suspensions. Check legacy protection for an earlier entitlement at 31 March 2012 and first unemployment since 1 April 2012, and special limits for former invalidity pensioners.
- S8 was enacted in August but has effect on 31 December 2026. It updates art. 28-A(5) for a partner transitioning to prestação social única and revises art. 37 wording while retaining the ordinary age/day table. Do not apply the new transition to earlier events.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

Assume ordinary insured work, timely registration and filing, no enhancement, no prior entitlement, qualifying records unless specified. Amounts per 30-day month, 11% contributions.

1. **Case 1 (Net ceiling and 15-month boundary)**: age 30, 15 registered months, R = €18,000, IRS 10% → €50/day × 30 = €1,500. Gross €975, net RR €1,185, 75% net €888.75 → 330 days at **€888.75/month**.
2. **Case 2 (Qualifying days)**: 359 recorded days in the previous 24 months and no equivalent credits → 359 < 360 → **€0.00**.
3. **Case 3 (Low part-time pay)**: age 29, 14 registered months, R = €4,320, IRS zero → €12/day, RR €360, net €320.40 < €537.13. Limit to net RR → 150 days at **€320.40/month**.
4. **Case 4 (Enhanced minimum)**: age 40, 24 months, qualifying pay, R = €11,160, IRS zero → €31/day, RR €930, 65% = €604.50, 75% net = €620.775. Apply 1.15 IAS → 540 days at **€617.70/month**.
5. **Case 5 (Upper cap and career)**: age 50, 120 registered months including 10 qualifying years, R = €36,000, IRS 20% → €100/day, RR €3,000, gross €1,950, 75% net €1,552.50. Cap at 2.5 IAS, 540 + 2 × 60 = 660 days at **€1,342.83/month**.

---

## 5. Uncertainties & Open Questions

- Confirm exact intermediate cent rounding and order where the art. 28-A family increase intersects an art. 29 limit. S7 illustrates a rounded daily reference in the €14,000 example and monthly averaging in other examples. The art. 37 statutory inequalities govern month 15 despite an inclusive-looking heading in the guide.

- **MISMATCH — old-age exclusion**. A 67-year-old at unemployment on 15 January 2026 with 20 fully credited years, 240 registered months since any previous award and 720 days in the preceding two years meets the ordinary pension age and qualifying period. S1 art. 18(3), S6 and S9 exclude unemployment entitlement. For R €18,000 and IRS 10% the product returns eligible, 780 days at €888.75, projecting €23,107.50 instead of zero. Age in years alone cannot resolve the 66-year and nine-month boundary or the pension record.
- **Precision pending**. For R €14,000 and no IRS adjustment, S7's worked daily-reference example uses €38.89 × 30 × 65% = €758.36 rounded. The product uses €1,166.67 × 65% = €758.34. Since other examples use monthly averaging, a €0.02 discrepancy with that example is recorded without prescribing a universal rounding fix.
- **Reconciliation**. All five cases agreed. Tested the table at ages 29/30/40/50 and 14/15/23/24 registered months. The 360-day and involuntary-registration checks, both 2026 date endpoints, 30 December and adjacent-year rejection agreed. Metadata covers the 2026 review period. The supplied IRS percentage and career credits require external verification.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | 2026 benefit schedules | `verified-enacted-in-force` | S1–S7 | Recorded official rates for independent review. |
| `2026-12-30` | Pension-qualified 67-year-old treated as eligible | `implementation-bug` | S1 art. 18(3), S6, S9 | Recorded false €23,107.50 projection. No code changes. |
| `2026-12-30` | Daily versus monthly reference precision | `insufficient-evidence` | S1 art. 28 and S7 | Hold the €0.02 difference for confirmation. |
| `2026-12-30` | Partner benefit transition | `enacted-future-scheduled` | S8 arts. 49, 63 | Apply from 31 December 2026 only. Ordinary duration brackets unchanged. |
