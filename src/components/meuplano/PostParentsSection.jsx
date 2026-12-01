import { HeartHandshake } from "lucide-react";
import SectionCard from "./SectionCard";

export default function PostParentsSection({ vm }) {
  const items = [
    { label: "Plano de proteção", value: vm.concernsRetirement ? "Em planejamento" : "A definir", ok: vm.concernsRetirement },
    { label: "Responsável substituto", value: vm.otherCaregivers || "Não informado", ok: !!vm.otherCaregivers },
    { label: "Curatela / decisão apoiada", value: vm.autonomyLevel ? `Autonomia: ${vm.autonomyLevel}` : "A avaliar", ok: !!vm.autonomyLevel },
    { label: "Itens sucessórios pendentes", value: vm.hasDocuments ? "Documentos em dia — revisar testamento/procuração" : "Reúna documentos sucessórios", ok: vm.hasDocuments },
  ];
  return (
    <SectionCard icon={HeartHandshake} title="Pós-pais" subtitle="Proteção de longo prazo para quando os pais não puderem cuidar">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.map((it, i) => (
          <div key={i} className={`rounded-2xl p-4 border ${it.ok ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
            <p className="text-xs font-semibold text-muted-foreground">{it.label}</p>
            <p className="text-sm font-semibold text-foreground mt-0.5">{it.value}</p>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}