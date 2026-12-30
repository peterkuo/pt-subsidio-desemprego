'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "pt-subsidio-desemprego",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "PT",
    "jurisdiction": "PT-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Segurança Social (ISS, I.P.) — Decreto-Lei n.º 220/2006 (redação atual), Portaria n.º 480-A/2025/1 (IAS 2026) & Decreto-Lei n.º 139/2025 (RMMG 2026)",
    "officialUrl": "https://www.seg-social.pt/subsidio-de-desemprego",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Lisbon",
    "sources": [
      "Portaria n.º 480-A/2025/1, de 30 de dezembro (Diário da República): fixa o Indexante dos Apoios Sociais (IAS) para 2026 em 537,13 €, com efeitos a 1 de janeiro de 2026 (limite mínimo geral 1,0 IAS = 537,13 €/mês; limite mínimo majorado 1,15 IAS = 617,70 €/mês; limite máximo 2,5 IAS = 1.342,83 €/mês).",
      "Decreto-Lei n.º 139/2025, de 29 de dezembro: fixa a Retribuição Mínima Mensal Garantida (RMMG / Salário Mínimo Nacional) em Portugal Continental para 2026 em 920,00 €/mês (pago 14 vezes/ano; Açores 966,00 €, Madeira 980,00 €).",
      "Decreto-Lei n.º 220/2006, de 3 de novembro (regime jurídico de proteção no desemprego): Art. 22.º (prazo de garantia de >= 360 dias de trabalho por conta de outrem com registo de remunerações nos 24 meses anteriores), Art. 28.º e Art. 28.º-A (DL 119/2021: 65% da remuneração de referência R/360 nos primeiros 12 dos últimos 14 meses; majoração de +10% mediante requerimento e prova para casal ambos desempregados com filhos/equiparados a cargo — estando o outro cônjuge a receber subsídio ou inscrito no IEFP sem prestação — ou família monoparental com dependentes; redução de 10% após 180 dias revogada pela Lei n.º 114/2017 desde 01/01/2018), Art. 29.º (teto de 2,5 IAS e 75% da remuneração líquida de referência; Art. 29.º n.º 4 dedução de 11% TSU + retenção IRS; piso de 1,0 IAS ou 1,15 IAS quando remuneração >= RMMG prevalece sobre o limite de 75% líquido, limitado a 100% da remuneração líquida), Art. 37.º (tabela de duração em dias por idade x meses de descontos + acréscimo de +30/+45/+60 dias por cada 5 anos nos últimos 20 anos; Art. 37.º n.º 3–5 regras de contagem/reaproveitamento e reinício após concessão anterior).",
      "Segurança Social (seg-social.pt) & Autoridade Tributária: o Subsídio de Desemprego está totalmente isento de IRS e de contribuições para a Segurança Social (TSU), pelo que o valor mensal apurado corresponde ao montante líquido recebido."
    ],
    "exclusions": [
      "Simulação informativa local do Subsídio de Desemprego (Portugal Continental, 2026) — não substitui o apuramento oficial da Segurança Social Direta nem a verificação de registo de remunerações.",
      "Não abrange Subsídio Social de Desemprego (inicial ou subsequente), Subsídio de Desemprego Parcial, trabalhadores independentes (Subsídio por Cessação de Atividade), normas transitórias pré-abril 2012, nem acréscimos regionais da RMMG dos Açores/Madeira."
    ],
    "assumptions": [
      "Toda a aritmética EUR decorre 100% em cêntimos inteiros exatos (BigInt, arredondamento HALF_UP, zero vírgula flutuante). A remuneração de referência mensal é R_total_12m / 12 (diária = R_total_12m / 360) e o montante diário da prestação é mensal / 30.",
      "A remuneração líquida de referência (Art. 29.º n.º 4) deduz a TSU legal de 11% e a taxa efetiva de retenção na fonte de IRS indicada pelo utilizador (0%–50%). Conforme o Art. 29.º do DL 220/2006 e o Guia Prático da Segurança Social 2026 (p. 37), aplica-se max(min(base, min(2,5 IAS, 75% R_líquida)), min(piso_IAS, 100% R_líquida)): o piso legal (1,0 ou 1,15 IAS) prevalece sobre o teto de 75% líquido e nunca excede 100% da R_líquida."
    ]
  },
  "ruleSets": [
    {
      "id": "pt-subsidio-desemprego-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "pt2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "total12mGrossEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "18200.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "irsRatePct",
      "type": "integer",
      "min": "0",
      "max": "50",
      "default": "12",
      "privacy": "private",
      "required": true
    },
    {
      "id": "ageYears",
      "type": "integer",
      "min": "16",
      "max": "75",
      "default": "35",
      "privacy": "private",
      "required": true
    },
    {
      "id": "daysWorked24m",
      "type": "integer",
      "min": "0",
      "max": "730",
      "default": "720",
      "privacy": "private",
      "required": true
    },
    {
      "id": "contribMonthsSinceLast",
      "type": "integer",
      "min": "0",
      "max": "600",
      "default": "36",
      "privacy": "private",
      "required": true
    },
    {
      "id": "contribYearsLast20",
      "type": "integer",
      "min": "0",
      "max": "20",
      "default": "10",
      "privacy": "private",
      "required": true
    },
    {
      "id": "majoracao10",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "involuntaryIefp",
      "type": "boolean",
      "default": true,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "sal-medio-2026",
      "kind": "synthetic",
      "values": {
        "total12mGrossEur": "18200.00",
        "irsRatePct": "12",
        "ageYears": "35",
        "daysWorked24m": "720",
        "contribMonthsSinceLast": "36",
        "contribYearsLast20": "10",
        "majoracao10": false,
        "involuntaryIefp": true
      }
    },
    {
      "id": "teto-25-ias",
      "kind": "official",
      "values": {
        "total12mGrossEur": "35000.00",
        "irsRatePct": "20",
        "ageYears": "42",
        "daysWorked24m": "720",
        "contribMonthsSinceLast": "48",
        "contribYearsLast20": "15",
        "majoracao10": false,
        "involuntaryIefp": true
      }
    },
    {
      "id": "smn-920-14m",
      "kind": "official",
      "values": {
        "total12mGrossEur": "12880.00",
        "irsRatePct": "0",
        "ageYears": "27",
        "daysWorked24m": "450",
        "contribMonthsSinceLast": "18",
        "contribYearsLast20": "5",
        "majoracao10": false,
        "involuntaryIefp": true
      }
    },
    {
      "id": "majoracao-monoparental",
      "kind": "synthetic",
      "values": {
        "total12mGrossEur": "16800.00",
        "irsRatePct": "0",
        "ageYears": "52",
        "daysWorked24m": "720",
        "contribMonthsSinceLast": "60",
        "contribYearsLast20": "20",
        "majoracao10": true,
        "involuntaryIefp": true
      }
    }
  ],
  "params": {
    "pt2026": {
      "maxTotal12mGrossCents": "100000000",
      "maxIrsRatePct": "50",
      "minInputAge": "16",
      "maxInputAge": "75",
      "maxDaysWorked24m": "730",
      "maxContribMonths": "600",
      "maxContribYearsLast20": "20",
      "minQualifyingDays24m": "360",
      "iasCents": "53713",
      "rmmgCents": "92000",
      "floor100IasCents": "53713",
      "floor115IasCents": "61770",
      "cap250IasCents": "134283",
      "tsuRatePct": "11",
      "baseRatePct": "65",
      "netCapPct": "75",
      "majoracaoMultiplierPct": "110"
    }
  },
  "nodes": [
    {
      "id": "checkedTotal12mGrossCents",
      "op": "round.clamp",
      "args": [
        "$in.total12mGrossEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxTotal12mGrossCents",
      "errorField": "total12mGrossEur"
    },
    {
      "id": "checkedIrsRatePct",
      "op": "round.clamp",
      "args": [
        "$in.irsRatePct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxIrsRatePct",
      "errorField": "irsRatePct"
    },
    {
      "id": "checkedAgeYears",
      "op": "round.clamp",
      "args": [
        "$in.ageYears"
      ],
      "hardMin": "$p.minInputAge",
      "hardMax": "$p.maxInputAge",
      "errorField": "ageYears"
    },
    {
      "id": "checkedDaysWorked24m",
      "op": "round.clamp",
      "args": [
        "$in.daysWorked24m"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxDaysWorked24m",
      "errorField": "daysWorked24m"
    },
    {
      "id": "checkedContribMonths",
      "op": "round.clamp",
      "args": [
        "$in.contribMonthsSinceLast"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxContribMonths",
      "errorField": "contribMonthsSinceLast"
    },
    {
      "id": "checkedContribYearsLast20",
      "op": "round.clamp",
      "args": [
        "$in.contribYearsLast20"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxContribYearsLast20",
      "errorField": "contribYearsLast20"
    },
    {
      "id": "daysEligible",
      "op": "logic.gte",
      "args": [
        "$n.checkedDaysWorked24m",
        "$p.minQualifyingDays24m"
      ]
    },
    {
      "id": "eligible",
      "op": "logic.and",
      "args": [
        "$n.daysEligible",
        "$in.involuntaryIefp"
      ]
    },
    {
      "id": "refMonthlyGrossCents",
      "op": "math.divRound",
      "args": [
        "$n.checkedTotal12mGrossCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "refDailyGrossCents",
      "op": "math.divRound",
      "args": [
        "$n.checkedTotal12mGrossCents",
        {
          "int": "360"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalDeductionPct",
      "op": "math.add",
      "args": [
        "$p.tsuRatePct",
        "$n.checkedIrsRatePct"
      ]
    },
    {
      "id": "netSharePct",
      "op": "math.sub",
      "args": [
        {
          "int": "100"
        },
        "$n.totalDeductionPct"
      ]
    },
    {
      "id": "refNetNum",
      "op": "math.mul",
      "args": [
        "$n.refMonthlyGrossCents",
        "$n.netSharePct"
      ]
    },
    {
      "id": "refMonthlyNetCents",
      "op": "math.divRound",
      "args": [
        "$n.refNetNum",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "qualifiesFloor115",
      "op": "logic.gte",
      "args": [
        "$n.refMonthlyGrossCents",
        "$p.rmmgCents"
      ]
    },
    {
      "id": "statutoryFloorRaw",
      "op": "logic.if",
      "args": [
        "$n.qualifiesFloor115",
        "$p.floor115IasCents",
        "$p.floor100IasCents"
      ]
    },
    {
      "id": "statutoryFloorCents",
      "op": "math.add",
      "args": [
        "$n.statutoryFloorRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "effectiveFloorCents",
      "op": "math.min",
      "args": [
        "$n.statutoryFloorCents",
        "$n.refMonthlyNetCents"
      ]
    },
    {
      "id": "cap75NetNum",
      "op": "math.mul",
      "args": [
        "$n.refMonthlyNetCents",
        "$p.netCapPct"
      ]
    },
    {
      "id": "cap75NetCents",
      "op": "math.divRound",
      "args": [
        "$n.cap75NetNum",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveCapCents",
      "op": "math.min",
      "args": [
        "$p.cap250IasCents",
        "$n.cap75NetCents"
      ]
    },
    {
      "id": "base65Num",
      "op": "math.mul",
      "args": [
        "$n.refMonthlyGrossCents",
        "$p.baseRatePct"
      ]
    },
    {
      "id": "base65MonthlyCents",
      "op": "math.divRound",
      "args": [
        "$n.base65Num",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "baseNoMajCapped",
      "op": "math.min",
      "args": [
        "$n.base65MonthlyCents",
        "$n.effectiveCapCents"
      ]
    },
    {
      "id": "noMajoracaoMonthlyCents",
      "op": "math.max",
      "args": [
        "$n.baseNoMajCapped",
        "$n.effectiveFloorCents"
      ]
    },
    {
      "id": "majNum",
      "op": "math.mul",
      "args": [
        "$n.base65MonthlyCents",
        "$p.majoracaoMultiplierPct"
      ]
    },
    {
      "id": "baseWithMajCents",
      "op": "math.divRound",
      "args": [
        "$n.majNum",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawSelectedMonthlyCents",
      "op": "logic.if",
      "args": [
        "$in.majoracao10",
        "$n.baseWithMajCents",
        "$n.base65MonthlyCents"
      ]
    },
    {
      "id": "preFloorMonthlyCents",
      "op": "math.min",
      "args": [
        "$n.rawSelectedMonthlyCents",
        "$n.effectiveCapCents"
      ]
    },
    {
      "id": "cappedMonthlyCents",
      "op": "math.max",
      "args": [
        "$n.preFloorMonthlyCents",
        "$n.effectiveFloorCents"
      ]
    },
    {
      "id": "monthlyBenefitCents",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.cappedMonthlyCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "dailyBenefitCents",
      "op": "math.divRound",
      "args": [
        "$n.monthlyBenefitCents",
        {
          "int": "30"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "days1To180MonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.monthlyBenefitCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "days181PlusMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.monthlyBenefitCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "majGainRaw",
      "op": "math.sub",
      "args": [
        "$n.cappedMonthlyCents",
        "$n.noMajoracaoMonthlyCents"
      ]
    },
    {
      "id": "majoracaoGainMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.majGainRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "atFloorRaw",
      "op": "logic.lt",
      "args": [
        "$n.preFloorMonthlyCents",
        "$n.effectiveFloorCents"
      ]
    },
    {
      "id": "atFloor",
      "op": "logic.and",
      "args": [
        "$n.eligible",
        "$n.atFloorRaw"
      ]
    },
    {
      "id": "notAtFloor",
      "op": "logic.not",
      "args": [
        "$n.atFloorRaw"
      ]
    },
    {
      "id": "hitIasCapCond",
      "op": "logic.gte",
      "args": [
        "$n.rawSelectedMonthlyCents",
        "$p.cap250IasCents"
      ]
    },
    {
      "id": "iasCapTighterOrEq",
      "op": "logic.lte",
      "args": [
        "$p.cap250IasCents",
        "$n.cap75NetCents"
      ]
    },
    {
      "id": "atCap250IasCand",
      "op": "logic.and",
      "args": [
        "$n.hitIasCapCond",
        "$n.iasCapTighterOrEq"
      ]
    },
    {
      "id": "atCap250IasRaw",
      "op": "logic.and",
      "args": [
        "$n.atCap250IasCand",
        "$n.notAtFloor"
      ]
    },
    {
      "id": "atCap250Ias",
      "op": "logic.and",
      "args": [
        "$n.eligible",
        "$n.atCap250IasRaw"
      ]
    },
    {
      "id": "hitNetCapCond",
      "op": "logic.gt",
      "args": [
        "$n.rawSelectedMonthlyCents",
        "$n.cap75NetCents"
      ]
    },
    {
      "id": "netCapTighter",
      "op": "logic.lt",
      "args": [
        "$n.cap75NetCents",
        "$p.cap250IasCents"
      ]
    },
    {
      "id": "atCap75NetCand",
      "op": "logic.and",
      "args": [
        "$n.hitNetCapCond",
        "$n.netCapTighter"
      ]
    },
    {
      "id": "atCap75NetRaw",
      "op": "logic.and",
      "args": [
        "$n.atCap75NetCand",
        "$n.notAtFloor"
      ]
    },
    {
      "id": "atCap75Net",
      "op": "logic.and",
      "args": [
        "$n.eligible",
        "$n.atCap75NetRaw"
      ]
    },
    {
      "id": "ageLt30",
      "op": "logic.lt",
      "args": [
        "$n.checkedAgeYears",
        {
          "int": "30"
        }
      ]
    },
    {
      "id": "ageLt40",
      "op": "logic.lt",
      "args": [
        "$n.checkedAgeYears",
        {
          "int": "40"
        }
      ]
    },
    {
      "id": "ageLt50",
      "op": "logic.lt",
      "args": [
        "$n.checkedAgeYears",
        {
          "int": "50"
        }
      ]
    },
    {
      "id": "monthsLt15",
      "op": "logic.lt",
      "args": [
        "$n.checkedContribMonths",
        {
          "int": "15"
        }
      ]
    },
    {
      "id": "monthsLt24",
      "op": "logic.lt",
      "args": [
        "$n.checkedContribMonths",
        {
          "int": "24"
        }
      ]
    },
    {
      "id": "baseDaysU30Mid",
      "op": "logic.if",
      "args": [
        "$n.monthsLt24",
        {
          "int": "210"
        },
        {
          "int": "330"
        }
      ]
    },
    {
      "id": "baseDaysU30",
      "op": "logic.if",
      "args": [
        "$n.monthsLt15",
        {
          "int": "150"
        },
        "$n.baseDaysU30Mid"
      ]
    },
    {
      "id": "baseDays30sMid",
      "op": "logic.if",
      "args": [
        "$n.monthsLt24",
        {
          "int": "330"
        },
        {
          "int": "420"
        }
      ]
    },
    {
      "id": "baseDays30s",
      "op": "logic.if",
      "args": [
        "$n.monthsLt15",
        {
          "int": "180"
        },
        "$n.baseDays30sMid"
      ]
    },
    {
      "id": "baseDays40sMid",
      "op": "logic.if",
      "args": [
        "$n.monthsLt24",
        {
          "int": "360"
        },
        {
          "int": "540"
        }
      ]
    },
    {
      "id": "baseDays40s",
      "op": "logic.if",
      "args": [
        "$n.monthsLt15",
        {
          "int": "210"
        },
        "$n.baseDays40sMid"
      ]
    },
    {
      "id": "baseDays50sMid",
      "op": "logic.if",
      "args": [
        "$n.monthsLt24",
        {
          "int": "480"
        },
        {
          "int": "540"
        }
      ]
    },
    {
      "id": "baseDays50s",
      "op": "logic.if",
      "args": [
        "$n.monthsLt15",
        {
          "int": "270"
        },
        "$n.baseDays50sMid"
      ]
    },
    {
      "id": "baseDays40Plus",
      "op": "logic.if",
      "args": [
        "$n.ageLt50",
        "$n.baseDays40s",
        "$n.baseDays50s"
      ]
    },
    {
      "id": "baseDays30Plus",
      "op": "logic.if",
      "args": [
        "$n.ageLt40",
        "$n.baseDays30s",
        "$n.baseDays40Plus"
      ]
    },
    {
      "id": "rawBaseDurationDays",
      "op": "logic.if",
      "args": [
        "$n.ageLt30",
        "$n.baseDaysU30",
        "$n.baseDays30Plus"
      ]
    },
    {
      "id": "fiveYearBlocks",
      "op": "math.divRound",
      "args": [
        "$n.checkedContribYearsLast20",
        {
          "int": "5"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "bonusPer5Y40Plus",
      "op": "logic.if",
      "args": [
        "$n.ageLt50",
        {
          "int": "45"
        },
        {
          "int": "60"
        }
      ]
    },
    {
      "id": "bonusPer5YDays",
      "op": "logic.if",
      "args": [
        "$n.ageLt40",
        {
          "int": "30"
        },
        "$n.bonusPer5Y40Plus"
      ]
    },
    {
      "id": "rawBonusDurationDays",
      "op": "math.mul",
      "args": [
        "$n.fiveYearBlocks",
        "$n.bonusPer5YDays"
      ]
    },
    {
      "id": "rawTotalDurationDays",
      "op": "math.add",
      "args": [
        "$n.rawBaseDurationDays",
        "$n.rawBonusDurationDays"
      ]
    },
    {
      "id": "baseDurationDays",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.rawBaseDurationDays",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bonusDurationDays",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.rawBonusDurationDays",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "totalDurationDays",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.rawTotalDurationDays",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "totalBenefitNum",
      "op": "math.mul",
      "args": [
        "$n.monthlyBenefitCents",
        "$n.totalDurationDays"
      ]
    },
    {
      "id": "totalBenefitCents",
      "op": "math.divRound",
      "args": [
        "$n.totalBenefitNum",
        {
          "int": "30"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasGrossPositive",
      "op": "logic.gt",
      "args": [
        "$n.refMonthlyGrossCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "grossDenomSafe",
      "op": "logic.if",
      "args": [
        "$n.hasGrossPositive",
        "$n.refMonthlyGrossCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "grossRepNum",
      "op": "math.mul",
      "args": [
        "$n.monthlyBenefitCents",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "grossRepDiv",
      "op": "math.divRound",
      "args": [
        "$n.grossRepNum",
        "$n.grossDenomSafe"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossReplacementBps",
      "op": "logic.if",
      "args": [
        "$n.hasGrossPositive",
        "$n.grossRepDiv",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasNetPositive",
      "op": "logic.gt",
      "args": [
        "$n.refMonthlyNetCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "netDenomSafe",
      "op": "logic.if",
      "args": [
        "$n.hasNetPositive",
        "$n.refMonthlyNetCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "netRepNum",
      "op": "math.mul",
      "args": [
        "$n.monthlyBenefitCents",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "netRepDiv",
      "op": "math.divRound",
      "args": [
        "$n.netRepNum",
        "$n.netDenomSafe"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "netReplacementBps",
      "op": "logic.if",
      "args": [
        "$n.hasNetPositive",
        "$n.netRepDiv",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "checkedTotal12mGrossCents",
      "ref": "$n.checkedTotal12mGrossCents",
      "type": "money"
    },
    {
      "id": "checkedIrsRatePct",
      "ref": "$n.checkedIrsRatePct",
      "type": "integer"
    },
    {
      "id": "checkedAgeYears",
      "ref": "$n.checkedAgeYears",
      "type": "integer"
    },
    {
      "id": "checkedDaysWorked24m",
      "ref": "$n.checkedDaysWorked24m",
      "type": "integer"
    },
    {
      "id": "checkedContribMonths",
      "ref": "$n.checkedContribMonths",
      "type": "integer"
    },
    {
      "id": "checkedContribYearsLast20",
      "ref": "$n.checkedContribYearsLast20",
      "type": "integer"
    },
    {
      "id": "daysEligible",
      "ref": "$n.daysEligible",
      "type": "boolean"
    },
    {
      "id": "eligible",
      "ref": "$n.eligible",
      "type": "boolean"
    },
    {
      "id": "refMonthlyGrossCents",
      "ref": "$n.refMonthlyGrossCents",
      "type": "money"
    },
    {
      "id": "refDailyGrossCents",
      "ref": "$n.refDailyGrossCents",
      "type": "money"
    },
    {
      "id": "refMonthlyNetCents",
      "ref": "$n.refMonthlyNetCents",
      "type": "money"
    },
    {
      "id": "qualifiesFloor115",
      "ref": "$n.qualifiesFloor115",
      "type": "boolean"
    },
    {
      "id": "statutoryFloorCents",
      "ref": "$n.statutoryFloorCents",
      "type": "money"
    },
    {
      "id": "effectiveFloorCents",
      "ref": "$n.effectiveFloorCents",
      "type": "money"
    },
    {
      "id": "cap75NetCents",
      "ref": "$n.cap75NetCents",
      "type": "money"
    },
    {
      "id": "effectiveCapCents",
      "ref": "$n.effectiveCapCents",
      "type": "money"
    },
    {
      "id": "base65MonthlyCents",
      "ref": "$n.base65MonthlyCents",
      "type": "money"
    },
    {
      "id": "noMajoracaoMonthlyCents",
      "ref": "$n.noMajoracaoMonthlyCents",
      "type": "money"
    },
    {
      "id": "monthlyBenefitCents",
      "ref": "$n.monthlyBenefitCents",
      "type": "money"
    },
    {
      "id": "dailyBenefitCents",
      "ref": "$n.dailyBenefitCents",
      "type": "money"
    },
    {
      "id": "days1To180MonthlyCents",
      "ref": "$n.days1To180MonthlyCents",
      "type": "money"
    },
    {
      "id": "days181PlusMonthlyCents",
      "ref": "$n.days181PlusMonthlyCents",
      "type": "money"
    },
    {
      "id": "majoracaoGainMonthlyCents",
      "ref": "$n.majoracaoGainMonthlyCents",
      "type": "money"
    },
    {
      "id": "atCap250Ias",
      "ref": "$n.atCap250Ias",
      "type": "boolean"
    },
    {
      "id": "atCap75Net",
      "ref": "$n.atCap75Net",
      "type": "boolean"
    },
    {
      "id": "atFloor",
      "ref": "$n.atFloor",
      "type": "boolean"
    },
    {
      "id": "fiveYearBlocks",
      "ref": "$n.fiveYearBlocks",
      "type": "integer"
    },
    {
      "id": "bonusPer5YDays",
      "ref": "$n.bonusPer5YDays",
      "type": "integer"
    },
    {
      "id": "baseDurationDays",
      "ref": "$n.baseDurationDays",
      "type": "integer"
    },
    {
      "id": "bonusDurationDays",
      "ref": "$n.bonusDurationDays",
      "type": "integer"
    },
    {
      "id": "totalDurationDays",
      "ref": "$n.totalDurationDays",
      "type": "integer"
    },
    {
      "id": "totalBenefitCents",
      "ref": "$n.totalBenefitCents",
      "type": "money"
    },
    {
      "id": "grossReplacementBps",
      "ref": "$n.grossReplacementBps",
      "type": "integer"
    },
    {
      "id": "netReplacementBps",
      "ref": "$n.netReplacementBps",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "monthlyBenefitCents",
          "dailyBenefitCents",
          "totalDurationDays",
          "totalBenefitCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "PT-SD-01-DEFAULT-SALARIO-MEDIO-18200",
      "PT-SD-02-TETO-25-IAS-35000",
      "PT-SD-03-SMN-920X14-12880",
      "PT-SD-04-MAJORACAO-MONOPARENTAL-16800",
      "PT-SD-05-CAP-75-NET-HIGH-IRS",
      "PT-SD-06-FLOOR-100-IAS-LOW-WAGE",
      "PT-SD-07-FLOOR-100-NET-CAP-VERY-LOW",
      "PT-SD-08-FLOOR-115-IAS-AT-RMMG-920",
      "PT-SD-09-FLOOR-115-IAS-UNCONSTRAINED",
      "PT-SD-10-ZERO-GROSS-EARNINGS",
      "PT-SD-11-INELIGIBLE-DAYS-359",
      "PT-SD-12-ELIGIBLE-DAYS-360-BOUNDARY",
      "PT-SD-13-INELIGIBLE-VOLUNTARY-QUIT",
      "PT-SD-14-AGE-29-LT15M-150D",
      "PT-SD-15-AGE-29-15TO23M-210D-BONUS30",
      "PT-SD-16-AGE-29-GE24M-330D",
      "PT-SD-17-AGE-30-LT15M-180D",
      "PT-SD-18-AGE-39-15TO23M-330D",
      "PT-SD-19-AGE-40-LT15M-210D-BONUS45",
      "PT-SD-20-AGE-49-15TO23M-360D",
      "PT-SD-21-AGE-50-LT15M-270D-BONUS60",
      "PT-SD-22-AGE-50-15TO23M-480D",
      "PT-SD-23-AGE-55-GE24M-540D-MAX-BONUS240",
      "PT-SD-24-MAJORACAO-AT-25-IAS-CAP-ZERO-GAIN",
      "PT-SD-25-GUIDE-P37-4200-100PCT-NET-FLOOR",
      "PT-SD-26-GUIDE-P37-11060-115IAS-FLOOR"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
