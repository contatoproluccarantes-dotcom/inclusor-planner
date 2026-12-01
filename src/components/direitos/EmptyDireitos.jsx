import { useNavigate } from "react-router-dom";
import { ShieldCheck, MessageCircle } from "lucide-react";

export default function EmptyDireitos() {
  const navigate = useNavigate();
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
      <div
        className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-lg animate-fade-in-up"
        style={{ background: "hsl(var(--brand))" }}>
        <ShieldCheck className="w-10 h-10 text-white" />
      </div>
      <h2 className="text-2xl font-black text-foreground mb-2 animate-fade-in-up" style={{ fontFamily: "'Poppins', sans-serif" }}>
        Vamos descobrir seus direitos
      </h2>
      <p className="text-sm text-muted-foreground max-w-sm mb-8 animate-fade-in-up">
        Para personalizar os benefícios e isenções que fazem sentido para você, preciso saber seu estado e o tipo de deficiência da pessoa apoiada. Converse com o Planner e esses dados serão usados aqui automaticamente.
      </p>
      <button
        onClick={() => navigate("/planner")}
        className="flex items-center gap-2 px-6 py-3.5 rounded-2xl text-white font-bold shadow-lg hover:opacity-90 active:scale-[0.98] transition-all animate-fade-in-up"
        style={{ background: "hsl(var(--brand))" }}>
        <MessageCircle className="w-5 h-5" /> Conversar com o Planner
      </button>
    </div>
  );
}