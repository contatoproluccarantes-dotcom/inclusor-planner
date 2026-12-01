import { useNavigate } from "react-router-dom";
import { CalendarDays, MessageCircle } from "lucide-react";

export default function EmptyTimeline() {
  const navigate = useNavigate();
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-lg animate-fade-in-up" style={{ background: "hsl(var(--brand))" }}>
        <CalendarDays className="w-10 h-10 text-white" />
      </div>
      <h2 className="text-2xl font-black text-foreground mb-2 animate-fade-in-up" style={{ fontFamily: "'Poppins', sans-serif" }}>
        A trilha da jornada está vazia
      </h2>
      <p className="text-sm text-muted-foreground max-w-sm mb-8 animate-fade-in-up">
        Adicione o primeiro marco da criança ou converse com o Planner. Tudo o que vocês falarem sobre terapias, escola, diagnóstico e mudanças de rotina aparecerá automaticamente aqui.
      </p>
      <div className="flex flex-col gap-2 w-full max-w-xs">
        <button
          onClick={() => navigate("/planner")}
          className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-white font-bold shadow-lg active:scale-[0.98] transition-all"
          style={{ background: "hsl(var(--brand))" }}>
          <MessageCircle className="w-5 h-5" /> Conversar com o Planner
        </button>
      </div>
    </div>
  );
}