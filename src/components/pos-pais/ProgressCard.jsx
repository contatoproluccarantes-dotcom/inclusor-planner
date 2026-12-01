import { CheckCircle2, ArrowRight, Scale } from "lucide-react";

export default function ProgressCard({ progress, totalItems, statusCounts }) {
  return (
    <div className="rounded-[64px] p-6 text-white shadow-lg animate-fade-in-up" style={{ background: "hsl(var(--brand))" }}>
      <p className="text-sm font-medium opacity-80 mb-2">Seu Planejamento de Longo Prazo</p>
      <div className="flex items-end gap-2 mb-1">
        <p className="text-4xl font-black">{progress}</p>
        <p className="text-lg font-bold opacity-80 mb-0.5">%</p>
      </div>
      <p className="text-sm opacity-90">de organização concluída</p>
      <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
        <div
          className="h-full bg-white rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {statusCounts.concluido > 0 && (
          <span className="flex items-center gap-1 opacity-90">
            <CheckCircle2 className="w-3 h-3" /> {statusCounts.concluido} concluído(s)
          </span>
        )}
        {statusCounts.em_andamento > 0 && (
          <span className="flex items-center gap-1 opacity-90">
            <ArrowRight className="w-3 h-3" /> {statusCounts.em_andamento} em andamento
          </span>
        )}
        {statusCounts.falar_advogado > 0 && (
          <span className="flex items-center gap-1 opacity-90">
            <Scale className="w-3 h-3" /> {statusCounts.falar_advogado} precisa de advogado
          </span>
        )}
      </div>
      <p className="text-xs opacity-70 mt-3 leading-relaxed">
        Cada passo que você dá aqui é um cuidado de amor. Não é preciso fazer tudo de uma vez — vá no seu ritmo.
      </p>
    </div>
  );
}