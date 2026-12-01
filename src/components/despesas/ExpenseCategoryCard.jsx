import { TrendingUp, TrendingDown, AlertTriangle, Repeat } from "lucide-react";
import { formatCurrency, getCategoryMeta } from "@/data/expenseCategories";

export default function ExpenseCategoryCard({ category, summary, onAdd }) {
  const meta = getCategoryMeta(category);
  const total = summary.total || 0;
  const count = summary.count || 0;
  const lastTotal = summary.lastMonthTotal || 0;
  const changePct = lastTotal > 0 ? ((total - lastTotal) / lastTotal) * 100 : 0;
  const hasAlert = changePct >= 20 && lastTotal > 0;
  const recurring = summary.recurring || false;

  return (
    <div className={`rounded-2xl bg-white border ${hasAlert ? "border-orange-200" : "border-purple-100"} shadow-sm p-4 animate-fade-in-up`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: `${meta.color}15` }}>
            {meta.icon}
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">{meta.label}</p>
            <p className="text-[11px] text-muted-foreground">{count} {count === 1 ? "lançamento" : "lançamentos"}</p>
          </div>
        </div>
        {recurring && (
          <span className="flex items-center gap-0.5 text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
            <Repeat className="w-2.5 h-2.5" /> Recorrente
          </span>
        )}
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-black" style={{ color: meta.color }}>{formatCurrency(total)}</p>
          {lastTotal > 0 && (
            <div className={`flex items-center gap-1 text-[11px] font-semibold mt-0.5 ${changePct > 0 ? "text-orange-600" : "text-green-600"}`}>
              {changePct > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(changePct).toFixed(0)}% vs mês anterior
            </div>
          )}
        </div>
        <button
          onClick={() => onAdd(category)}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold shadow-sm hover:opacity-90 active:scale-95 transition-all"
          style={{ background: meta.color }}>
          +
        </button>
      </div>

      {hasAlert && (
        <div className="mt-3 flex items-start gap-1.5 bg-orange-50 border border-orange-200 rounded-lg p-2">
          <AlertTriangle className="w-3.5 h-3.5 text-orange-500 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-orange-700 leading-tight">
            {meta.label} ficou {changePct.toFixed(0)}% mais cara este mês. Quer ajustar a projeção?
          </p>
        </div>
      )}
    </div>
  );
}