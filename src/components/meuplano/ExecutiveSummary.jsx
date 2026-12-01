import { TrendingUp, Wallet, Target, AlertTriangle, ArrowRight } from "lucide-react";
import SectionCard from "./SectionCard";
import { fmt } from "@/lib/planViewModel";

export default function ExecutiveSummary({ vm }) {
  const items = [
    { icon: Wallet, label: "Quanto guardar por mês", value: fmt(vm.monthlyGoal), hint: "meta de aporte" },
    { icon: TrendingUp, label: "Já guardado (estimado)", value: fmt(vm.alreadySaved), hint: "acumulado desde o início" },
    { icon: Target, label: "Quanto falta para a meta", value: fmt(vm.remainingToGoal), hint: "projeção de 30 anos" },
  ];
  return (
    <SectionCard icon={Target} title="Resumo executivo" subtitle="Visão instantânea do estado do plano">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        {items.map((it, i) => (
          <div key={i} className="rounded-2xl bg-purple-50/60 border border-purple-100 p-4">
            <it.icon className="w-4 h-4 text-purple-500 mb-2" />
            <p className="text-xs text-muted-foreground">{it.label}</p>
            <p className="text-lg font-black text-foreground">{it.value}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{it.hint}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 mb-1"><AlertTriangle className="w-3.5 h-3.5" /> Maior risco atual</p>
          <p className="text-sm font-semibold text-foreground">{vm.biggestRisk}</p>
        </div>
        <div className="rounded-2xl border border-purple-200 bg-purple-50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-purple-700 mb-1"><ArrowRight className="w-3.5 h-3.5" /> Próximo passo recomendado</p>
          <p className="text-sm font-semibold text-foreground">{vm.nextStep}</p>
        </div>
      </div>
    </SectionCard>
  );
}