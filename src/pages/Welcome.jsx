import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { backend } from "@/api/client";

// ═══════════════════════════════════════════════════════════════
// ✏️  EDITE O CONTEÚDO DA WELCOME SCREEN AQUI
//    Altere os valores abaixo para personalizar a welcome screen.
//    Use **dupla asterisco** para destacar uma palavra em roxo.
// ═══════════════════════════════════════════════════════════════
const WELCOME_CONFIG = {
  // URL da imagem do logo (hero)
  logoUrl: "/brand/inclusor-icon.png",
  // Título principal (use **palavra** para destacar em roxo)
  headline: "Planeje o futuro com **amor** e tranquilidade 😍",
  // Subtítulo
  subheadline: "O primeiro assistente de planejamento financeiro do Brasil para famílias de pessoas com deficiência.",
  // Texto do botão principal
  primaryButton: "Começar",
  // Texto secundário + link de login
  secondaryText: "Já tem uma conta?",
  secondaryLink: "Entrar"
};


export default function Welcome({ preview = false }) {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (preview) { setReady(true); return; }
    let mounted = true;
    (async () => {
      // Dev preview mode
      const devPreview = localStorage.getItem("inclusor-dev-preview");
      if (devPreview === "first-time") {
        if (mounted) setReady(true);
        return;
      }
      if (devPreview === "established") {
        navigate("/dashboard");
        return;
      }

      // If already logged in → skip welcome, go to app
      try {
        const me = await backend.auth.me();
        if (me) {
          const plans = await backend.entities.UserPlan.filter(
            { created_by_id: me.id },
            "-created_date",
            1
          );
          const hasBasicPlan = !!(plans && plans.length > 0 && plans[0].basic_interview_complete);
          navigate(hasBasicPlan ? "/dashboard" : "/planner");
          return;
        }
      } catch (e) {
























        // Not logged in — continue
      } // Any logged-out user (first-time or returning) sees the Welcome screen
      localStorage.setItem("inclusor-welcome-shown", "true");if (mounted) setReady(true);})();return () => {mounted = false;};}, [preview]);if (!ready) {return <div className="min-h-screen flex items-center justify-center welcome-mobile-light">
        <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-500 rounded-full animate-spin" />
      </div>;} // Parse headline: split on ** ** to find highlighted word
  const parts = WELCOME_CONFIG.headline.split(/\*\*(.+?)\*\*/);return <>
    {/* Mobile layout — unchanged */}
    <div className="md:hidden min-h-screen flex flex-col welcome-mobile-light relative overflow-hidden">
      {/* Soft pastel gradient blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-72 h-72 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(253,230,233,0.6) 0%, transparent 70%)" }} />
        
        <div
          className="absolute top-20 right-0 w-64 h-64 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(224,247,250,0.6) 0%, transparent 70%)" }} />
        
        <div
          className="absolute bottom-20 left-10 w-48 h-48 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,248,225,0.5) 0%, transparent 70%)" }} />
        
      </div>

      {/* Hero illustration (top ~50%) */}
      <div className="flex-1 flex items-center justify-center px-6 pt-0 pb-1 relative z-10">
        <div className="relative">
          {/* Decorative shapes around logo */}
          
          
          
          
          

          
          
          

          {/* Brand logo above hero image */}
          <div className="flex justify-center mb-0">
            <img src="/brand/planner-wordmark.png"
            alt="Inclusor Logo"
            className="w-16 h-16 object-contain" />
          </div>

          {/* Logo */}
          <div className="relative w-60 h-60 flex items-center justify-center -mt-1">
            <img src="/brand/illustration-hero.png"
            alt="Inclusor"
            className="w-full h-full object-contain" />
          </div>

          {/* Turquoise cloud base */}
          

          
          
        </div>
      </div>

      {/* Typography */}
      <div className="px-6 pb-2 text-center relative z-10">
        <h1
          className="md:text-3xl text-gray-900 mb-1 leading-tight text-left font-bold [font-family:'Poppins',_sans-serif] text-2xl"
          style={{ fontFamily: "'Poppins', sans-serif", color: "#111827" }}>
          Sua <span className="font-medium">realidade</span> é única. Seu <span className="font-medium">planejamento</span> <span style={{ color: "hsl(var(--brand))" }}>financeiro</span> também deveria ser.
        </h1>
        <p
          className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto text-left"
          style={{ fontFamily: "'Inter', sans-serif", color: "#6b7280" }}>
          
          {WELCOME_CONFIG.subheadline}
        </p>
      </div>

      {/* Action section */}
      <div className="px-6 pb-3 relative z-10">
        <button
          onClick={() => navigate("/login", { state: { redirectTo: "/planner" } })}
          className="w-full py-3 rounded-full text-white text-base font-bold shadow-lg active:scale-[0.98] transition-all"
          style={{ background: "#1A1A1A", fontFamily: "'Poppins', sans-serif" }}>
          
          {WELCOME_CONFIG.primaryButton}
        </button>
        <div className="text-center mt-2">
          <span className="text-sm text-gray-500" style={{ color: "#6b7280" }}>{WELCOME_CONFIG.secondaryText} </span>
          <button
            onClick={() => navigate("/login", { state: { redirectTo: "/dashboard" } })}
            className="text-sm text-gray-700 font-semibold underline"
            style={{ color: "#374151" }}>
            
            {WELCOME_CONFIG.secondaryLink}
          </button>
        </div>
      </div>
    </div>

    {/* Desktop layout — dark split-screen with 3D visual */}
    <div className="hidden md:flex min-h-screen" style={{ background: "radial-gradient(ellipse at center, #2a1a3a 0%, #1a131e 60%, #0d0a12 100%)" }}>
      <div className="flex-1 grid grid-cols-2 gap-10 p-10 max-w-7xl mx-auto items-center">
        {/* Left: branding + content + actions */}
        <div className="flex flex-col gap-8 pr-4">
          {/* Branding */}
          <div className="flex items-center gap-1.5">
            <img src="/brand/inclusor-badge.png" alt="Inclusor" className="w-10 h-10 object-contain" />
            <span className="text-white text-xl font-medium tracking-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>inclusorPLANNER</span>
          </div>

          {/* Headline + subheadline */}
          <div className="flex flex-col gap-4">
            <h1 className="text-5xl font-bold text-white leading-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Sua realidade é única. Seu planejamento financeiro também deveria ser.
            </h1>
            <p className="text-lg text-zinc-400 leading-relaxed max-w-md" style={{ fontFamily: "'Inter', sans-serif" }}>
              Somos a primeira solução de planejamento financeiro do Brasil desenvolvida especialmente para pessoas com deficiência e suas famílias.
            </p>
          </div>

          {/* Feature icons */}
          <div className="grid grid-cols-3 gap-6 max-w-md">
            <div className="flex flex-col items-center gap-2 text-center">
              

              
              
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              

                
              
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              

                
              
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3 max-w-md">
            <button
              onClick={() => navigate("/login", { state: { redirectTo: "/planner" } })}
              className="w-full py-4 rounded-2xl text-white text-base font-regular shadow-lg hover:opacity-90 active:scale-[0.98] transition-all"
              style={{ background: "linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)", fontFamily: "'Poppins', sans-serif" }}>
                
              Vamos começar
            </button>
            <button
              onClick={() => navigate("/login", { state: { redirectTo: "/dashboard" } })}
              className="w-full py-4 rounded-2xl text-white text-base font-medium border border-white/10 hover:bg-white/5 active:scale-[0.98] transition-all"
              style={{ background: "rgba(51,51,51,0.5)", fontFamily: "'Poppins', sans-serif" }}>
                
              Já sou Inclusor
            </button>
          </div>
        </div>

        {/* Right: 3D visual card */}
        <div className="h-[600px] rounded-3xl overflow-hidden shadow-2xl" style={{ background: "linear-gradient(135deg, #ccff00 0%, #d946ef 50%, #8b5cf6 100%)" }}>
          <img src="/brand/illustration-hero.png" alt="3D Illustration" className="w-full h-full object-cover" />
        </div>
      </div>
    </div>
    </>;


}