import { useState } from "react";
import { X, Check } from "lucide-react";
import { EXPENSE_CATEGORIES, getCategoryMeta } from "@/data/expenseCategories";

export default function QuickExpenseForm({ onSave, onClose, initialCategory }) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(initialCategory || "terapia");
  const [subcategory, setSubcategory] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [notes, setNotes] = useState("");

  const meta = getCategoryMeta(category);

  const handleSave = () => {
    const val = parseFloat(amount.replace(",", "."));
    if (!val || val <= 0) return;
    onSave({
      amount: val,
      category,
      subcategory: subcategory || null,
      date,
      is_recurring: isRecurring,
      origin: "manual",
      notes: notes || null,
      month_year: date.substring(0, 7),
      receipt_url: null,
    });
  };

  return (
    <BottomSheet onClose={onClose} title="Adicionar gasto rápido">
      <div className="space-y-4">
        {/* Amount */}
        <div>
          <label className="text-xs font-bold text-muted-foreground mb-1 block">Valor</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">R$</span>
            <input
              type="tel"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0,00"
              autoFocus
              className="w-full pl-9 pr-4 py-3 rounded-xl border border-purple-200 bg-white text-lg font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="text-xs font-bold text-muted-foreground mb-1 block">Categoria</label>
          <div className="grid grid-cols-3 gap-2">
            {EXPENSE_CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => { setCategory(c.id); setSubcategory(""); }}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${
                  category === c.id ? "border-transparent text-white shadow-sm" : "border-purple-100 bg-white hover:bg-purple-50"
                }`}
                style={category === c.id ? { background: c.color } : {}}>
                <span className="text-lg">{c.icon}</span>
                <span className="text-[10px] font-bold leading-tight text-center">{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Subcategory */}
        {meta.subcategories && meta.subcategories.length > 0 && (
          <div>
            <label className="text-xs font-bold text-muted-foreground mb-1 block">Subcategoria (opcional)</label>
            <div className="flex flex-wrap gap-1.5">
              {meta.subcategories.map((s) => (
                <button
                  key={s}
                  onClick={() => setSubcategory(subcategory === s ? "" : s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    subcategory === s ? "bg-purple-600 text-white" : "bg-purple-50 text-purple-700 hover:bg-purple-100"
                  }`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Date */}
        <div>
          <label className="text-xs font-bold text-muted-foreground mb-1 block">Data</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-white text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>

        {/* Recurring */}
        <button
          onClick={() => setIsRecurring(!isRecurring)}
          className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
            isRecurring ? "border-purple-400 bg-purple-50" : "border-purple-100 bg-white"
          }`}>
          <span className="text-sm font-semibold text-foreground">Despesa recorrente</span>
          <div className={`w-10 h-6 rounded-full transition-all flex items-center ${isRecurring ? "bg-purple-600" : "bg-gray-300"}`}>
            <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-all ${isRecurring ? "ml-5" : "ml-0.5"}`} />
          </div>
        </button>

        {/* Notes */}
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Observação (opcional)"
          className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-white text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-purple-400"
        />

        {/* Save */}
        <button
          onClick={handleSave}
          disabled={!amount || parseFloat(amount.replace(",", ".")) <= 0}
          className="w-full py-3.5 rounded-2xl text-white font-bold shadow-lg disabled:opacity-40 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          style={{ background: "hsl(var(--brand))" }}>
          <Check className="w-4 h-4" /> Salvar gasto
        </button>
      </div>
    </BottomSheet>
  );
}

export function BottomSheet({ children, onClose, title }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 animate-fade-in" />
      <div
        className="relative w-full max-w-lg bg-white rounded-t-3xl shadow-2xl animate-fade-in-up max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm px-5 py-4 border-b border-purple-100 flex items-center justify-between rounded-t-3xl z-10">
          <h3 className="text-base font-black text-foreground">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        <div className="px-5 py-4 pb-8">{children}</div>
      </div>
    </div>
  );
}