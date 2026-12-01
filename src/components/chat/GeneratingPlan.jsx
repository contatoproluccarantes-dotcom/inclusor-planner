import { Loader2, Sparkles } from "lucide-react";

export default function GeneratingPlan() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-lg animate-pulse-gentle" style={{ background: "hsl(var(--brand))" }}>
        <Sparkles className="w-10 h-10 text-white" />
      </div>
      <h2 className="text-xl font-black text-foreground mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
        Montando seu planejamento…
      </h2>
      <p className="text-sm text-muted-foreground max-w-sm mb-8">
        Estamos processando suas respostas e gerando um plano financeiro personalizado. Em instantes você será levado ao seu painel.
      </p>
      <div className="flex items-center gap-2 text-purple-600">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-xs font-medium">Processando…</span>
      </div>
    </div>
  );
}