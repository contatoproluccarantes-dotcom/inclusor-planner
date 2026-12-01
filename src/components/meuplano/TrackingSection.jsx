import { Award } from "lucide-react";
import SectionCard from "./SectionCard";

export default function TrackingSection({ vm }) {
  const consistency = vm.fundingPct;
  const consistencyLabel = consistency >= 100 ? "Excelente" : consistency >= 70 ? "Boa" : consistency > 0 ? "A melhorar" : "Pendente";
  const consistencyColor = consistency >= 70 ? "text-green-700" : consistency >= 40 ? "text-yellow-700" : "text-red-700";
  const rows = [
    { label: "Consistência de aportes", value: `${consistency.toFixed(0)}% · ${consistencyLabel}`, color: consistencyColor },
    { label: "Organização de documentos", value: vm.hasDocuments ? "Organizados" : "Pendentes", color: vm.hasDocuments ? "text-green-700" : "text-amber-700" },
    { label: "Revisões feitas", value: `${vm.planVersion} ${vm.planVersion === 1 ? "versão" : "versões"}`, color: "text-purple-700" },
  ];
  return (
    <SectionCard icon={Award} title="Acompanhamento e conquistas" subtitle="Seu progresso e marcos recentes">
      <div className="flex flex-col gap-2 mb-4">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center justify-between text-sm pb-2 border-b border-purple-50 last:border-0">
            <span className="text-muted-foreground">{r.label}</span>
            <span className={`font-semibold ${r.color}`}>{r.value}</span>
          </div>
        ))}
      </div>
      <p className="text-xs font-bold text-foreground mb-2">Conquistas recentes</p>
      <div className="flex flex-wrap gap-2">
        {vm.achievements.map((a, i) => (
          <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-purple-100 shadow-sm text-xs font-medium text-foreground">
            <span>{a.icon}</span>{a.label}
          </span>
        ))}
      </div>
    </SectionCard>
  );
}