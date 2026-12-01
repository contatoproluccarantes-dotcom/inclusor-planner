import { useNavigate } from "react-router-dom";
import { Lock, MessageCircle } from "lucide-react";

export default function EmptyPlan() {
  const navigate = useNavigate();
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="w-16 h-16 rounded-3xl flex items-center justify-center mb-5" style={{ background: "hsl(var(--brand))" }}>
        <Lock className="w-8 h-8 text-white" />
      </div>
      <h2 className="text-xl font-bold text-foreground mb-2">Seu plano ainda não foi criado</h2>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">
        Para liberar a tela "Meu Plano", converse primeiro com o Planner. Ele monta seu planejamento personalizado e esta tela passa a acompanhar tudo em tempo real.
      </p>
      <button
        onClick={() => navigate("/planner")}
        className="flex items-center gap-2 px-6 py-3 rounded-2xl text-white text-sm font-bold shadow-md hover:opacity-90 active:scale-[0.98] transition-all"
        style={{ background: "hsl(var(--brand))" }}>
        <MessageCircle className="w-4 h-4" /> Começar conversa
      </button>
    </div>
  );
}