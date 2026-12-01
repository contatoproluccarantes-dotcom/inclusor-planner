export const EXPENSE_CATEGORIES = [
  {
    id: "terapia",
    label: "Terapia",
    icon: "🧠",
    color: "#8B5CF6",
    subcategories: ["Fonoaudiologia", "Terapia ocupacional", "Fisioterapia", "Psicologia", "Neuropediatria"],
    planField: "therapy_costs",
  },
  {
    id: "transporte",
    label: "Transporte adaptado",
    icon: "🚗",
    color: "#06B6D4",
    subcategories: ["Aplicativo", "Veículo próprio", "Transporte escolar"],
    planField: "transport_costs",
  },
  {
    id: "medicacao",
    label: "Medicação",
    icon: "💊",
    color: "#A855F7",
    subcategories: ["Uso contínuo", "Eventual"],
    planField: "medication_costs",
  },
  {
    id: "educacao",
    label: "Educação especial",
    icon: "🎓",
    color: "#38BDF8",
    subcategories: ["Apoio escolar", "Mensalidade", "Materiais"],
    planField: "education_tuition_cost",
  },
  {
    id: "adaptacao",
    label: "Adaptação residencial",
    icon: "🏠",
    color: "#6366F1",
    subcategories: ["Banheiro", "Acessibilidade", "Equipamentos"],
    planField: "equipment_costs",
  },
  {
    id: "outros",
    label: "Outros",
    icon: "📦",
    color: "#64748B",
    subcategories: ["Equipamento", "Consulta", "Alimentação especial"],
    planField: "recurring_expenses",
  },
];

export function getCategoryMeta(catId) {
  return EXPENSE_CATEGORIES.find((c) => c.id === catId) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
}

export const ORIGIN_LABELS = {
  chat: "Captado no chat",
  ocr: "Recibo fotografado",
  manual: "Digitação rápida",
  repeat: "Repetido do mês anterior",
};

export function getMonthYear(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function getCurrentMonthYear() {
  return getMonthYear(new Date());
}

export function getPreviousMonthYear(monthYear) {
  const [y, m] = monthYear.split("-").map(Number);
  const d = new Date(y, m - 1, 1);
  d.setMonth(d.getMonth() - 1);
  return getMonthYear(d);
}

export function formatCurrency(v) {
  return (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2 });
}