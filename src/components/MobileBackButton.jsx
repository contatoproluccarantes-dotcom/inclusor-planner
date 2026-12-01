import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function MobileBackButton() {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/dashboard"))}
      className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl text-muted-foreground hover:text-foreground hover:bg-purple-50 transition-colors flex-shrink-0"
      aria-label="Voltar ao painel"
    >
      <ArrowLeft className="w-5 h-5" />
    </button>
  );
}