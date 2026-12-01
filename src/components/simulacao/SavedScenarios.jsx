import { Trash2, GitCompare, Check, Plus } from "lucide-react";
import { fmtBRL } from "@/lib/scenarioCalculations";

export default function SavedScenarios({ scenarios, selectedIds, onToggleSelect, onDelete, onNew }) {
  if (scenarios.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm text-center">
        <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-purple-50">
          <Plus className="w-6 h-6 text-purple-400" />
        </div>
        <p className="text-sm font-semibold text-foreground">Nenhum cenário salvo ainda</p>
        <p className="text-xs text-muted-foreground mt-1">Ajuste os sliders e salve seu primeiro cenário para comparar depois</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-bold text-foreground text-base">Cenários salvos</h2>
        <span className="text-xs text-muted-foreground">{selectedIds.length}/2 selecionados</span>
      </div>
      <p className="text-xs text-muted-foreground mb-3">Selecione até 2 para comparar lado a lado</p>

      <div className="space-y-2.5">
        {scenarios.map((s) => {
          const isSelected = selectedIds.includes(s.id);
          const canSelect = selectedIds.length < 2 || isSelected;
          return (
            <div
              key={s.id}
              className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                isSelected ? "border-purple-400 bg-purple-50" : "border-purple-100 bg-white"
              }`}
            >
              <button
                onClick={() => canSelect && onToggleSelect(s.id)}
                disabled={!canSelect}
                className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${
                  isSelected ? "text-white" : canSelect ? "border-2 border-purple-200 text-transparent" : "border-2 border-gray-100 text-transparent cursor-not-allowed"
                }`}
                style={isSelected ? { background: "hsl(var(--brand))" } : {}}
              >
                {isSelected && <Check className="w-3.5 h-3.5" />}
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{s.name}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                  <span className="text-[10px] text-muted-foreground">Aporte: {fmtBRL(s.monthly_contribution)}</span>
                  {s.new_expense > 0 && <span className="text-[10px] text-red-500">+{fmtBRL(s.new_expense)}/mês</span>}
                  {s.unexpected_expense > 0 && <span className="text-[10px] text-orange-500">{fmtBRL(s.unexpected_expense)} único</span>}
                  {s.income_change !== 0 && (
                    <span className={`text-[10px] ${s.income_change > 0 ? "text-green-500" : "text-red-500"}`}>
                      Renda {s.income_change > 0 ? "+" : ""}{fmtBRL(s.income_change)}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => onDelete(s.id)}
                className="p-2 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {selectedIds.length === 2 && (
        <div className="mt-3 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-purple-50 text-purple-700">
          <GitCompare className="w-4 h-4 flex-shrink-0" />
          <p className="text-xs font-medium">Comparação ativa no gráfico acima</p>
        </div>
      )}
    </div>
  );
}