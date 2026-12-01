import { Receipt } from "lucide-react";
import SectionCard from "./SectionCard";
import { fmt } from "@/lib/planViewModel";

export default function ExpensesSection({ vm }) {
  if (!vm.expenseItems.length) return null;
  return (
    <SectionCard icon={Receipt} title="Despesas específicas" subtitle="Custos recorrentes e fora do planejado">
      <div className="flex flex-col gap-2 mb-3">
        {vm.expenseItems.map((e, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="text-foreground">{e.label}</span>
            <span className="font-semibold text-foreground">{fmt(e.value)}<span className="text-muted-foreground font-normal text-xs">/mês</span></span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-purple-50 p-3 text-center"><p className="text-[10px] text-muted-foreground">Impacto mensal</p><p className="text-sm font-bold text-purple-700">{fmt(vm.monthlyExpenses)}</p></div>
        <div className="rounded-xl bg-cyan-50 p-3 text-center"><p className="text-[10px] text-muted-foreground">Impacto anual</p><p className="text-sm font-bold text-cyan-700">{fmt(vm.annualExpenses)}</p></div>
      </div>
      <p className="text-[10px] text-muted-foreground mt-3 flex items-center gap-1"><Receipt className="w-3 h-3" /> Recibos e notas fiscais poderão ser vinculados em breve.</p>
    </SectionCard>
  );
}