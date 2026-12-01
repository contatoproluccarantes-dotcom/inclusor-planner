import { MapPin, RefreshCw, Calendar } from "lucide-react";

export default function PlanHeader({ vm }) {
  const d = vm.diagMeta;
  const updated = vm.lastUpdated ?
  new Date(vm.lastUpdated).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) :
  "—";
  return (
    <div className="rounded-[64px] p-6 text-white shadow-xl animate-fade-in-up bg-[#8c00ff]" style={{ background: "hsl(var(--brand))" }}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium opacity-80 mb-1">Plano de {vm.childName}</p>
          <h1 className="text-2xl md:text-3xl font-black leading-tight">{vm.childName}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm opacity-90">
            <span>{vm.childAge != null ? `${vm.childAge} anos` : "Idade não informada"}</span>
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{vm.region}</span>
          </div>
        </div>
        {d &&
        <div className="flex items-center gap-2 bg-white/20 rounded-full px-3 py-1.5 flex-shrink-0">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
            <span className="text-xs font-bold">{d.label}</span>
          </div>
        }
      </div>
      <div className="flex items-center gap-4 mt-4 text-xs opacity-80">
        <span className="flex items-center gap-1"><RefreshCw className="w-3 h-3" /> Atualizado em {updated}</span>
        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Versão {vm.planVersion}</span>
      </div>
      {vm.diagnosisReason &&
      <p className="text-xs opacity-90 mt-3 bg-white/10 rounded-xl px-3 py-2">{vm.diagnosisReason}</p>
      }
    </div>);

}