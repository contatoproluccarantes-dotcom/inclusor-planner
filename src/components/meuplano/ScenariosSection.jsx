import { GitCompare } from "lucide-react";
import SectionCard from "./SectionCard";
import { fmt } from "@/lib/planViewModel";

export default function ScenariosSection({ vm }) {
  const rows = [
    { label: "Cenário atual", value: fmt(vm.investmentCapacity), note: "aporte mensal atual", color: "text-purple-700" },
    { label: "Otimista (+15%)", value: fmt(vm.investmentCapacity * 1.15), note: "se aumentar o aporte", color: "text-green-700" },
    { label: "Estresse (-30%)", value: fmt(vm.investmentCapacity * 0.7), note: "se a renda cair", color: "text-red-700" },
  ];
  return (
    <SectionCard icon={GitCompare} title="Cenários" subtitle="Simulações e recomendação da IA">
      <div className="flex flex-col gap-2 mb-3">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center justify-between text-sm pb-2 border-b border-purple-50 last:border-0">
            <div>
              <p className="font-semibold text-foreground">{r.label}</p>
              <p className="text-[11px] text-muted-foreground">{r.note}</p>
            </div>
            <span className={`font-bold ${r.color}`}>{r.value}<span className="text-muted-foreground font-normal text-xs">/mês</span></span>
          </div>
        ))}
      </div>
      <div className="rounded-2xl bg-purple-50/60 border border-purple-100 p-3">
        <p className="text-[10px] font-bold text-purple-600 uppercase tracking-wide mb-0.5">Recomendação da IA</p>
        <p className="text-xs text-foreground">{vm.nextStep}</p>
      </div>
      {vm.lastEvent && (
        <p className="text-[11px] text-muted-foreground mt-2">Último choque simulado: <span className="font-semibold text-foreground">{vm.lastEvent}</span></p>
      )}
    </SectionCard>
  );
}