import { useState, useEffect } from "react";
import { X, Check, Trash2, Loader2 } from "lucide-react";
import SheetPicker from "@/components/SheetPicker";
import { MILESTONE_TYPES, FREQUENCY_OPTIONS, getLifePhase } from "@/data/milestoneTypes";

function fmt(v) {
  return (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export default function MilestoneForm({ milestone, onSave, onClose, onDelete }) {
  const isEditing = !!milestone;
  const [saving, setSaving] = useState(false);
  const [type, setType] = useState(milestone?.milestone_type || "fonoaudiologia");
  const [label, setLabel] = useState(milestone?.label || "");
  const [age, setAge] = useState(milestone?.age != null ? String(milestone.age) : "");
  const [date, setDate] = useState(milestone?.date || "");
  const [status, setStatus] = useState(milestone?.status || "concluido");
  const [frequency, setFrequency] = useState(milestone?.frequency || "");
  const [freqPerWeek, setFreqPerWeek] = useState(milestone?.frequency_per_week != null ? String(milestone.frequency_per_week) : "");
  const [sessionCost, setSessionCost] = useState(milestone?.session_cost != null ? String(milestone.session_cost) : "");
  const [monthlyCost, setMonthlyCost] = useState(milestone?.monthly_cost != null ? String(milestone.monthly_cost) : "");
  const [isRecurring, setIsRecurring] = useState(milestone?.is_recurring_cost ?? false);
  const [notes, setNotes] = useState(milestone?.notes || "");

  const meta = MILESTONE_TYPES.find((m) => m.id === type) || MILESTONE_TYPES[0];

  // Auto-calculate monthly cost from session cost * frequency
  useEffect(() => {
    if (sessionCost && freqPerWeek) {
      const sc = parseFloat(sessionCost.replace(",", "."));
      const fw = parseFloat(freqPerWeek);
      if (sc > 0 && fw > 0) {
        setMonthlyCost(String(Math.round(sc * fw * 4.33)));
      }
    }
  }, [sessionCost, freqPerWeek]);

  const handleSave = async () => {
    const ageNum = parseFloat(String(age).replace(",", "."));
    const data = {
      milestone_type: type,
      label: label.trim() || meta.label,
      age: !isNaN(ageNum) ? ageNum : null,
      date: date || null,
      status,
      life_phase: getLifePhase(ageNum),
      frequency: frequency || null,
      frequency_per_week: freqPerWeek ? parseFloat(freqPerWeek) : null,
      monthly_cost: monthlyCost ? parseFloat(String(monthlyCost).replace(",", ".")) : null,
      session_cost: sessionCost ? parseFloat(String(sessionCost).replace(",", ".")) : null,
      is_recurring_cost: isRecurring,
      notes: notes.trim() || null,
      source: milestone?.source || "manual",
    };

    setSaving(true);
    try {
      await onSave(data);
      onClose();
    } catch (e) {
      console.error("[MilestoneForm] Erro ao salvar:", e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 animate-fade-in" />
      <div
        className="relative w-full max-w-lg bg-white rounded-t-3xl shadow-2xl animate-fade-in-up max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm px-5 py-4 border-b border-purple-100 flex items-center justify-between rounded-t-3xl z-10">
          <h3 className="text-base font-black text-foreground">{isEditing ? "Editar marco" : "Adicionar marco"}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="px-5 py-4 pb-8 space-y-4">
          {/* Type selector */}
          <div>
            <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Tipo de marco</label>
            <div className="grid grid-cols-3 gap-2">
              {MILESTONE_TYPES.map((m) => {
                const Icon = m.icon;
                const active = type === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => { setType(m.id); if (!label) setLabel(m.label); }}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${active ? "border-transparent text-white shadow-sm" : "border-purple-100 bg-white hover:bg-purple-50"}`}
                    style={active ? { background: "hsl(var(--brand))" } : {}}>
                    <Icon className="w-4 h-4" />
                    <span className="text-[9px] font-bold leading-tight text-center">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Label */}
          <div>
            <label className="text-xs font-bold text-muted-foreground mb-1 block">Título do marco</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={meta.label}
              className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          {/* Age + Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-muted-foreground mb-1 block">Idade (anos)</label>
              <input
                type="tel"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Ex: 6"
                className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground mb-1 block">Data</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="text-xs font-bold text-muted-foreground mb-1.5 block">Status</label>
            <div className="flex gap-2">
              {["concluido", "em_andamento", "planejado"].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${status === s ? "text-white shadow-sm" : "bg-purple-50 text-purple-700"}`}
                  style={status === s ? { background: "hsl(var(--brand))" } : {}}>
                  {s === "concluido" ? "Concluído" : s === "em_andamento" ? "Em andamento" : "Planejado"}
                </button>
              ))}
            </div>
          </div>

          {/* Cost section — only for types that have costs */}
          {meta.has_cost && (
            <>
              <div className="border-t border-purple-50 pt-3">
                <p className="text-xs font-bold text-muted-foreground mb-2">Custo e frequência</p>
              </div>

              {/* Frequency */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1 block">Frequência</label>
                  <SheetPicker
                    value={frequency}
                    onChange={(v) => {
                      setFrequency(v);
                      const match = v.match(/^(\d+)x/);
                      if (match) setFreqPerWeek(match[1]);
                    }}
                    options={[{ value: "", label: "Selecione..." }, ...FREQUENCY_OPTIONS.map((f) => ({ value: f, label: f }))]}
                    placeholder="Selecione..."
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1 block">Sessões/semana</label>
                  <input
                    type="tel"
                    value={freqPerWeek}
                    onChange={(e) => setFreqPerWeek(e.target.value)}
                    placeholder="Ex: 2"
                    className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1 block">Valor por sessão (R$)</label>
                  <input
                    type="tel"
                    value={sessionCost}
                    onChange={(e) => setSessionCost(e.target.value)}
                    placeholder="Ex: 150"
                    className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1 block">Custo mensal (R$)</label>
                  <input
                    type="tel"
                    value={monthlyCost}
                    onChange={(e) => setMonthlyCost(e.target.value)}
                    placeholder="Ex: 1200"
                    className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                </div>
              </div>

              {/* Recurring toggle */}
              <button
                onClick={() => setIsRecurring(!isRecurring)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${isRecurring ? "border-purple-400 bg-purple-50" : "border-purple-100 bg-white"}`}>
                <span className="text-sm font-semibold text-foreground">Custo recorrente (afeta o plano)</span>
                <div className={`w-10 h-6 rounded-full transition-all flex items-center ${isRecurring ? "bg-purple-600" : "bg-gray-300"}`}>
                  <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-all ${isRecurring ? "ml-5" : "ml-0.5"}`} />
                </div>
              </button>

              {monthlyCost && isRecurring && (
                <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-purple-50">
                  <span className="text-xs font-semibold text-purple-700">Impacto anual estimado</span>
                  <span className="text-sm font-black text-purple-700">{fmt(parseFloat(String(monthlyCost).replace(",", ".")) * 12)}</span>
                </div>
              )}
            </>
          )}

          {/* Notes */}
          <div>
            <label className="text-xs font-bold text-muted-foreground mb-1 block">Observações</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anote detalhes importantes..."
              rows={2}
              className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            {isEditing && onDelete && (
              <button
                onClick={() => { onDelete(milestone); onClose(); }}
                className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold text-white shadow-md disabled:opacity-50"
              style={{ background: "hsl(var(--brand))" }}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {isEditing ? "Salvar alterações" : "Adicionar marco"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}