const IPCA = 0.045; // 4.5% a.a.
const REGIONAL_MULTIPLIERS = {
  "SP": 1.3, "RJ": 1.25, "DF": 1.2, "SC": 1.1, "RS": 1.05,
  "PR": 1.05, "MG": 1.0, "ES": 1.0, "GO": 0.95, "MT": 0.95,
  "MS": 0.95, "BA": 0.9, "PE": 0.9, "CE": 0.88, "AM": 0.9,
  "PA": 0.88, "MA": 0.85, "PI": 0.85, "RN": 0.87, "AL": 0.85,
  "SE": 0.87, "PB": 0.86, "TO": 0.88, "RO": 0.9, "AC": 0.88,
  "RR": 0.87, "AP": 0.88,
};

const SEVERITY_MULTIPLIERS = { "leve": 1.0, "moderado": 1.5, "severo": 2.2 };

const DISABILITY_THERAPY_NEEDS = {
  "TEA (Transtorno do Espectro Autista)": { therapies: 2800, equipment: 0, education: 1500 },
  "Síndrome de Down": { therapies: 2000, equipment: 200, education: 1200 },
  "Paralisia Cerebral": { therapies: 3200, equipment: 800, education: 1000 },
  "Deficiência Visual": { therapies: 800, equipment: 400, education: 600 },
  "Deficiência Auditiva": { therapies: 600, equipment: 500, education: 500 },
  "Deficiência Intelectual": { therapies: 1800, equipment: 100, education: 1200 },
  "Deficiência Física": { therapies: 1500, equipment: 1200, education: 400 },
  "Deficiência Múltipla": { therapies: 3500, equipment: 1000, education: 1500 },
  "Outra": { therapies: 1500, equipment: 300, education: 800 },
};

function futureValue(monthly, years, rate = IPCA) {
  const r = rate / 12;
  const n = years * 12;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

function presentValueOfFutureNeed(monthlyNeed, years, rate = IPCA) {
  const totalFuture = monthlyNeed * 12 * years;
  return totalFuture / Math.pow(1 + rate, years);
}

export function calculateFinancialPlan(data) {
  const {
    child_age = 5,
    disability_type = "Outra",
    disability_severity = "moderado",
    family_income = 5000,
    therapy_costs = 0,
    medication_costs = 0,
    transport_costs = 0,
    equipment_costs = 0,
    state = "SP",
    concerns_home_adaptation = true,
    concerns_education = true,
    concerns_adult_care = true,
    concerns_retirement = true,
    investment_capacity = 300,
  } = data;

  const regionalMult = REGIONAL_MULTIPLIERS[state] || 1.0;
  const severityMult = SEVERITY_MULTIPLIERS[disability_severity] || 1.0;
  const baseNeeds = DISABILITY_THERAPY_NEEDS[disability_type] || DISABILITY_THERAPY_NEEDS["Outra"];

  // Current monthly disability costs (actual + estimated baseline)
  const actualTherapy = therapy_costs || baseNeeds.therapies * severityMult * regionalMult;
  const actualMedication = medication_costs || 300 * severityMult;
  const actualTransport = transport_costs || 400 * regionalMult;
  const actualEquipment = equipment_costs || baseNeeds.equipment * severityMult;

  const yearsToAdulthood = Math.max(18 - child_age, 2);
  const yearsOfAdultCare = 30;

  // Future needs projections (monthly)
  const futureTherapyMonthly = actualTherapy * Math.pow(1 + IPCA, yearsToAdulthood);
  const futureEducationMonthly = concerns_education
    ? (baseNeeds.education * severityMult * regionalMult) * Math.pow(1 + IPCA, yearsToAdulthood)
    : 0;
  const futureHomeAdaptation = concerns_home_adaptation
    ? (150000 * severityMult * regionalMult)
    : 0;
  const futureAdultCareMonthly = concerns_adult_care
    ? (actualTherapy * 0.7 + 2000) * Math.pow(1 + IPCA, yearsToAdulthood)
    : 0;
  const parentRetirementBuffer = concerns_retirement
    ? family_income * 0.3
    : 0;

  // Calculate PV of each need
  const pvTherapies = presentValueOfFutureNeed(futureTherapyMonthly, yearsToAdulthood);
  const pvEducation = presentValueOfFutureNeed(futureEducationMonthly, yearsToAdulthood);
  const pvHomeAdaptation = futureHomeAdaptation / Math.pow(1 + IPCA, yearsToAdulthood);
  const pvAdultCare = presentValueOfFutureNeed(futureAdultCareMonthly, yearsOfAdultCare);
  const pvRetirement = presentValueOfFutureNeed(parentRetirementBuffer, 20);

  const totalPV = pvTherapies + pvEducation + pvHomeAdaptation + pvAdultCare + pvRetirement;

  // Monthly savings needed
  const r = IPCA / 12;
  const n = yearsToAdulthood * 12;
  const monthlySavingsNeeded = totalPV > 0 
    ? totalPV * r / (Math.pow(1 + r, n) - 1) 
    : 0;

  // Portfolio suggestion based on investment capacity
  const portfolioSuggestion = generatePortfolio(investment_capacity || monthlySavingsNeeded, disability_type);

  // Projections by category
  const projectionsByCategory = {
    terapias: Math.round(pvTherapies),
    educacao: Math.round(pvEducation),
    adaptacoes: Math.round(pvHomeAdaptation),
    cuidados_adulto: Math.round(pvAdultCare),
    aposentadoria_pais: Math.round(pvRetirement),
  };

  const total30Year = Object.values(projectionsByCategory).reduce((a, b) => a + b, 0);

  return {
    monthly_savings_needed: Math.round(Math.max(monthlySavingsNeeded, 50)),
    projections_by_category: projectionsByCategory,
    portfolio_suggestion: portfolioSuggestion,
    total_30year_projection: total30Year,
    current_monthly_disability_costs: Math.round(actualTherapy + actualMedication + actualTransport + actualEquipment),
    years_to_adulthood: yearsToAdulthood,
    investment_capacity: investment_capacity,
  };
}

function generatePortfolio(monthlyAmount, disabilityType) {
  const isLowIncome = monthlyAmount <= 100;
  const isMidIncome = monthlyAmount <= 500;

  const allFunds = [
    {
      name: "Tesouro IPCA+ 2035",
      type: "Renda Fixa",
      min: 35,
      risk: "Baixo",
      inclusion_score: 4.5,
      description: "Proteção contra inflação, ideal para reserva de longo prazo",
      esg: true,
      allocation: isLowIncome ? 50 : 35,
    },
    {
      name: "Fundo ESG Inclusão Brasil",
      type: "Renda Variável ESG",
      min: 100,
      risk: "Médio",
      inclusion_score: 5.0,
      description: "Empresas com práticas comprovadas de inclusão de PcD",
      esg: true,
      allocation: isLowIncome ? 0 : isMidIncome ? 25 : 30,
    },
    {
      name: "CDB Banco Cooperativo",
      type: "Renda Fixa",
      min: 25,
      risk: "Baixo",
      inclusion_score: 3.8,
      description: "Rendimento acima da poupança, liquidez diária",
      esg: false,
      allocation: isLowIncome ? 30 : 20,
    },
    {
      name: "FII Acessibilidade FIAPO11",
      type: "Fundos Imobiliários",
      min: 100,
      risk: "Médio",
      inclusion_score: 4.2,
      description: "Imóveis acessíveis e adaptados, renda passiva mensal",
      esg: true,
      allocation: isLowIncome ? 0 : isMidIncome ? 15 : 20,
    },
    {
      name: "Poupança PcD Solidária",
      type: "Poupança Especial",
      min: 25,
      risk: "Muito Baixo",
      inclusion_score: 4.0,
      description: "Conta poupança com benefícios especiais para famílias PcD",
      esg: true,
      allocation: 15,
    },
  ];

  return allFunds
    .filter(f => f.min <= monthlyAmount && f.allocation > 0)
    .map(f => ({
      ...f,
      monthly_value: Math.round(monthlyAmount * f.allocation / 100),
    }));
}