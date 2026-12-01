import { TrendingDown, PiggyBank, HeartPulse, GraduationCap, AlertTriangle, TrendingUp } from "lucide-react";
import { PRESETS } from "@/lib/scenarioCalculations";

const ICONS = { TrendingDown, PiggyBank, HeartPulse, GraduationCap, AlertTriangle, TrendingUp };

export default function PresetButtons({ plan, onSelect }) {
  return (
    <div>
      <h2 className="font-bold text-foreground text-base mb-1">Cenários rápidos</h2>
      <p className="text-xs text-muted-foreground mb-3">Toque em um cenário para carregar as premissas automaticamente</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {PRESETS.map((p) => {
          const Icon = ICONS[p.icon] || TrendingUp;
          return (
            <button
              key={p.id}
              onClick={() => onSelect(p.apply(plan), p.label)}
              className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-purple-100 shadow-sm hover:shadow-md hover:border-purple-300 active:scale-[0.97] transition-all text-left"
            >
              <div className="w-9 h-9 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground leading-tight">{p.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{p.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}