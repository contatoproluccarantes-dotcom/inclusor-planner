import { Baby, Stethoscope, FileText, MessageSquare, Hand, Brain, Activity, HeartPulse, GraduationCap, School, BookOpen, Pill, HeartHandshake, UserCheck, ArrowRightCircle, Star } from "lucide-react";

export const MILESTONE_TYPES = [
  { id: "nascimento", label: "Nascimento", icon: Baby, life_phase: "bebe", has_cost: false },
  { id: "inicio_acompanhamento", label: "Início do acompanhamento", icon: Stethoscope, life_phase: "bebe", has_cost: true },
  { id: "diagnostico", label: "Diagnóstico", icon: FileText, life_phase: "bebe", has_cost: false },
  { id: "fonoaudiologia", label: "Fonoaudiologia", icon: MessageSquare, life_phase: "bebe", has_cost: true },
  { id: "terapia_ocupacional", label: "Terapia Ocupacional", icon: Hand, life_phase: "bebe", has_cost: true },
  { id: "psicologia", label: "Psicologia", icon: Brain, life_phase: "bebe", has_cost: true },
  { id: "fisioterapia", label: "Fisioterapia", icon: Activity, life_phase: "bebe", has_cost: true },
  { id: "neuropediatria", label: "Neuropediatria", icon: HeartPulse, life_phase: "bebe", has_cost: true },
  { id: "entrada_escola", label: "Entrada na escola", icon: GraduationCap, life_phase: "crianca", has_cost: true },
  { id: "troca_escola", label: "Troca de escola", icon: School, life_phase: "crianca", has_cost: true },
  { id: "adaptacao_pedagogica", label: "Adaptação pedagógica", icon: BookOpen, life_phase: "crianca", has_cost: false },
  { id: "medicacao", label: "Uso de medicação", icon: Pill, life_phase: "crianca", has_cost: true },
  { id: "atendimento_especializado", label: "Atendimento especializado", icon: HeartHandshake, life_phase: "crianca", has_cost: true },
  { id: "transicao_adolescencia", label: "Transição para adolescência", icon: UserCheck, life_phase: "adolescencia", has_cost: false },
  { id: "transicao_vida_adulta", label: "Transição para vida adulta", icon: ArrowRightCircle, life_phase: "adulto", has_cost: false },
  { id: "outro", label: "Outro marco", icon: Star, life_phase: "crianca", has_cost: false },
];

export const LIFE_PHASES = {
  bebe: { label: "Bebê", range: "0-2 anos" },
  crianca: { label: "Criança", range: "3-12 anos" },
  adolescencia: { label: "Adolescência", range: "13-17 anos" },
  adulto: { label: "Adulto", range: "18+ anos" },
};

export const STATUS_META = {
  concluido: { label: "Concluído", color: "text-green-700", bg: "bg-green-50 border-green-200", dot: "bg-green-500" },
  em_andamento: { label: "Em andamento", color: "text-amber-700", bg: "bg-amber-50 border-amber-200", dot: "bg-amber-500" },
  planejado: { label: "Planejado", color: "text-purple-700", bg: "bg-purple-50 border-purple-200", dot: "bg-purple-300" },
};

export function getMilestoneType(id) {
  return MILESTONE_TYPES.find((m) => m.id === id) || MILESTONE_TYPES[MILESTONE_TYPES.length - 1];
}

export function getLifePhase(age) {
  if (age == null) return "bebe";
  if (age < 3) return "bebe";
  if (age < 13) return "crianca";
  if (age < 18) return "adolescencia";
  return "adulto";
}

// Maps milestone types to UserPlan cost fields for financial sync
export const COST_FIELD_MAP = {
  fonoaudiologia: "therapy_costs",
  terapia_ocupacional: "therapy_costs",
  psicologia: "therapy_costs",
  fisioterapia: "therapy_costs",
  neuropediatria: "therapy_costs",
  atendimento_especializado: "therapy_costs",
  medicacao: "medication_costs",
  entrada_escola: "education_tuition_cost",
  troca_escola: "education_tuition_cost",
};

export const FREQUENCY_OPTIONS = [
  "1x por semana",
  "2x por semana",
  "3x por semana",
  "4x por semana",
  "Semanal",
  "Quinzenal",
  "Mensal",
  "Diária",
  "Único",
];