const IPCA = 0.045;

export const PRESETS = [
  {
    id: "perda_renda",
    label: "Perder a renda por 6 meses",
    icon: "TrendingDown",
    description: "Simula uma perda temporária de renda da família",
    apply: (plan) => {
      const income = plan?.family_income || 5000;
      const baseContribution = plan?.investment_capacity || 200;
      // Burn rate = family's monthly consumption (income minus what they already save)
      const burnRate = Math.max(0, income - baseContribution);
      return {
        monthly_contribution: 0,
        income_change: -burnRate,
        new_expense: 0,
        unexpected_expense: 0,
        duration_months: 6,
        horizon_years: 10,
        preset_type: "perda_renda",
      };
    },
  },
  {
    id: "guardar_mais",
    label: "Guardar R$ 50 a mais por mês",
    icon: "PiggyBank",
    description: "Veja o impacto de aumentar seu aporte mensal",
    apply: (plan) => ({
      monthly_contribution: (plan?.investment_capacity || 200) + 50,
      income_change: 0,
      new_expense: 0,
      unexpected_expense: 0,
      duration_months: 120,
      horizon_years: 10,
      preset_type: "guardar_mais",
    }),
  },
  {
    id: "nova_terapia",
    label: "Nova terapia de R$ 300/mês",
    icon: "HeartPulse",
    description: "Simula o custo de uma terapia adicional recorrente",
    apply: (plan) => ({
      monthly_contribution: plan?.investment_capacity || 200,
      income_change: 0,
      new_expense: 300,
      unexpected_expense: 0,
      duration_months: 120,
      horizon_years: 10,
      preset_type: "nova_terapia",
    }),
  },
  {
    id: "escola_aumentou",
    label: "Escola aumentou R$ 200/mês",
    icon: "GraduationCap",
    description: "Impacto de um aumento nos custos escolares",
    apply: (plan) => ({
      monthly_contribution: plan?.investment_capacity || 200,
      income_change: 0,
      new_expense: 200,
      unexpected_expense: 0,
      duration_months: 120,
      horizon_years: 10,
      preset_type: "escola_aumentou",
    }),
  },
  {
    id: "despesa_inesperada",
    label: "Despesa inesperada de R$ 5.000",
    icon: "AlertTriangle",
    description: "Simula um gasto inesperado relevante",
    apply: (plan) => ({
      monthly_contribution: plan?.investment_capacity || 200,
      income_change: 0,
      new_expense: 0,
      unexpected_expense: 5000,
      duration_months: 12,
      horizon_years: 10,
      preset_type: "despesa_inesperada",
    }),
  },
  {
    id: "renda_extra",
    label: "Renda extra de R$ 500/mês",
    icon: "TrendingUp",
    description: "Veja o impacto de uma renda adicional",
    apply: (plan) => ({
      monthly_contribution: plan?.investment_capacity || 200,
      income_change: 500,
      new_expense: 0,
      unexpected_expense: 0,
      duration_months: 120,
      horizon_years: 10,
      preset_type: "renda_extra",
    }),
  },
];

export function calculateScenarioProjection(params, basePlan) {
  const baseContribution = basePlan?.investment_capacity || params.monthly_contribution || 200;
  const monthlyContribution = params.monthly_contribution ?? baseContribution;
  const incomeChange = params.income_change || 0;
  const newExpense = params.new_expense || 0;
  const unexpectedExpense = params.unexpected_expense || 0;
  const durationMonths = params.duration_months || 12;
  const horizonYears = params.horizon_years || 10;
  const currentSavings = basePlan?.has_emergency_reserve ? (basePlan?.family_income || 5000) * 0.5 : 0;
  const monthlyTarget = basePlan?.monthly_savings_needed || 0;

  const monthlyRate = IPCA / 12;
  const totalMonths = horizonYears * 12;
  const scenarioMonths = Math.min(durationMonths, totalMonths);

  // During the scenario period: apply all temporary changes
  const effectiveContribution = monthlyContribution + incomeChange - newExpense;
  // After the scenario period: return to base contribution (no permanent bleed)
  const postScenarioContribution = baseContribution;

  let balance = currentSavings - unexpectedExpense;
  const chartData = [{ year: "Hoje", saldo: Math.round(Math.max(0, balance)), meta: 0 }];

  for (let m = 1; m <= totalMonths; m++) {
    const isScenarioPeriod = m <= scenarioMonths;
    const contribution = isScenarioPeriod ? effectiveContribution : postScenarioContribution;
    balance = balance * (1 + monthlyRate) + contribution;

    if (m % 12 === 0) {
      const year = m / 12;
      const target = monthlyTarget * 12 * year;
      chartData.push({
        year: `${year}a`,
        saldo: Math.round(Math.max(0, balance)),
        meta: Math.round(target),
      });
    }
  }

  const finalBalance = Math.max(0, balance);
  const monthlyImpact = effectiveContribution - baseContribution;
  const annualImpact = monthlyImpact * 12;
  const totalContributed = effectiveContribution * scenarioMonths + postScenarioContribution * (totalMonths - scenarioMonths);

  const targetTotal = monthlyTarget * 12 * horizonYears;
  const achievementPct = targetTotal > 0 ? Math.min(100, (finalBalance / targetTotal) * 100) : 0;

  let riskLabel = "Equilibrado";
  let riskColor = "text-yellow-600";
  let riskBg = "bg-yellow-50 border-yellow-200";
  if (finalBalance >= targetTotal && targetTotal > 0) {
    riskLabel = "Saudável";
    riskColor = "text-green-600";
    riskBg = "bg-green-50 border-green-200";
  } else if (finalBalance < targetTotal * 0.5 && targetTotal > 0) {
    riskLabel = "Risco alto";
    riskColor = "text-red-600";
    riskBg = "bg-red-50 border-red-200";
  }

  return {
    chartData,
    finalBalance,
    totalContributed,
    monthlyImpact,
    annualImpact,
    effectiveContribution,
    achievementPct,
    riskLabel,
    riskColor,
    riskBg,
  };
}

export function fmtBRL(v) {
  return (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}