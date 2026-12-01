import { Target } from "lucide-react";
import SectionCard from "./SectionCard";
import { fmt } from "@/lib/planViewModel";

const TERM_STYLE = {
  "Curto prazo": "bg-purple-100 text-purple-700",
  "Médio prazo": "bg-cyan-100 text-cyan-700",
  "Longo prazo": "bg-indigo-100 text-indigo-700",
};

export default function PlanGoals({ vm }) {
  if (!vm.goals.length) return null;
  return (
    <SectionCard icon={Target} title="Metas do plano" subtitle="Objetivos por horizonte e área de cuidado">
      <div className="flex flex-col gap-3">
        {vm.goals.map((g, i) => (
          <div key={i} className="flex items-center justify-between gap-3 pb-3 border-b border-purple-50 last:border-0 last:pb-0">
            <div className="flex-1 min-w-0">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${TERM_STYLE[g.term] || "bg-purple-100 text-purple-700"}`}>{g.term}</span>
              <p className="text-sm font-semibold text-foreground mt-1">{g.label}</p>
              <p className="text-xs text-muted-foreground">Horizonte: {g.horizon}</p>
            </div>
            <span className="text-sm font-bold text-purple-600 flex-shrink-0">{fmt(g.value)}</span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}