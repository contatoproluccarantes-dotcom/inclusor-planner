import {
  MessageCircle, CheckCircle2, Receipt, Heart, ShieldCheck,
  Target, PiggyBank, Sliders, CalendarDays, Sparkles,
} from "lucide-react";

export const ACHIEVEMENTS = [
  {
    id: "primeira_conversa",
    icon: MessageCircle,
    title: "Primeira Conversa",
    description: "Você iniciou sua jornada com o Planner",
    check: (d) => !!d.userPlan,
  },
  {
    id: "entrevista_basica",
    icon: CheckCircle2,
    title: "Entrevista Concluída",
    description: "Você liberou seu painel",
    check: (d) => !!d.userPlan?.basic_interview_complete,
  },
  {
    id: "primeira_despesa",
    icon: Receipt,
    title: "Despesas Organizadas",
    description: "Você cadastrou sua primeira despesa",
    check: (d) => d.expensesCount > 0,
  },
  {
    id: "primeira_terapia",
    icon: Heart,
    title: "Terapia Registrada",
    description: "Você registrou uma terapia no plano",
    check: (d) => (d.userPlan?.therapy_costs || 0) > 0,
  },
  {
    id: "primeiro_beneficio",
    icon: ShieldCheck,
    title: "Benefício Solicitado",
    description: "Você iniciou a solicitação de um benefício",
    check: (d) => {
      const s = d.userPlan?.benefit_statuses || [];
      return s.some((b) => ["quero_solicitar", "em_analise", "concedido", "aguardando_documentos"].includes(b.status));
    },
  },
  {
    id: "primeira_meta",
    icon: Target,
    title: "Meta Atingida",
    description: "Sua capacidade de investimento alcançou a meta",
    check: (d) => (d.userPlan?.monthly_savings_needed || 0) > 0 && (d.userPlan?.investment_capacity || 0) >= (d.userPlan?.monthly_savings_needed || 0),
  },
  {
    id: "guardando_3_meses",
    icon: PiggyBank,
    title: "3 Meses Guardando",
    description: "Você mantém o hábito de poupar",
    check: (d) => (d.userPlan?.investment_capacity || 0) > 0,
  },
  {
    id: "primeiro_cenario",
    icon: Sliders,
    title: "Cenário Salvo",
    description: "Você simulou seu primeiro cenário",
    check: (d) => d.scenariosCount > 0,
  },
  {
    id: "primeiro_marco",
    icon: CalendarDays,
    title: "Linha do Tempo Viva",
    description: "Você registrou um marco de desenvolvimento",
    check: (d) => d.milestonesCount > 0,
  },
  {
    id: "planejamento_futuro",
    icon: Sparkles,
    title: "Futuro em Dia",
    description: "Você iniciou o Planejamento de Longo Prazo",
    check: (d) => !!d.postParentsExists,
  },
];