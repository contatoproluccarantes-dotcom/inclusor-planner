import { useState } from "react";
import { Check, Repeat } from "lucide-react";
import { BottomSheet } from "@/components/despesas/QuickExpenseForm";
import { getCategoryMeta, formatCurrency, getPreviousMonthYear, getCurrentMonthYear } from "@/data/expenseCategories";

export default function RepeatExpenseSheet({ expenses, onRepeat, onClose }) {
  const lastMonth = getPreviousMonthYear(getCurrentMonthYear());
  const lastMonthExpenses = expenses.filter((e) => e.month_year === lastMonth);

  const [repeated, setRepeated] = useState({});

  const handleRepeat = (expense) => {
    const today = new Date().toISOString().split("T")[0];
    onRepeat({
      amount: expense.amount,
      category: expense.category,
      subcategory: expense.subcategory || null,
      date: today,
      is_recurring: expense.is_recurring,
      origin: "repeat",
      notes: expense.notes || null,
      month_year: getCurrentMonthYear(),
      receipt_url: null,
    });
    setRepeated((prev) => ({ ...prev, [expense.id]: true }));
  };

  return (
    <BottomSheet onClose={onClose} title="Repetir gasto do mês passado">
      {lastMonthExpenses.length === 0 ? (
        <div className="text-center py-8">
          <Repeat className="w-10 h-10 text-purple-300 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">
            Não há gastos registrados no mês passado para repetir.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {lastMonthExpenses.map((exp) => {
            const meta = getCategoryMeta(exp.category);
            const isDone = repeated[exp.id];
            return (
              <div
                key={exp.id}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                  isDone ? "border-green-300 bg-green-50" : "border-purple-100 bg-white"
                }`}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: `${meta.color}15` }}>
                  {meta.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground">{meta.label}</p>
                  {exp.subcategory && <p className="text-xs text-muted-foreground">{exp.subcategory}</p>}
                  <p className="text-sm font-black mt-0.5" style={{ color: meta.color }}>{formatCurrency(exp.amount)}</p>
                </div>
                <button
                  onClick={() => handleRepeat(exp)}
                  disabled={isDone}
                  className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isDone ? "bg-green-600 text-white" : "text-white shadow-sm hover:opacity-90 active:scale-95"
                  }`}
                  style={isDone ? {} : { background: meta.color }}>
                  {isDone ? <><Check className="w-3 h-3" /> Repetido</> : "Repetir"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </BottomSheet>
  );
}