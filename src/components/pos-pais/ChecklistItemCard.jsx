import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { STATUS_META, STATUS_ORDER } from "@/data/postParentsItems";

export default function ChecklistItemCard({ item, status, notes, onStatusChange, onNotesChange }) {
  const [expanded, setExpanded] = useState(false);
  const [notesValue, setNotesValue] = useState(notes || "");

  const meta = STATUS_META[status] || STATUS_META.nao_iniciado;
  const Icon = item.icon;

  useEffect(() => {
    setNotesValue(notes || "");
  }, [notes]);

  const handleBlur = () => {
    if (notesValue !== (notes || "")) {
      onNotesChange(notesValue);
    }
  };

  return (
    <div className={`rounded-2xl border ${meta.border} ${meta.bg} overflow-hidden transition-all`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 p-4 text-left"
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${status === "concluido" ? "text-white" : meta.color}`}
          style={status === "concluido" ? { background: "hsl(var(--brand))" } : { background: "white" }}
        >
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-foreground leading-tight">{item.title}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`w-2 h-2 rounded-full ${meta.dot} flex-shrink-0`} />
            <span className={`text-xs font-semibold ${meta.color}`}>{meta.label}</span>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          <div className="space-y-2.5 text-xs">
            <div>
              <p className="font-bold text-foreground mb-0.5">O que é</p>
              <p className="text-muted-foreground leading-relaxed">{item.what}</p>
            </div>
            <div>
              <p className="font-bold text-foreground mb-0.5">Por que importa</p>
              <p className="text-muted-foreground leading-relaxed">{item.why}</p>
            </div>
            <div>
              <p className="font-bold text-foreground mb-0.5">O que pensar</p>
              <p className="text-muted-foreground leading-relaxed">{item.think}</p>
            </div>
            <div className="rounded-lg bg-purple-50/60 border border-purple-100 p-2.5">
              <p className="font-bold text-purple-700 mb-0.5">Quando buscar apoio jurídico</p>
              <p className="text-muted-foreground leading-relaxed">{item.legal}</p>
            </div>
            {item.depends_on && (
              <p className="text-[10px] italic text-muted-foreground/70">
                Este item depende da situação familiar, patrimonial e legal específica de cada família.
              </p>
            )}
          </div>

          <div>
            <p className="text-xs font-bold text-foreground mb-1.5">Status</p>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_ORDER.map((key) => {
                const sm = STATUS_META[key];
                const isActive = status === key;
                return (
                  <button
                    key={key}
                    onClick={() => onStatusChange(key)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-all ${
                      isActive
                        ? `${sm.activeBg} ${sm.activeText} ${sm.activeBorder}`
                        : "bg-white text-gray-400 border-transparent hover:border-gray-200"
                    }`}
                  >
                    {sm.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-foreground mb-1.5">Observações</p>
            <textarea
              value={notesValue}
              onChange={(e) => setNotesValue(e.target.value)}
              onBlur={handleBlur}
              placeholder="Anote suas reflexões, dúvidas ou decisões sobre este item..."
              className="w-full rounded-xl border border-purple-100 bg-white p-3 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-purple-300 min-h-[72px] resize-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}