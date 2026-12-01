import { useNavigate } from "react-router-dom";
import { MessageCircle, Sparkles } from "lucide-react";

export default function EmptyDashboard() {
  const navigate = useNavigate();
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
      <div
        className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-lg animate-fade-in-up"
        style={{ background: "hsl(var(--brand))" }}>
        <Sparkles className="w-10 h-10 text-white" />
      </div>
      <h2 className="text-2xl font-black text-foreground mb-2 animate-fade-in-up" style={{ fontFamily: "'Poppins', sans-serif" }}>
        Seu painel ainda está vazio
      </h2>
      <p className="text-sm text-muted-foreground max-w-sm mb-8 animate-fade-in-up">O primeiro passo é conversar com o nosso chat. A partir disso, vamos captar seus dados e montar este painel, junto a um planejamento sob medida para você.

      </p>
      <button
        onClick={() => navigate("/planner")}
        className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-mGreenLight text-mGreen font-bold hover:opacity-90 active:scale-[0.98] transition-all animate-fade-in-up">
        <MessageCircle className="w-5 h-5" /> Começar conversa com o Planner
      </button>
    </div>);

}