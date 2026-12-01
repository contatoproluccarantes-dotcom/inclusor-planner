import { ShieldCheck, FileText, MapPin } from "lucide-react";
import SectionCard from "./SectionCard";

export default function BenefitsSection({ vm }) {
  const detected = vm.hasBenefits;
  const docsOk = vm.hasDocuments;
  return (
    <SectionCard icon={ShieldCheck} title="Direitos e benefícios" subtitle="Benefícios, documentos e revisão por estado">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className={`rounded-2xl p-4 border ${detected ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
          <p className="text-xs font-semibold mb-1">Benefícios</p>
          <p className="text-sm font-semibold text-foreground">{detected ? "Benefícios já mapeados" : "Nenhum benefício mapeado"}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{detected ? "Continue acompanhando no chat." : "Converse com o Planner para identificar BPC, LOAS e isenções."}</p>
        </div>
        <div className={`rounded-2xl p-4 border ${docsOk ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
          <p className="text-xs font-semibold mb-1 flex items-center gap-1"><FileText className="w-3 h-3" /> Documentos</p>
          <p className="text-sm font-semibold text-foreground">{docsOk ? "Documentos organizados" : "Documentos pendentes"}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{docsOk ? "Mantenha atualizados." : "Reúna laudos, CPF e comprovantes."}</p>
        </div>
      </div>
      <div className="rounded-2xl bg-purple-50/60 border border-purple-100 p-3 mt-3 flex items-start gap-2">
        <MapPin className="w-3.5 h-3.5 text-purple-500 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-muted-foreground">Revisão por estado: as regras de benefícios variam por UF ({vm.state}). O Planner considera o estado informado ao sugerir próximos passos.</p>
      </div>
    </SectionCard>
  );
}