import { Calendar } from "lucide-react";
import SectionCard from "./SectionCard";
import { fmt } from "@/lib/planViewModel";

export default function TimelineSection({ vm }) {
  if (!vm.milestones.length) return null;
  return (
    <SectionCard icon={Calendar} title="Linha do tempo" subtitle="Marcos alcançados, futuros e eventos do plano">
      <div className="flex flex-col gap-3">
        {vm.milestones.map((m, i, arr) => (
          <div key={i} className="flex gap-3 items-start">
            <div className="flex flex-col items-center gap-1 flex-shrink-0 mt-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${m.reached ? "bg-green-500" : ""}`}
                style={!m.reached ? { background: "hsl(var(--brand))" } : {}}>
                {m.age}
              </div>
              {i < arr.length - 1 && <div className="w-0.5 h-4 bg-purple-100" />}
            </div>
            <div className="flex-1 pb-1">
              <p className="text-sm font-semibold text-foreground">
                {m.label} {m.reached && <span className="text-[10px] text-green-600 font-bold">· alcançado</span>}
              </p>
              <p className="text-xs text-muted-foreground">Meta: <span className="font-semibold text-purple-600">{fmt(m.value)}</span></p>
            </div>
          </div>
        ))}
      </div>
      {vm.lastEvent && (
        <div className="mt-4 rounded-2xl bg-purple-50/60 border border-purple-100 p-3">
          <p className="text-[10px] font-bold text-purple-600 uppercase tracking-wide mb-0.5">Evento mais recente</p>
          <p className="text-xs text-foreground">{vm.lastEvent}</p>
        </div>
      )}
    </SectionCard>
  );
}