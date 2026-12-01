import { useState } from "react";
import { Plus, Camera, Keyboard, Repeat } from "lucide-react";

const ACTIONS = [
  { id: "receipt", label: "Foto do recibo", icon: Camera, color: "#8B5CF6" },
  { id: "quick", label: "Digitar valor rápido", icon: Keyboard, color: "#06B6D4" },
  { id: "repeat", label: "Repetir do mês passado", icon: Repeat, color: "#A855F7" },
];

export default function ExpenseFAB({ onAction }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end gap-3">
      {open && (
        <div className="flex flex-col gap-2 animate-fade-in-up">
          {ACTIONS.map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.id}
                onClick={() => { setOpen(false); onAction(a.id); }}
                className="flex items-center gap-3 pl-3 pr-5 py-3 rounded-2xl bg-white border border-purple-100 shadow-lg hover:shadow-xl active:scale-95 transition-all text-left">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white" style={{ background: a.color }}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-foreground whitespace-nowrap">{a.label}</span>
              </button>
            );
          })}
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl hover:shadow-2xl active:scale-90 transition-all"
        style={{ background: "hsl(var(--brand))" }}>
        <Plus className={`w-6 h-6 transition-transform duration-300 ${open ? "rotate-45" : ""}`} />
      </button>
    </div>
  );
}