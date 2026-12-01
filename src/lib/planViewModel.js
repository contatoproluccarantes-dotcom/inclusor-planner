export function fmt(v) {
  return (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export const DIAGNOSIS_META = {
  verde: { label: "No caminho certo", color: "#22c55e", text: "text-green-700", bg: "bg-green-50 border-green-200" },
  amarelo: { label: "Atenção necessária", color: "#eab308", text: "text-yellow-700", bg: "bg-yellow-50 border-yellow-200" },
  laranja: { label: "Vamos reforçar o plano", color: "#f97316", text: "text-orange-700", bg: "bg-orange-50 border-orange-200" },
  vermelho: { label: "Ação urgente", color: "#ef4444", text: "text-red-700", bg: "bg-red-50 border-red-200" },
};

export function buildPlanVM(plan) {
  const childName = plan.child_name || "sua criança";
  const childAge = plan.child_age;
  const state = plan.state || "—";
  const city = plan.city;
  const region = city ? `${city}, ${state}` : state;
  const lastUpdated = plan.last_updated || plan.updated_date || plan.created_date;
  const diagnosis = plan.diagnosis;
  const diagMeta = diagnosis ? DIAGNOSIS_META[diagnosis] : null;
  const diagnosisReason = plan.diagnosis_reason || "";

  const monthlyGoal = plan.monthly_savings_needed || 0;
  const investmentCapacity = plan.investment_capacity || 0;
  const totalProjection = plan.total_30year_projection || 0;
  const projections = plan.projections_by_category || {};
  const portfolio = plan.portfolio_suggestion || [];
  const yearsToAdulthood = plan.years_to_adulthood != null ? plan.years_to_adulthood : (childAge != null ? Math.max(0, 18 - childAge) : 18);

  const fundingPct = monthlyGoal > 0 ? Math.min(100, (investmentCapacity / monthlyGoal) * 100) : 0;

  const created = new Date(plan.created_date || plan.last_updated || Date.now());
  const now = new Date();
  const monthsSince = Math.max(0, (now.getFullYear() - created.getFullYear()) * 12 + (now.getMonth() - created.getMonth()));
  const alreadySaved = Math.round(investmentCapacity * monthsSince);
  const remainingToGoal = Math.max(0, totalProjection - alreadySaved);

  let biggestRisk = "Aporte ainda abaixo da meta mensal";
  if (diagnosis === "verde") biggestRisk = "Manter a consistência dos aportes";
  else if (plan.concerns_adult_care) biggestRisk = "Transição para a vida adulta";
  else if (plan.concerns_retirement) biggestRisk = "Proteção para o pós-pais";
  else if (plan.concerns_education) biggestRisk = "Custos de educação especializada";
  else if (plan.concerns_home_adaptation) biggestRisk = "Adaptações residenciais";

  let nextStep = "Conclua a primeira conversa com o Planner";
  if (diagnosis === "verde") nextStep = "Mantenha os aportes mensais e revise em 6 meses";
  else if (diagnosis === "amarelo") nextStep = "Ajuste o orçamento para chegar mais perto da meta";
  else if (diagnosis === "laranja") nextStep = "Reforce os aportes e revise despesas não essenciais";
  else if (diagnosis === "vermelho") nextStep = "Revise o plano com urgência no chat do Planner";
  else if (monthlyGoal > 0) nextStep = "Defina um aporte mensal fixo";

  const expenseItems = [
    { key: "therapy", label: "Terapias", value: plan.therapy_costs || 0 },
    { key: "medication", label: "Medicamentos", value: plan.medication_costs || 0 },
    { key: "transport", label: "Transporte", value: plan.transport_costs || 0 },
    { key: "equipment", label: "Equipamentos", value: plan.equipment_costs || 0 },
    { key: "recurring", label: "Recorrentes extras", value: plan.recurring_expenses || 0 },
    { key: "unexpected", label: "Fora do planejado", value: plan.unexpected_expenses || 0 },
  ].filter((e) => e.value > 0);
  const monthlyExpenses = expenseItems.reduce((a, e) => a + e.value, 0);
  const annualExpenses = monthlyExpenses * 12;

  const goals = [];
  if (projections.terapias) goals.push({ term: "Curto prazo", label: "Terapias e reabilitação", value: projections.terapias, horizon: "1-2 anos" });
  if (projections.educacao) goals.push({ term: "Médio prazo", label: "Educação especializada", value: projections.educacao, horizon: "3-5 anos" });
  if (projections.adaptacoes) goals.push({ term: "Médio prazo", label: "Adaptações residenciais", value: projections.adaptacoes, horizon: "3-6 anos" });
  if (projections.cuidados_adulto) goals.push({ term: "Longo prazo", label: "Cuidados na vida adulta", value: projections.cuidados_adulto, horizon: `${yearsToAdulthood} anos` });
  if (projections.aposentadoria_pais) goals.push({ term: "Longo prazo", label: "Aposentadoria dos pais", value: projections.aposentadoria_pais, horizon: `${yearsToAdulthood + 5} anos` });

  const milestones = [];
  if (projections.terapias) milestones.push({ age: (childAge || 0) + 2, label: "Terapias e reabilitação", value: projections.terapias });
  if (projections.educacao) milestones.push({ age: (childAge || 0) + 4, label: "Educação especializada", value: projections.educacao });
  if (projections.adaptacoes) milestones.push({ age: (childAge || 0) + 6, label: "Adaptações residenciais", value: projections.adaptacoes });
  if (projections.cuidados_adulto) milestones.push({ age: 18, label: "Transição para vida adulta", value: projections.cuidados_adulto });
  if (projections.aposentadoria_pais) milestones.push({ age: (childAge || 0) + yearsToAdulthood + 5, label: "Aposentadoria dos pais", value: projections.aposentadoria_pais });
  milestones.forEach((m) => { m.reached = m.age <= (childAge || 0); });

  const scenarioData = [];
  for (let i = 1; i <= 12; i++) {
    scenarioData.push({
      mes: `M${i}`,
      base: Math.round(investmentCapacity * i),
      otimista: Math.round(investmentCapacity * 1.15 * i),
      estresse: Math.round(investmentCapacity * 0.7 * i),
    });
  }

  const achievements = [];
  if (fundingPct >= 100) achievements.push({ icon: "🎯", label: "Meta mensal atingida" });
  if (fundingPct >= 70) achievements.push({ icon: "📈", label: "Aporte acima de 70% da meta" });
  if (plan.has_documents) achievements.push({ icon: "📄", label: "Documentos organizados" });
  if (plan.has_benefits) achievements.push({ icon: "✅", label: "Benefícios mapeados" });
  if ((plan.plan_version || 0) > 1) achievements.push({ icon: "🔄", label: "Plano recalculado" });
  if (achievements.length === 0) achievements.push({ icon: "🌱", label: "Primeiro plano criado" });

  return {
    childName, childAge, region, state, lastUpdated, diagnosis, diagMeta, diagnosisReason,
    monthlyGoal, investmentCapacity, totalProjection, projections, portfolio, yearsToAdulthood,
    fundingPct, alreadySaved, remainingToGoal, biggestRisk, nextStep,
    expenseItems, monthlyExpenses, annualExpenses,
    goals, milestones, scenarioData, achievements,
    planVersion: plan.plan_version || 1, lastEvent: plan.last_event,
    hasBenefits: plan.has_benefits, hasDocuments: plan.has_documents,
    otherCaregivers: plan.other_caregivers, autonomyLevel: plan.autonomy_level,
    concernsRetirement: plan.concerns_retirement,
  };
}